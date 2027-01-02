import {academy} from './mail.js'
import {openPractice} from './assignments.js'
export function portal(mode,mail=false,native=false){
 return `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Cadence · Access</title>
 <style>*{box-sizing:border-box}body{margin:0;background:#f8f7f2;color:#193e34;font:16px/1.55 system-ui}main{width:min(92%,${mode==='dashboard'?840:460}px);margin:6vh auto}h1,.logo{font:36px Georgia;margin:12px 0}.logo{font-size:25px;font-weight:bold}section,article{background:white;border:1px solid #dedfd6;border-radius:18px;padding:clamp(15px,4vw,28px);margin:16px 0;overflow-wrap:anywhere}input,textarea,button{font:inherit;border-radius:10px;padding:12px}input,textarea{width:100%;border:1px solid #bdc9c1;margin:5px 0 16px}button{border:0;background:#194d40;color:white;cursor:pointer;margin:4px 5px 4px 0}button:disabled{opacity:.5}.alt{background:#e7eee8;color:#194d40}a{color:#194d40}small,summary{display:block;color:#576c63}summary{cursor:pointer;text-decoration:underline}#msg{color:#913e23}h3{margin:4px 0}label{display:block}p{margin:12px 0}details{margin-top:12px}#users{background:none;border:none;padding:0}#tabs{display:flex;flex-wrap:wrap;gap:5px}#tabs button,article button{font-size:14px;padding:11px;margin:4px 3px 4px 0}article small{margin:8px 0}article p{margin:3px 0}.record{border-top:1px solid #dddcd3;margin-top:18px;padding-top:16px}.course{display:grid;grid-template-columns:85px 1fr 35px;gap:10px;align-items:center;text-decoration:none}.course progress{width:100%;accent-color:#256550}.record details{border-bottom:1px solid #ecebe4;padding-bottom:10px}.record summary{font-weight:600}.record input{margin-top:12px}@media(max-width:490px){#tabs{display:grid;grid-template-columns:1fr 1fr}main{margin-top:24px}} .permissions select{width:100%;font:inherit;padding:8px;border:1px solid #ccc;border-radius:9px;background:white}.permissions input[type=checkbox]{width:auto;margin-right:10px;accent-color:#174838}.permissions label{display:block;padding:6px 0}.permissions details{padding:10px 0;border-bottom:1px solid #ddd}.permissions summary{cursor:pointer;font-weight:600}.permissions section{max-height:240px;overflow:auto}</style>
 <main><div class=logo>♫ Cadence</div><div id=app></div><p id=msg role=status></p><small>Contact the academy · <a href="mailto:${academy}">${academy}</a></small></main>
 ${mode==='dashboard'?'<script src="/exams.js?v=2000"></script>':''}
 <script>${mode==='dashboard'?'window.openPractice='+openPractice+';':''}(${client})('${mode}',${mail},${native},'${academy}')</script></html>`
}
const client=String.raw`function client(mode,mail,native,academy){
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
  const verify=step==='verify',recover=step==='recover',emailStep=mail&&(verify||recover||register)
  const newPassword=changing&&!verify,minimum=owner?15:6
  const title=verify?'Verify your email':recover?'Reset password':register?'Request access':reset?(owner?'Set owner password':'Set password'):owner?'Owner sign-in':'Welcome back'
  app.innerHTML='<section><h1>'+title+'</h1><form method=post>'+
   (register?'<label>Full name<input name=fullname autocomplete=name maxlength=80 required></label>':'')+
   '<label>Email<input type=email name=email autocomplete=username maxlength=180 required></label>'+
   (emailStep?'<button type=button class=alt id=send>Send email code</button><small id=delivery role=status>Codes expire in 15 minutes.</small><label>Email code<input name=mailCode autocomplete=one-time-code required maxlength=24></label>':'')+
   (reset?'<label>'+(owner?'Existing book upload key':'Admin reset code or previous sign-in code')+'<input name=code type=password autocomplete=off required></label>':'')+
   '<label>'+(newPassword?'New password':'Password')+'<input name=password type=password autocomplete='+(newPassword?'new-password':'current-password')+' maxlength=256 required></label>'+
   (newPassword?'<small>Use at least '+minimum+' characters. A memorable phrase works well.</small><label>Confirm password<input name=confirm type=password autocomplete=new-password maxlength=256 required></label>':'')+
   '<button type=submit>'+(verify?'Verify email':register?'Request approval':reset||recover?'Save password':'Sign in')+'</button></form></section>'+
   (owner?'<a href="/">Student sign-in</a>':'<a href="/admin">Owner sign-in</a>')
  const form=app.querySelector('form')
  if(!owner&&changing&&!register){
   const info=document.createElement('p')
   info.textContent=verify?'Use your current password and the code sent to your email. If an admin reset your password, use the admin reset code first.':recover?'For verified emails only. If your admin gave you a code, use the admin reset option instead.':'Paste the full code your admin gave you, including the dot. Only the latest reset code works, for 30 minutes.'
   form.before(info)
   if(recover)form.before(button('Use admin reset code',()=>login('convert'),true))
  }
  if(emailStep){
   const send=form.querySelector('#send'),delivery=form.querySelector('#delivery')
   send.onclick=async()=>{
    if(!form.elements.email.reportValidity())return
    send.disabled=true;delivery.textContent='Requesting code…'
    try{
     await post('sendCode',{email:form.elements.email.value,purpose:step})
     delivery.textContent=register?'Check your inbox and spam folder. If already registered, sign in instead.':recover?'If the account has a verified address, a code will arrive shortly. Otherwise contact the owner.':'Check the inbox for your existing account.'
     send.textContent='Resend in 60 seconds'
     setTimeout(()=>{send.disabled=false;send.textContent='Resend code'},60000)
    }catch(e){send.disabled=false;delivery.textContent=e.message}
   }
   form.elements.email.oninput=()=>{send.disabled=false;send.textContent='Send email code';form.elements.mailCode.value=''}
  }
  if(changing)form.append(button('Back to sign-in',()=>login(),true))
  else{
   if(!owner)form.append(button('Register',()=>login('register'),true))
   const extra=button(owner?'Set up or recover owner access':'Use admin reset code',()=>login(owner?'setup':'convert'),true)
   extra.style.cssText='background:none;padding:5px 0;font-size:14px;text-decoration:underline;display:block;margin-top:16px'
   if(mail&&!owner){
    form.append(button('Forgot password?',()=>login('recover'),true))
    form.append(extra,button('Verify existing email',()=>login('verify'),true))
   }else form.append(extra)
  }
  form.onsubmit=async e=>{
   e.preventDefault();msg.textContent=''
   const btn=form.querySelector('[type=submit]');btn.disabled=true
   try{
    const fields=form.elements,email=fields.email.value.trim().toLowerCase(),password=fields.password.value
    if(newPassword&&Array.from(password).length<minimum)throw Error('Use at least '+minimum+' characters.')
    if(newPassword&&password!==fields.confirm.value)throw Error('Passwords do not match.')
    const proof=await passwordProof(email,password)
    const result=await post(owner&&!changing?'owner':step,{email,proof,name:fields.fullname?.value,mailCode:fields.mailCode?.value,code:fields.code?.value})
    if(!changing||owner){location.replace(owner?'/admin':'/');return}
    const needsVerification=step==='convert'&&mail&&!result.verified
    login(needsVerification?'verify':'login');app.querySelector('[name=email]').value=email
    if(needsVerification){msg.textContent='Password saved. Verify your inbox using your new password and an email code.';return}
    msg.textContent=verify?'Email verified. Sign in to continue.':register?'Request received. Confirm reference '+result.reference+' with the owner. Sign in after approval.':'Password saved. Sign in with your email and password.'
   }catch(err){msg.textContent=err.message}finally{btn.disabled=false}
  }
 }
 let users=[],filter='pending'
 const instruments=['Piano','Violin','Guitar','Singing','Flute','Drums','Conducting','Viola','Cello','Ukulele','Alto Saxophone','Recorder']
 const level=['Beginner','Intermediate','Advanced','Performance']
 function node(tag,text,cls){
  const el=document.createElement(tag)
  el.textContent=text
  if(cls)el.className=cls
  return el
 }
 function date(at){return new Date(at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})}
 function history(container,title,rows){
  const details=node('details','')
  details.append(node('summary',title+' ('+rows.length+')'))
  for(const row of rows){
   details.append(node('small',date(row.at)),node('p',row.text))
  }
  container.append(details)
 }
 async function editPermissions(user,box){
  async function list(key){
   const r=await fetch('/api/'+key)
   if(!r.ok)throw Error('Unable to load '+key)
   return (await r.json()).books
  }
  const [{policy,revision},books,scores]=await Promise.all([post('permissions',{id:user.id}),list('books'),list('scores')])
  const titles=['Adult Piano Adventures · Book 1','Drum Book','Essential Elements · Flute 1','Key Signature Chart','A Piano Course for Adults','String Builder · Violin 1','Guitar Scales · Fretboard Diagrams','Voice Lessons Handbook · Mick Jutila','Essential Elements 2000 · Violin 1','Your Guide to Basic Conducting · Frank K. Hukporti','Conducting Technique · Brock McElheran','Essential Elements · Viola','O’Connor Method · Cello Book 1','Essential Elements · Ukulele','Essential Elements · Alto Saxophone','Essential Elements · Recorder']
  const refs=new Map(titles.map((name,i)=>[String(i),name]))
  for(const b of books)if(!refs.has(b.id))refs.set(b.id,b.name)
  box.replaceChildren(node('h3','Student access'),node('small','All includes future additions. Selected only with no checks blocks the category.'))
  const read={}
  function group(key,title,items){
   const panel=node('details',''),summary=node('summary',''),mode=node('select',''),choices=node('div',''),rows=node('section','')
   mode.setAttribute('aria-label',title)
   mode.add(new Option('All including future','all'));mode.add(new Option('Selected only','selected'))
   mode.value=policy[key]?'selected':'all'
   const checks=items.map(([id,name])=>{
    const label=node('label',''),input=node('input','')
    input.type='checkbox';input.value=id;input.checked=!policy[key]||policy[key].includes(id)
    label.append(input,name);rows.append(label);return input
   })
   read[key]=()=>mode.value==='all'?null:checks.filter(x=>x.checked).map(x=>x.value)
   function update(){
    choices.hidden=mode.value==='all'
    summary.textContent=title+' · '+(choices.hidden?'All':read[key]().length+' of '+checks.length)
   }
   mode.onchange=rows.onchange=update
   for(const flag of [true,false])choices.append(button(flag?'Select all':'Clear',()=>{checks.forEach(x=>x.checked=flag);update()},true))
   if(!checks.length)rows.textContent='No items yet.'
   choices.append(rows);panel.append(summary,mode,choices);box.append(panel);update()
  }
  group('courses','Courses',instruments.map((n,i)=>[String(i),n]))
  group('books','Books',[...refs])
  group('scores','Shared scores',scores.map(b=>{
   try{return [b.id,JSON.parse(decodeURIComponent(b.name)).title||b.name]}catch{return [b.id,b.name]}
  }))
  box.append(button('Save access',async()=>{
   await post('savePermissions',{id:user.id,revision,policy:Object.fromEntries(Object.entries(read).map(([k,get])=>[k,get()]))})
   box.replaceChildren(node('strong','Access saved.'))
  }))
  box.hidden=false
 }
 async function profile(user,box){
  box.hidden=!box.hidden
  if(box.hidden)return
  box.replaceChildren(node('p','Loading student record…'))
  try{
   const {report,events}=await post('profile',{id:user.id})
   box.replaceChildren()
   if(user.status==='approved')box.append(button('Exam results',()=>window.examCenter(undefined,user.id),true))
   if(user.status==='approved')box.append(button('Performance report',()=>window.openPractice(user.id,user.name,true),true))
   if(report){
    const count=report.courses.reduce((n,c)=>n+c.done.length,0)
    const passed=report.courses.reduce((n,c)=>n+c.passed.length,0)
    box.append(node('h3',count+' / 576 lessons · '+passed+' / 24 juries'))
    box.append(node('small','Synced progress · Jury results are self-assessed.'))
    for(const [i,c] of report.courses.entries()){
     const d=node('details',''),label=node('summary','')
     const meter=document.createElement('progress')
     meter.max=48;meter.value=c.done.length;meter.setAttribute('aria-label',instruments[i]+' lessons')
     label.append(node('span',instruments[i]),meter,node('span',c.done.length+'/48'))
     label.className='course';d.append(label)
     d.append(node('small',c.done.length?c.done.sort((a,b)=>a.lesson-b.lesson).map(x=>'Lesson '+x.lesson+' · '+x.date).join('  /  '):'No completed lessons'))
     if(i<6)level.forEach((name,k)=>{
      const best=c.best[k+1]
      d.append(node('p',name+' · '+(best===undefined?'No reading score':best+'% best reading')+(c.passed.includes(k+1)?' · Jury passed':'')))
     })
     box.append(d)
    }
    history(box,'Recent learning activity',report.activity)
   }else box.append(node('p','Learning data unavailable. Refresh to retry.'))
   history(box,'Account activity',[...events,{at:user.created,text:'Registration requested'}])
   const edit=node('details',''),field=document.createElement('input')
   field.value=user.name;field.maxLength=80;field.setAttribute('aria-label','Student name')
   edit.append(node('summary','Edit student name'),field,button('Save name',async()=>{
    await post('rename',{id:user.id,name:field.value});await refresh()
   }))
   box.append(edit)
  }catch(e){box.textContent=e.message}
 }
 function show(){
  const list=document.querySelector('#users')
  list.replaceChildren()
  const q=document.querySelector('#search').value.toLowerCase().trim()
  const selected=users.filter(u=>(filter==='all'||u.status===filter)&&[u.name,u.email,u.id.slice(0,8)].some(v=>v.toLowerCase().includes(q)))
  if(!selected.length)list.textContent=q?'No matching students.':'No accounts in this group.'
  for(const user of selected){
   const card=document.createElement('article')
   card.innerHTML='<small></small><h3></h3><p></p>'
   card.querySelector('small').textContent=user.status.toUpperCase()+' · '+user.id.slice(0,8)+' · '+new Date(user.created).toLocaleDateString()
   card.querySelector('h3').textContent=user.name
   card.querySelector('p').textContent=user.email+(user.verifiedAt?' · Verified':' · Unverified')
   const box=node('div','','record');box.hidden=true
   card.append(node('small',user.lastLogin?'Last sign-in · '+date(user.lastLogin):'No sign-in recorded'))
   const toggle=button('View profile',async()=>{
    await profile(user,box);toggle.textContent=box.hidden?'View profile':'Close profile'
    toggle.setAttribute('aria-expanded',String(!box.hidden))
   },true)
   const editor=node('div','','record permissions');editor.hidden=true
   const accessBtn=button('Access',async()=>{
    if(editor.hidden||!editor.querySelector('details'))await editPermissions(user,editor)
    else editor.hidden=true
    accessBtn.setAttribute('aria-expanded',String(!editor.hidden))
   },true)
   card.append(toggle,accessBtn)
   if(user.status==='approved')card.append(button('Assignments',()=>window.openPractice(user.id,user.name),true))
   function action(label,path,slot){
    return button(label,async()=>{
     if(!confirm(label+' for '+user.name+'?'))return
     const result=await post(path,{id:user.id,slot});await refresh()
     if('sent' in result){msg.textContent=result.sent?'Notification accepted for delivery.':'Email failed. Check the sender settings and retry from the approved profile.';msg.scrollIntoView()}
    },path!=='approve')
   }
   if(user.status!=='approved')card.append(action(user.status==='pending'?'Approve':'Restore','approve'))
   if(user.status!=='disabled')card.append(action(user.status==='pending'?'Decline':'Suspend','disable'))
   if(user.status==='approved'){
    const sessions=document.createElement('details')
    sessions.innerHTML='<summary>'+user.sessions.length+' of 2 browser sessions</summary>'
    for(const s of user.sessions){
     const info=document.createElement('p')
     info.textContent=new Date(s.started).toLocaleString()+' · '+s.agent
     sessions.append(info,action('Sign out browser','release',s.id))
    }
    if(user.sessions.length>1)sessions.append(action('Sign out all browsers','releaseAll'))
    card.append(sessions)
    if(mail&&user.verifiedAt){
     const notify=node('details','')
     notify.append(node('summary','Email notification'),action('Resend approval email','notify'))
     card.append(notify)
    }
   }
   if(user.status!=='disabled')card.append(button('Reset password',async()=>{
    if(!confirm('Verify the student first. Resetting will sign them out and disable their old password. Continue?'))return
    const result=await post('reset',{id:user.id})
    card.querySelector('.resetBox')?.remove()
    const panel=node('div','','resetBox')
    const label=node('label','One-time code · 30 minutes')
    const field=document.createElement('textarea')
    field.readOnly=true;field.value=result.code;field.style.cssText='display:block;width:100%;min-height:85px;font-size:16px;overflow-wrap:anywhere'
    label.append(field)
    const copy=button('Copy code',async()=>{
     try{await navigator.clipboard.writeText(field.value);copy.textContent='Copied'}
     catch{field.focus();field.select();copy.textContent='Select and copy the code above'}
    },true)
    panel.append(label,copy,node('p','Share privately after confirming identity. Student sign-in → Use admin reset code → enter the registered email, full code and new password. No automatic email is sent.'))
    card.append(panel);panel.scrollIntoView({block:'nearest'})
   },true))
   if(mail&&!user.verifiedAt&&user.status!=='disabled'){
    const help=node('details','')
    help.append(node('summary','How to verify this email'),node('p','Ask the student to open Student sign-in → Verify existing email, request a code and enter it with their current password. If they forgot the password, use an admin reset code first. Refresh this list after verification.'))
    card.append(help)
   }
   card.append(box,editor);list.append(card)
  }
 }
 async function refresh(){
  let cursor,all=[]
  do{
   const result=await post('list',{cursor})
   all.push(...result.users);cursor=result.cursor
  }while(cursor)
  users=all.sort((a,b)=>b.created-a.created)
  renderTabs()
 }
 function renderTabs(){
  document.querySelector('#overview').textContent=users.length+' accounts · '+users.reduce((n,u)=>n+u.sessions.length,0)+' active browser sessions'
  const nav=document.querySelector('#tabs');nav.replaceChildren()
  for(const key of ['pending','approved','disabled','all']){
   const btn=button(key[0].toUpperCase()+key.slice(1)+' ('+users.filter(u=>key==='all'||u.status===key).length+')',()=>{filter=key;renderTabs()},key!==filter)
   nav.append(btn)
  }
  show()
 }
 if(mode!=='dashboard')return login()
 app.innerHTML='<h1>Student dashboard</h1><p id=overview></p><a href="/">Open studio →</a><p>Confirm each student’s identity before approval.</p><input type=search id=search aria-label="Find a student" placeholder="Name, email or reference"><div id=tabs></div><section id=users>Loading…</section>'
 const delivery=node('details','')
 delivery.append(node('summary',mail?'Email settings · '+(native?'Cloudflare':'Resend'):'Email settings · Manual approval only'),
  node('p',native?'Sender and replies · '+academy:mail?'Replies · '+academy:'Email sending unavailable. Check the ACADEMY_MAIL binding.'))
 if(mail){
  const result=node('p','')
  result.setAttribute('role','status')
  delivery.append(node('small','Registration codes, password recovery and approval notices. A test goes only to the signed-in owner’s account email.'),
   button('Send test email',async()=>{
    result.textContent='Sending…'
    try{
     await post('testMail')
     result.textContent='Accepted for sending. Check your inbox and spam folder. Reply to test incoming mail.'
    }catch(e){result.textContent=e.message}
   },true),result)
 }
 document.querySelector('#overview').after(delivery)
 document.querySelector('#search').oninput=show
 app.append(button('Refresh',refresh,true),button('Sign out',async()=>{await post('logout');location.replace('/admin')},true))
 refresh().catch(e=>msg.textContent=e.message)
}`
