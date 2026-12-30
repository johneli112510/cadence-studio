import {portal} from './portal.js'
const prefix='access/v1/',encoder=new TextEncoder()
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}
const json=(data,status=200,cookie)=>Response.json(data,{status,headers:{...headers,...(cookie?{'Set-Cookie':cookie}:{})}})
const error=(message,status=400)=>json({error:message},status)
const random=()=>crypto.randomUUID().replaceAll('-','')
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
const equal=(a,b)=>a.length===b.length&&crypto.subtle.timingSafeEqual(encoder.encode(a),encoder.encode(b))
const valid=id=>/^(owner|[a-f0-9]{32})$/.test(id)
const cookie=(s,seconds)=>'__Host-cadence='+s+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+seconds
const active=s=>s.until>Date.now()
async function read(bucket,id){
 const obj=await bucket.get(prefix+id)
 if(!obj)return null
 return {user:await obj.json(),tag:obj.etag}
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
 return {id,slot}
}
async function throttle(r,bucket,action,max){
 const ip=r.headers.get('CF-Connecting-IP')||'local'
 const key='limits/v1/'+await hash(action+':'+ip)
 const obj=await bucket.get(key),row=obj?await obj.json():null
 const next=row?.until>Date.now()?row:{until:Date.now()+600000,n:0}
 return ++next.n<=max&&await bucket.put(key,JSON.stringify(next),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}})
}
async function api(r,env,url,who){
 const action=url.pathname.slice(9),bucket=env.BOOKS
 if(action==='me'&&r.method==='GET')return who?json({id:who.id}):error('Sign in again.',401)
 if(r.method!=='POST'||r.headers.get('Origin')!==url.origin||r.headers.get('Content-Type')!=='application/json')return error('Request denied.',403)
 if(Number(r.headers.get('content-length')||99999)>4096)return error('Request too large.')
 const body=await r.json().catch(()=>null)
 if(!body||typeof body!=='object')return error('Invalid request.')
 if(action==='register'){
  const name=String(body.name||'').trim(),email=String(body.email||'').trim().toLowerCase()
  if(!name||name.length>80||email.length>180||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))return error('Enter your name and email.')
  if(!await throttle(r,bucket,action,10))return error('Too many requests. Try again in 10 minutes.',429)
  const id=random(),key=random()
  if(!await write(bucket,id,{name,email,status:'pending',created:Date.now(),secret:await hash(key),sessions:[]}))return error('Please retry.',409)
  return json({code:id+'.'+key})
 }
 if(action==='login'||action==='owner'){
  if(!await throttle(r,bucket,action,25))return error('Too many attempts. Try again in 10 minutes.',429)
  const owner=action==='owner',code=String(body.code||'').trim()
  const [id,key]=owner?['owner',code]:code.split('.')
  const denied=()=>error('Check your sign-in code.',401)
  if(owner){
   if(!env.BOOKS_KEY||env.BOOKS_KEY.length<32)return error('Configure BOOKS_KEY in the Worker first.',503)
   if(!equal(await hash(key),await hash(env.BOOKS_KEY)))return denied()
  }else if(!valid(id)||id==='owner'||!key)return denied()
  for(let attempt=0;attempt<4;attempt++){
   const record=await read(bucket,id)
   const user=record?.user||(owner?{status:'approved',sessions:[]}:null)
   if(!user||(!owner&&!equal(await hash(key),user.secret)))return denied()
   if(user.status!=='approved')return error(user.status==='pending'?'Awaiting owner approval. Keep your code and try again later.':'Access is disabled. Contact the owner.',403)
   const binding=owner?await hash(key):null
   user.sessions=user.sessions.filter(s=>active(s)&&s.binding===binding&&!(who?.id===id&&s.id===who.slot.id))
   if(user.sessions.length>=2){
    if(owner&&body.replace===true)user.sessions.shift()
    else return json({error:'Two browsers are already signed in. Sign out on one or ask the owner to release a session.',replace:owner},409)
   }
   const raw=random(),seconds=owner?28800:604800
   user.sessions.push({id:random(),hash:await hash(raw),binding,until:Date.now()+seconds*1000,started:Date.now(),agent:(r.headers.get('User-Agent')||'Browser').slice(0,180)})
   if(await write(bucket,id,user,record?.tag))return json({ok:true},200,cookie(id+'.'+raw,seconds))
  }
  return error('Concurrent sign-in. Try again.',409)
 }
 if(action==='logout'&&!who)return json({ok:true},200,cookie('',0))
 if(!who)return error('Sign in again.',401)
 if(action!=='logout'&&who.id!=='owner')return error('Owner only.',403)
 if(action==='list'){
  const page=await bucket.list({prefix,limit:30,cursor:body.cursor||undefined})
  const users=[]
  for(const obj of page.objects){
   const id=obj.key.slice(prefix.length)
   if(id==='owner'||!valid(id))continue
   const {name,email,created,status,sessions}=(await read(bucket,id)).user
   users.push({id,name,email,status,created,sessions:sessions.filter(active).map(({id,agent,started})=>({id,agent,started}))})
  }
  return json({users,cursor:page.truncated?page.cursor:null})
 }
 const id=action==='logout'?who.id:body.id
 if(!valid(id)||(id==='owner'&&action!=='logout'))return error('Unknown account.')
 for(let i=0;i<4;i++){
  const record=await read(bucket,id)
  if(!record)return error('Account missing.',404)
  const {user,tag}=record
  if(action==='logout'||action==='release'){
   user.sessions=user.sessions.filter(s=>s.id!==(action==='logout'?who.slot.id:body.slot))
  }else if(action==='approve'||action==='disable'){
   user.status=action==='approve'?'approved':'disabled'
   if(action==='disable')user.sessions=[]
  }else return error('Unknown action.',404)
  if(await write(bucket,id,user,tag))return json({ok:true},200,action==='logout'?cookie('',0):undefined)
 }
 return error('Account changed. Retry.',409)
}
export async function access(r,env,serve){
 try{
  const url=new URL(r.url),path=url.pathname
  const who=await session(r,env)
  if(path.startsWith('/account/'))return api(r,env,url,who).catch(()=>error('Account service unavailable.',503))
  if(path==='/admin'||path==='/admin/'||path==='/login'||!who){
   if(path.startsWith('/api/')||(!who&&!['/','/index.html','/login','/admin','/admin/'].includes(path)))return error('Sign in required.',401)
   return new Response(portal(path.startsWith('/admin')?(who?.id==='owner'?'dashboard':'owner'):'login'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8',"Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"}})
  }
  if(path.startsWith('/api/')&&who.id!=='owner'&&(r.method!=='GET'||path==='/api/private-scores'||r.headers.has('Authorization')||url.searchParams.has('manage')))return error('Owner only.',403)
  const res=await serve()
  const h=new Headers(res.headers)
  for(const [k,v] of Object.entries(headers))h.set(k,v)
  if(res.headers.get('Content-Type')?.includes('text/html')){
   h.delete('Content-Length');h.delete('ETag');h.delete('Content-Encoding')
   return new Response((await res.text()).replace('<html lang=en>','<html lang=en data-user="'+who.id+'">'),{headers:h,status:res.status})
  }
  return new Response(res.body,{headers:h,status:res.status})
 }catch{return error('Account service unavailable. Please retry.',503)}
}
