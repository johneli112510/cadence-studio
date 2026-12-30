export function portal(mode){
 return `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Cadence · Access</title>
 <style>*{box-sizing:border-box}body{margin:0;background:#f8f7f2;color:#193e34;font:16px/1.55 system-ui}main{width:min(92%,${mode==='dashboard'?840:460}px);margin:6vh auto}h1,.logo{font:36px Georgia;margin:12px 0}.logo{font-size:25px;font-weight:bold}section,article{background:white;border:1px solid #dedfd6;border-radius:18px;padding:clamp(15px,4vw,28px);margin:16px 0;overflow-wrap:anywhere}input,textarea,button{font:inherit;border-radius:10px;padding:12px}input,textarea{width:100%;border:1px solid #bdc9c1;margin:5px 0 16px}button{border:0;background:#194d40;color:white;cursor:pointer;margin:4px 5px 4px 0}button:disabled{opacity:.5}.alt{background:#e7eee8;color:#194d40}a{color:#194d40}small,summary{display:block;color:#576c63}summary{cursor:pointer;text-decoration:underline}#msg{color:#913e23}h3{margin:4px 0}label{display:block}p{margin:12px 0}details{margin-top:12px}</style>
 <main><div class=logo>♫ Cadence</div><div id=app></div><p id=msg role=status></p></main>
 <script>(${client})('${mode}')</script></html>`
}
const client=String.raw`function client(mode){
 const app=document.querySelector('#app'),msg=document.querySelector('#msg')
 async function post(action,data={}){
  const res=await fetch('/account/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  const result=await res.json()
  if(result.replace&&confirm('Two owner browsers are active. Sign out the oldest one to continue?'))return post(action,{...data,replace:true})
  if(!res.ok)throw Error(result.error||'Please try again.')
  return result
 }
 function button(label,fn,alt=false){
  const btn=document.createElement('button')
  btn.type='button';btn.textContent=label;if(alt)btn.className='alt'
  btn.onclick=async()=>{btn.disabled=true;msg.textContent=''
   try{await fn()}catch(e){msg.textContent=e.message;msg.scrollIntoView()}finally{btn.disabled=false}}
  return btn
 }
 async function passwordProof(email,password){
  const enc=new TextEncoder()
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:enc.encode('cadence-v1|'+mode+'|'+email)},key,256)
  return Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('')
 }
 function login(step='login'){
  const owner=mode==='owner',register=step==='register',changing=step!=='login',reset=step==='convert'||step==='setup'
  msg.textContent=''
  const title=register?'Request access':reset?(owner?'Set owner password':'Set password'):owner?'Owner sign-in':'Welcome back'
  app.innerHTML='<section><h1>'+title+'</h1><form method=post>'+
   (register?'<label>Full name<input name=fullname autocomplete=name maxlength=80 required></label>':'')+
   '<label>Email<input type=email name=email autocomplete=username maxlength=180 required></label>'+
   (reset?'<label>'+(owner?'Existing book upload key':'Previous sign-in code or reset code')+'<input name=code type=password autocomplete=off required></label>':'')+
   '<label>'+(changing?'New password':'Password')+'<input name=password type=password autocomplete='+(changing?'new-password':'current-password')+' maxlength=256 required></label>'+
   (changing?'<small>Use at least 15 characters. A memorable phrase works well.</small><label>Confirm password<input name=confirm type=password autocomplete=new-password maxlength=256 required></label>':'')+
   '<button>'+(register?'Request approval':reset?'Save password':'Sign in')+'</button></form></section>'+
   (owner?'<a href="/">Student sign-in</a>':'<a href="/admin">Owner sign-in</a>')
  const form=app.querySelector('form')
  if(changing)form.append(button('Back to sign-in',()=>login(),true))
  else{
   if(!owner)form.append(button('Register',()=>login('register'),true))
   const extra=button(owner?'Set up or recover owner access':'Use an old code or reset password',()=>login(owner?'setup':'convert'),true)
   extra.style.cssText='background:none;padding:5px 0;font-size:14px;text-decoration:underline;display:block;margin-top:16px'
   form.append(extra)
  }
  form.onsubmit=async e=>{
   e.preventDefault();msg.textContent=''
   const btn=form.querySelector('button');btn.disabled=true
   try{
    const fields=form.elements,email=fields.email.value.trim().toLowerCase(),password=fields.password.value
    if(changing&&Array.from(password).length<15)throw Error('Use at least 15 characters.')
    if(changing&&password!==fields.confirm.value)throw Error('Passwords do not match.')
    const proof=await passwordProof(email,password)
    const result=await post(owner&&!changing?'owner':step,{email,proof,name:fields.fullname?.value,code:fields.code?.value})
    if(!changing||owner){location.replace(owner?'/admin':'/');return}
    login();app.querySelector('[name=email]').value=email
    msg.textContent=register?'Request received. Confirm reference '+result.reference+' with the owner. Sign in after approval.':'Password saved. Sign in with your email and password.'
   }catch(err){msg.textContent=err.message}finally{btn.disabled=false}
  }
 }
 let users=[],filter='pending'
 function show(){
  const list=document.querySelector('#users')
  list.replaceChildren()
  const selected=users.filter(u=>u.status===filter)
  if(!selected.length)list.textContent='No '+filter+' accounts.'
  for(const user of selected){
   const card=document.createElement('article')
   card.innerHTML='<small></small><h3></h3><p></p>'
   card.querySelector('small').textContent=user.id.slice(0,8)+' · '+new Date(user.created).toLocaleDateString()
   card.querySelector('h3').textContent=user.name
   card.querySelector('p').textContent=user.email
   function action(label,path,slot){
    return button(label,async()=>{
     if(!confirm(label+' for '+user.name+'?'))return
     await post(path,{id:user.id,slot});await refresh()
    },path!=='approve')
   }
   if(filter!=='approved')card.append(action(filter==='pending'?'Approve':'Restore','approve'))
   if(filter!=='disabled')card.append(action(filter==='pending'?'Decline':'Suspend','disable'))
   if(filter==='approved'){
    const sessions=document.createElement('details')
    sessions.innerHTML='<summary>'+user.sessions.length+' of 2 browser sessions</summary>'
    for(const s of user.sessions){
     const info=document.createElement('p')
     info.textContent=new Date(s.started).toLocaleString()+' · '+s.agent
     sessions.append(info,action('Sign out browser','release',s.id))
    }
    card.append(sessions)
   }
   if(filter!=='disabled')card.append(button('Reset password',async()=>{
    if(!confirm('Verify the student first. Resetting will sign them out and disable their old password. Continue?'))return
    const result=await post('reset',{id:user.id})
    const label=document.createElement('label')
    label.textContent='Send privately to the verified student. Valid once for 30 minutes.'
    const field=document.createElement('textarea')
    field.readOnly=true;field.value=result.code;label.append(field);card.append(label);field.select()
   },true))
   list.append(card)
  }
 }
 async function refresh(){
  let cursor,all=[]
  do{
   const result=await post('list',{cursor})
   all.push(...result.users);cursor=result.cursor
  }while(cursor)
  users=all.sort((a,b)=>b.created-a.created)
  const nav=document.querySelector('#tabs');nav.replaceChildren()
  for(const key of ['pending','approved','disabled']){
   const btn=button(key[0].toUpperCase()+key.slice(1)+' ('+users.filter(u=>u.status===key).length+')',()=>{filter=key;refresh().catch(e=>msg.textContent=e.message)},key!==filter)
   nav.append(btn)
  }
  show()
 }
 if(mode!=='dashboard')return login()
 app.innerHTML='<h1>Student access</h1><a href="/">Open studio →</a><p>Emails are self-reported. Confirm the eight-character reference with the student before approving.</p><div id=tabs></div><section id=users>Loading…</section>'
 app.append(button('Refresh',refresh,true),button('Sign out',async()=>{await post('logout');location.replace('/admin')},true))
 refresh().catch(e=>msg.textContent=e.message)
}`
