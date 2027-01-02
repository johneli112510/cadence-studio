import {examinations} from './examinations.js'
import {assignments,openPractice,practiceAudio} from './assignments.js'
import {memberLibrary} from './catalog.js'
import {mailReady,sendMail,approvalMail} from './mail.js'
import {workspace,learningReport} from './workspace.js'
import {portal} from './portal.js'
const prefix='access/v1/',encoder=new TextEncoder()
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}
const json=(data,status=200,cookie)=>Response.json(data,{status,headers:{...headers,...(cookie?{'Set-Cookie':cookie}:{})}})
const error=(message,status=400)=>json({error:message},status)
const random=()=>crypto.randomUUID().replaceAll('-','')
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
const equal=(a,b)=>a.length===b.length&&crypto.subtle.timingSafeEqual(encoder.encode(a),encoder.encode(b))
const valid=id=>typeof id==='string'&&/^(owner|[a-f0-9]{32})$/.test(id)
const cookie=(s,seconds)=>'__Host-cadence='+s+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+seconds
const active=s=>s.until>Date.now()
async function read(bucket,id){
 const obj=await bucket.get(prefix+id)
 if(!obj)return null
 return {user:await obj.json(),tag:obj.etag}
}
function audit(user,event){
 user.events=[{at:Date.now(),text:event},...(user.events||[])].slice(0,40)
}
async function write(bucket,id,user,tag){
 return bucket.put(prefix+id,JSON.stringify(user),{onlyIf:tag?{etagMatches:tag}:{etagDoesNotMatch:'*'}})
}
async function session(r,env){
 const token=r.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-cadence=(owner|[a-f0-9]{32})\.([a-f0-9]{32})(?:;|$)/)
 if(!token)return null
 const id=token[1],record=await read(env.BOOKS,id)
 if(record?.user.status!=='approved')return null
 const digest=await hash(token[2]),slot=record.user.sessions.find(s=>active(s)&&s.hash===digest)
 if(!slot)return null
 if(id==='owner'&&(!env.BOOKS_KEY||slot.binding!==await hash(env.BOOKS_KEY)))return null
 return {id,slot,name:record.user.name,policy:record.user.policy||{},revision:record.user.policyVersion||''}
}
async function throttle(r,bucket,action,max){
 const ip=r.headers.get('CF-Connecting-IP')||'local'
 const key='limits/v1/'+await hash(action+':'+ip)
 const obj=await bucket.get(key),row=obj?await obj.json():null
 const next=row?.until>Date.now()?row:{until:Date.now()+600000,n:0}
 return ++next.n<=max&&await bucket.put(key,JSON.stringify(next),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}})
}
async function passwordRecord(proof){
 const salt=random()
 return {salt,check:await hash(salt+':'+proof)}
}
async function api(r,env,url,who,ctx){
 const action=url.pathname.slice(9),bucket=env.BOOKS
 if(action==='me'&&r.method==='GET')return who?json({id:who.id,revision:who.revision}):error('Sign in again.',401)
 if(r.method!=='POST'||r.headers.get('Origin')!==url.origin||r.headers.get('Content-Type')!=='application/json')return error('Request denied.',403)
 if(Number(r.headers.get('content-length')||Infinity)>(who?.id==='owner'&&action==='savePermissions'?512000:action==='assignments'?16000:4096))return error('Request too large.')
 const body=await r.json().catch(()=>null)
 if(!body||typeof body!=='object')return error('Invalid request.')
 const email=String(body.email||'').trim().toLowerCase()
 const proof=body.proof
 const emailOK=email.length<=180&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
 const proofOK=typeof proof==='string'&&/^[a-f0-9]{64}$/.test(proof)
 const emailKey='access-email/v1/'+await hash(email)
 const ready=mailReady(env)
 // A manual reset replaces the password. Bind emailed recovery to that reset
 // generation so either successful reset invalidates the other code.
 const credential=(user,purpose)=>user?.password?.salt||
  (purpose==='recover'&&user?.verifiedAt&&user.resetUntil&&user.secret?'reset-'+user.secret:null)
 const challengeKey=purpose=>'challenges/v1/'+purpose+'/'+emailKey.split('/').pop()
 const challengeError=()=>error('Code invalid or expired. Request another code.',400)
 async function consume(purpose,binding){
  const code=String(body.mailCode||'').trim().replace(/\s/g,'').toLowerCase()
  if(!/^[a-f0-9]{16}$/.test(code))return false
  const key=challengeKey(purpose),obj=await bucket.get(key)
  if(!obj)return false
  const row=await obj.json()
  if(!(row.until>Date.now())||row.binding!==binding||!equal(await hash(code),row.digest))return false
  return !!await bucket.put(key,JSON.stringify({until:0}),{onlyIf:{etagMatches:obj.etag}})
 }
 if(action==='sendCode'){
  if(!ready)return error('Email is not configured. Contact the owner.',503)
  const purpose=body.purpose
  if(!emailOK||!['register','verify','recover'].includes(purpose))return error('Enter a valid email address.')
  if(!await throttle(r,bucket,'sendCode',12))return error('Too many messages requested. Try later.',429)
  const deliver=async()=>{
   const key=challengeKey(purpose),obj=await bucket.get(key)
   const index=await bucket.get(emailKey)
   let binding='new'
   if(index){
    if(purpose==='register')return
    const id=(await index.json()).id
    const user=(await read(bucket,id))?.user
    if(!credential(user,purpose)||user.status==='disabled'||user.email!==email)return
    if(purpose==='recover'&&!user.verifiedAt)return
    binding=id+':'+credential(user,purpose)
   }else if(purpose!=='register')return
   if(obj){
    const previous=await obj.json()
    if(previous.binding===binding&&previous.sent>Date.now()-60000)return
   }
   const bytes=crypto.getRandomValues(new Uint8Array(8))
   const code=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')
   const row={binding,digest:await hash(code),sent:Date.now(),until:Date.now()+900000}
   const saved=await bucket.put(key,JSON.stringify(row),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}})
   if(!saved)return
   const reset=purpose==='recover'
   const sent=await sendMail(env,email,reset?'Password recovery':'Verify your email',
    'Your '+(reset?'password reset':'email verification')+' code is:\n\n'+code+'\n\nEnter it on the Cadence page where you requested it within 15 minutes. Never share this code. If you did not request it, ignore this message.')
   if(!sent)await bucket.put(key,'{}',{onlyIf:{etagMatches:saved.etag}})
  }
  const task=deliver().catch(()=>{})
  if(ctx?.waitUntil)ctx.waitUntil(task);else await task
  return json({ok:true})
 }
 if(action==='recover'||action==='verify'){
  if(!ready||!emailOK||!proofOK)return challengeError()
  if(!await throttle(r,bucket,'confirmCode',20))return error('Too many requests. Try later.',429)
  const index=await bucket.get(emailKey)
  if(!index)return challengeError()
  const {id}=await index.json()
  const record=await read(bucket,id),user=record?.user
  if(!credential(user,action)||user.email!==email||user.status==='disabled')return challengeError()
  if(action==='verify'&&!equal(await hash(user.password.salt+':'+proof),user.password.check))return error('Check your password.',401)
  if(action==='recover'&&!user.verifiedAt)return challengeError()
  if(!await consume(action,id+':'+credential(user,action)))return challengeError()
  if(action==='recover'){
   user.password=await passwordRecord(proof);user.sessions=[];delete user.secret;delete user.resetUntil
   audit(user,'Password changed by email recovery')
  }else{
   user.verifiedAt=Date.now();audit(user,'Email verified')
  }
  if(!await write(bucket,id,user,record.tag))return error('Account changed. Request a new code.',409)
  return json({ok:true})
 }
 if(action==='register'||action==='convert'){
  if(!emailOK||!proofOK)return error('Enter your email and password.')
  if(!await throttle(r,bucket,action,10))return error('Too many requests. Try again in 10 minutes.',429)
  const convert=action==='convert'
  let id=random(),user,tag
  if(convert){
   const [target,key]=String(body.code||'').replace(/\s/g,'').split('.')
   const prior=valid(target)&&target!=='owner'?await read(bucket,target):null
   if(!prior||prior.user.email!==email||!prior.user.secret||!equal(await hash(key),prior.user.secret)||
     (prior.user.resetUntil&&prior.user.resetUntil<Date.now()))return error('Check the email and code, or ask the owner for a new reset code.',401)
   id=target;user=prior.user;tag=prior.tag
   delete user.secret;delete user.resetUntil;user.sessions=[]
  }else{
   const name=String(body.name||'').trim()
   if(!name||name.length>80)return error('Enter your full name.')
   if(ready&&!await consume('register','new'))return challengeError()
   user={name,email,status:'pending',created:Date.now(),sessions:[],verifiedAt:ready?Date.now():null}
  }
  const index=await bucket.get(emailKey)
  if(index?(await index.json()).id!==id:!await bucket.put(emailKey,JSON.stringify({id}),{onlyIf:{etagDoesNotMatch:'*'}}))
   return error('Email already registered. Sign in or contact the owner.',409)
  user.password=await passwordRecord(proof)
  if(!await write(bucket,id,user,tag))return error('Account changed. Contact the owner.',409)
  return json({reference:id.slice(0,8),status:user.status,verified:!!user.verifiedAt})
 }
 if(action==='login'||action==='owner'||action==='setup'){
  if(!await throttle(r,bucket,action,25))return error('Too many attempts. Try again in 10 minutes.',429)
  const owner=action!=='login',setup=action==='setup'
  const denied=()=>error('Check your email and password.',401)
  if(!emailOK||!proofOK)return denied()
  let id='owner'
  if(owner){
   if(!env.BOOKS_KEY||env.BOOKS_KEY.length<32)return error('Configure BOOKS_KEY in the Worker first.',503)
   if(setup&&!equal(await hash(String(body.code||'').trim()),await hash(env.BOOKS_KEY)))return error('Check the owner key.',401)
  }else{
   const index=await bucket.get(emailKey)
   id=index&&(await index.json()).id
   if(!id||!valid(id)||id==='owner')return denied()
  }
  for(let attempt=0;attempt<4;attempt++){
   const record=await read(bucket,id)
   const user=record?.user||(setup?{status:'approved',sessions:[]}:null)
   if(setup){
    user.email=email;user.password=await passwordRecord(proof);user.ownerBinding=await hash(env.BOOKS_KEY);user.sessions=[]
   }else if(!user?.password||user.email!==email||!equal(await hash(user.password.salt+':'+proof),user.password.check)||
    (owner&&user.ownerBinding!==await hash(env.BOOKS_KEY)))return denied()
   if(user.status!=='approved')return error(user.status==='pending'?'Awaiting owner approval. Try signing in again later.':'Access is disabled. Contact the owner.',403)
   const binding=owner?await hash(env.BOOKS_KEY):null
   user.sessions=user.sessions.filter(s=>active(s)&&s.binding===binding&&!(who?.id===id&&s.id===who.slot.id))
   if(user.sessions.length>=2){
    if(owner&&body.replace===true)user.sessions.shift()
    else return json({error:'Two browsers are already signed in. Sign out on one or ask the owner to release a session.',replace:owner},409)
   }
   if(!owner){user.lastLogin=Date.now();audit(user,'Signed in')}
   const raw=random(),seconds=owner?28800:604800
   user.sessions.push({id:random(),hash:await hash(raw),binding,until:Date.now()+seconds*1000,started:Date.now(),agent:(r.headers.get('User-Agent')||'Browser').slice(0,180)})
   if(await write(bucket,id,user,record?.tag))return json({ok:true},200,cookie(id+'.'+raw,seconds))
  }
  return error('Concurrent sign-in. Try again.',409)
 }
 if(action==='logout'&&!who)return json({ok:true},200,cookie('',0))
 if(!who)return error('Sign in again.',401)
 if(action==='exams')return examinations(bucket,who,body,read,json,error)
 if(action==='assignments')return assignments(bucket,who,body,read,json,error)
 if(action!=='logout'&&who.id!=='owner')return error('Owner only.',403)
 if(action==='testMail'){
  if(!ready)return error('Email sending is unavailable.',503)
  if(!await throttle(r,bucket,'testMail',3))return error('Test limit reached. Please try later.',429)
  const owner=(await read(bucket,'owner'))?.user
  if(!owner?.email)return error('Owner email unavailable.')
  const sent=await sendMail(env,owner.email,'Academy email test','Cadence accepted your request to test email sending. Reply to this message to check your academy inbox routing. Never include a password or verification code.')
  if(!sent)return error('Test failed. Check Cloudflare Email Sending, the domain and allowed recipients.',502)
  return json({ok:true})
 }
 if(action==='list'){
  const page=await bucket.list({prefix,limit:30,cursor:body.cursor||undefined})
  const users=[]
  for(const obj of page.objects){
   const id=obj.key.slice(prefix.length)
   if(id==='owner'||!valid(id))continue
   const {name,email,created,status,sessions,lastLogin,verifiedAt}=(await read(bucket,id)).user
   users.push({id,name,email,status,created,lastLogin,verifiedAt,sessions:sessions.filter(active).map(({id,agent,started})=>({id,agent,started}))})
  }
  return json({users,cursor:page.truncated?page.cursor:null})
 }
 const id=action==='logout'?who.id:body.id
 if(!valid(id)||(id==='owner'&&action!=='logout'))return error('Unknown account.')
 for(let i=0;i<4;i++){
  const record=await read(bucket,id)
  if(!record)return error('Account missing.',404)
  const {user,tag}=record
  if(action==='notify'){
   if(!ready||user.status!=='approved'||!user.verifiedAt)return error('Requires a verified approved student and email setup.')
   if(!await throttle(r,bucket,'notify:'+id,3))return error('Try again later.',429)
   return json({sent:await approvalMail(env,user.email)})
  }
  if(action==='permissions')return json({policy:user.policy||{},revision:user.policyVersion||''})
  if(action==='savePermissions'){
   if(body.revision!==(user.policyVersion||''))return error('Access changed. Reopen Access and try again.',409)
   const policy={}
   for(const [key,pattern] of Object.entries({courses:/^(?:[0-9]|1[01])$/,books:/^(?:[0-9]|1[0-5]|[a-f0-9]{32})$/,scores:/^[a-f0-9]{32}$/})){
    const ids=body.policy?.[key]
    if(ids===null)continue
    if(!Array.isArray(ids)||!ids.every(x=>typeof x==='string'&&pattern.test(x)))return error('Invalid selection.')
    policy[key]=[...new Set(ids)]
   }
   user.policy=policy;user.policyVersion=random()
   audit(user,'Student access updated')
   if(await write(bucket,id,user,tag))return json({ok:true})
   continue
  }
  if(action==='profile'){
   let report=null
   try{report=await learningReport(env.WORKSPACE,id)}catch{}
   return json({report,events:user.events||[]})
  }
  if(action==='reset'){
   audit(user,'Owner issued password reset')
   const code=random()
   user.secret=await hash(code);user.resetUntil=Date.now()+1800000
   user.sessions=[];delete user.password
   if(await write(bucket,id,user,tag))return json({code:id+'.'+code})
   continue
  }
  if(action==='rename'){
   const name=String(body.name||'').trim()
   if(!name||name.length>80)return error('Enter a name up to 80 characters.')
   user.name=name;audit(user,'Name updated')
  }else if(action==='releaseAll'){
   user.sessions=[];audit(user,'Owner signed out all browsers')
  }else if(action==='logout'||action==='release'){
   if(id!=='owner')audit(user,action==='logout'?'Signed out':'Owner signed out a browser')
   user.sessions=user.sessions.filter(s=>s.id!==(action==='logout'?who.slot.id:body.slot))
  }else if(action==='approve'||action==='disable'){
   audit(user,action==='approve'?(user.status==='disabled'?'Access restored':'Approved'):(user.status==='pending'?'Declined':'Suspended'))
   user.status=action==='approve'?'approved':'disabled'
   if(action==='disable')user.sessions=[]
  }else return error('Unknown action.',404)
  if(await write(bucket,id,user,tag)){
   if(action==='approve'&&user.verifiedAt&&ready)return json({ok:true,sent:await approvalMail(env,user.email)})
   return json({ok:true},200,action==='logout'?cookie('',0):undefined)
  }
 }
 return error('Account changed. Retry.',409)
}
export async function access(r,env,serve,ctx){
 try{
  const url=new URL(r.url),path=url.pathname
  const who=await session(r,env)
  if(path.startsWith('/account/'))return api(r,env,url,who,ctx).catch(()=>error('Account service unavailable.',503))
  if(path==='/admin'||path==='/admin/'||path==='/login'||!who){
   if(path.startsWith('/api/')||(!who&&!['/','/index.html','/login','/admin','/admin/'].includes(path)))return error('Sign in required.',401)
   return new Response(portal(path.startsWith('/admin')?(who?.id==='owner'?'dashboard':'owner'):'login',mailReady(env),typeof env.ACADEMY_MAIL?.send==='function'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8',"Content-Security-Policy":"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; media-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}})
  }
  if(path==='/api/practice-audio')return await practiceAudio(r,env.BOOKS,who,read,json,error)
  if(path==='/api/workspace')return await workspace(r,env,who.id)
  if(path.startsWith('/api/')&&who.id!=='owner'&&(r.method!=='GET'||path==='/api/private-scores'||r.headers.has('Authorization')||url.searchParams.has('manage')))return error('Owner only.',403)
  const res=await serve(who.policy)
  const h=new Headers(res.headers)
  for(const [k,v] of Object.entries(headers))h.set(k,v)
  if(res.headers.get('Content-Type')?.includes('text/html')){
   h.delete('Content-Length');h.delete('ETag');h.delete('Content-Encoding')
   return new Response((await res.text()).replace('/*MEMBER_LIBRARY*/',()=>memberLibrary(who.policy,who.revision)+'window.openPractice='+openPractice+';').replace('<html lang=en>','<html lang=en data-user="'+who.id+'">'),{headers:h,status:res.status})
  }
  return new Response(res.body,{headers:h,status:res.status})
 }catch{return error('Account service unavailable. Please retry.',503)}
}
