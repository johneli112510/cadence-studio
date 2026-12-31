// One private R2 record per student. Conditional writes protect concurrent reviews.
const day=ms=>new Date(ms+4*3600000).toISOString().slice(0,10)
const clean=(s,n)=>typeof s==='string'&&s.length<=n?s.trim():''
export async function assignments(bucket,who,b,read,json,error){
 const teacher=who.id==='owner',id=teacher?b.student:who.id
 if(!/^[a-f0-9]{32}$/.test(id)||(!teacher&&b.student!==undefined))return error('Invalid student.',403)
 if(!teacher&&!['list','submit'].includes(b.op))return error('Teacher only.',403)
 if(teacher&&(await read(bucket,id))?.user.status!=='approved')return error('Choose an approved student.',403)
 const key='practice/v1/'+id,obj=await bucket.get(key)
 const items=obj?await obj.json():[],now=Date.now(),today=day(now)
 const result=()=>json({items,today})
 if(b.op==='list')return result()
 const item=items.find(x=>x.id===b.task)
 const note=clean(b.note,1200)
 if(!note)return error('Enter up to 1,200 characters.')
 if(teacher&&b.op==='create'){
  const title=clean(b.title,90)
  if(!title||typeof b.due!=='string'||!/^\d{4}-\d\d-\d\d$/.test(b.due)||b.due<today||!Number.isFinite(Date.parse(b.due))||day(Date.parse(b.due))!==b.due)return error('Enter a title and a valid due date from today onwards.')
  items.unshift({id:crypto.randomUUID(),title,due:b.due,note,status:'Assigned',history:[]})
 }else{
  if(!item||item.history.length!==b.version)return error('Assignment changed. Reopen Assignments to refresh.',409)
  if(!teacher&&b.op==='submit'&&['Assigned','Revise'].includes(item.status)){
   item.status='Submitted'
  }else if(teacher&&item.status==='Submitted'&&['complete','revise'].includes(b.op)){
   item.status=b.op==='complete'?'Completed':'Revise'
  }else return error('Action unavailable.',403)
  item.history.push({at:now,note,status:item.status,late:!teacher&&today>item.due})
 }
 if(!await bucket.put(key,JSON.stringify(items),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:"*"}}))return error('Another change was saved. Reopen Assignments.',409)
 return result()
}

// Embedded in both signed-in pages. User content always goes through textContent.
export const openPractice=String.raw`function openPractice(student,name){
 const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n}
 const box=el('dialog'),body=el('div'),message=el('p'),bar=el('div')
 box.className='practiceBoard'
 const style=el('style',"\n .practiceBoard{width:min(94vw,620px);max-height:88dvh;box-sizing:border-box;background:#faf9f5;color:#173d34;border:0;border-radius:20px;padding:20px;overflow:auto;overflow-wrap:anywhere;font:16px/1.5 system-ui}\n .practiceBoard::backdrop{background:#102b2580}\n .practiceBoard .topline{display:flex;justify-content:space-between;align-items:center;gap:12px}\n .practiceBoard details{background:white;border:1px solid #dddcd2;border-radius:14px;margin:12px 0;padding:14px}\n .practiceBoard summary{font-weight:650;cursor:pointer}\n .practiceBoard small{display:block;color:#52675e;font:14px/1.6 system-ui;letter-spacing:normal;text-transform:none}\n .practiceBoard p{white-space:pre-wrap;margin:8px 0 16px;color:inherit}\n .practiceBoard label{display:block;margin:12px 0;font-weight:500}\n .practiceBoard :is(input,textarea){display:block;width:100%;box-sizing:border-box;font:16px system-ui;padding:10px;border:1px solid #cdcfc7;border-radius:9px;background:white;color:inherit}\n .practiceBoard button{background:#184c3f;color:white;padding:10px 15px;font:600 15px system-ui;border:0;border-radius:20px;margin:5px 5px 5px 0}\n .practiceBoard button.alt{background:#ebece5;color:#184c3f}\n .practiceBoard button:disabled{opacity:.55}\n ")
 function button(title,fn,alt=false){
  const b=el('button',title);b.type='button';b.onclick=fn;if(alt)b.className='alt';return b
 }
 bar.className='topline'
 bar.append(el('strong',student?'Assignments · '+name:'My assignments'),button('Close',()=>box.close(),true))
 message.setAttribute('role','status')
 box.append(style,bar,message,body);document.body.append(box)
 box.onclose=()=>box.remove();box.showModal()
 const date=s=>s.split('-').reverse().join('/')
 async function send(op,data={}){
  message.textContent='';body.inert=true
  try{
   const r=await fetch('/account/assignments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student,op,...data})})
   const result=await r.json()
   if(!r.ok)throw Error(result.error)
   draw(result)
   if(op!=='list')message.textContent=({create:'Assignment sent.',submit:'Practice submitted.',complete:'Feedback sent. Assignment completed.',revise:'Revision requested.'})[op]
  }catch(e){message.textContent=e.message||'Unable to save. Please retry.'}
  finally{body.inert=false;box.scrollTop=0}
 }
 function field(parent,title,type='textarea'){
  const label=el('label',title),n=el(type==='textarea'?type:'input')
  if(type==='textarea')n.rows=4;else n.type=type
  n.maxLength=type==='text'?90:1200
  label.append(n);parent.append(label);return n
 }
 function draw({items,today}){
  body.replaceChildren(el('small','Deadlines are at the end of the day in Dubai.'))
  if(student){
   const d=el('details');d.open=!items.length;d.append(el('summary','New assignment'))
   const title=field(d,'Title','text'),due=field(d,'Due date','date'),note=field(d,'Practice instructions')
   due.min=today;due.value=new Date(Date.parse(today)+604800000).toISOString().slice(0,10)
   d.append(button('Assign',()=>send('create',{title:title.value,due:due.value,note:note.value})));body.append(d)
  }else if(!items.length)body.append(el('p','No assignments yet.'))
  const rank=x=>x.status==='Completed'?2:(student?x.status==='Submitted':x.status!=='Submitted')?0:1
  for(const x of items.sort((a,b)=>rank(a)-rank(b)||a.due.localeCompare(b.due))){
   const d=el('details'),summary=el('summary',x.title)
   const pending=['Assigned','Revise'].includes(x.status)
   const due=pending&&today>x.due?'Overdue':pending&&today===x.due?'Due today':'Due'
   const line=el('small',x.status+' · '+due+' '+date(x.due))
   if(due==='Overdue')line.style.color='#983c26'
   summary.append(line);d.append(summary,el('p',x.note))
   for(const h of x.history){
    d.append(el('small',(h.status==='Submitted'?'Student submission':'Teacher feedback')+(h.late?' · Late':'')+' · '+new Date(h.at).toLocaleDateString('en-GB',{timeZone:'Asia/Dubai'})),el('p',h.note))
   }
   const act=(label,op,n,alt)=>button(label,()=>send(op,{task:x.id,version:x.history.length,note:n.value}),alt)
   if(student&&x.status==='Submitted'){
    const n=field(d,'Feedback')
    d.append(act('Complete','complete',n),act('Request revision','revise',n,true))
   }else if(!student&&pending){
    const n=field(d,'What did you practise? Include your tempo, progress and questions.')
    d.append(act('Submit practice','submit',n))
   }
   body.append(d)
  }
 }
 send('list')
}`
