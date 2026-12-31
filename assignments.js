const maxAudio=12*1024*1024
async function audioType(file){
 const a=new Uint8Array(await file.slice(0,16).arrayBuffer())
 const sig=String.fromCharCode(...a)
 if(sig.startsWith('RIFF')&&sig.slice(8,12)==='WAVE')return 'audio/wav'
 if(sig.startsWith('OggS'))return 'audio/ogg'
 if(sig.slice(4,8)==='ftyp')return 'audio/mp4'
 if(sig.startsWith('ID3')||(a[0]===255&&(a[1]&224)===224))return 'audio/mpeg'
 if(sig.startsWith('\x1a\x45\xdf\xa3'))return 'audio/webm'
}
export async function practiceAudio(r,bucket,who,read,json,error){
 const url=new URL(r.url),q=url.searchParams
 if(r.method==='POST'){
  if(who.id==='owner'||r.headers.get('Origin')!==url.origin)return error('Student access required.',403)
  if(Number(r.headers.get('Content-Length')||Infinity)>maxAudio+32768)return error('Maximum recording size is 12 MB.',413)
  const form=await r.formData().catch(()=>null),file=form?.get('audio')
  if(!file?.size||file.size>maxAudio)return error('Choose a recording up to 12 MB.')
  const type=await audioType(file)
  if(!type)return error('Choose MP3, WAV, M4A, Ogg or WebM audio.')
  return assignments(bucket,who,{op:'submit',task:form.get('task'),version:Number(form.get('version')),note:form.get('note')},read,json,error,{file,type})
 }
 if(!['GET','HEAD'].includes(r.method))return error('Method unavailable.',405)
 const id=q.get('student'),clip=q.get('clip')
 if(!/^[a-f0-9]{32}$/.test(id)||!/^[a-f0-9-]{36}$/.test(clip)||
   (who.id!==id&&(who.id!=='owner'||(await read(bucket,id))?.user.status!=='approved')))return error('Unavailable.',403)
 const list=await (await bucket.get('practice/v1/'+id))?.json()
 const ref=list?.flatMap(x=>x.history).find(h=>h.audio?.clip===clip)?.audio
 if(!ref)return error('Recording unavailable.',404)
 const {size,type}=ref
 const headers={'Cache-Control':'private, no-store','Accept-Ranges':'bytes','Content-Type':type,'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; sandbox"}
 const range=r.headers.get('Range')
 let offset=0,end=size-1
 if(range){
  const m=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(!m||(!m[1]&&!m[2]))return error('Invalid range.',416)
  offset=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
  if(m[1]&&m[2])end=Math.min(end,Number(m[2]))
  if(offset>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  headers['Content-Range']='bytes '+offset+'-'+end+'/'+size
 }
 const length=end-offset+1
 headers['Content-Length']=String(length)
 const obj=r.method==='HEAD'?null:await bucket.get('takes/v1/'+id+'/'+clip,{range:{offset,length}})
 if(!obj&&r.method!=='HEAD')return error('Recording unavailable.',404)
 return new Response(obj?.body||null,{headers,status:range?206:200})
}
// One private R2 record per student. Conditional writes protect concurrent reviews.
const day=ms=>new Date(ms+4*3600000).toISOString().slice(0,10)
const clean=(s,n)=>typeof s==='string'&&s.length<=n?s.trim():''
export async function assignments(bucket,who,b,read,json,error,upload){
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
 let takeKey
 if(!note&&!upload)return error('Enter up to 1,200 characters.')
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
  const entry={at:now,note,status:item.status,late:!teacher&&today>item.due}
  if(teacher&&b.grades!==undefined){
   if(!Array.isArray(b.grades)||b.grades.length!==4||!b.grades.every(n=>Number.isInteger(n)&&n>=1&&n<=5))return error('Choose all four ratings.')
   entry.grades=b.grades
  }
  if(upload){
   const clip=crypto.randomUUID()
   takeKey='takes/v1/'+id+'/'+clip
   if(!await bucket.put(takeKey,await upload.file.arrayBuffer(),{onlyIf:{etagDoesNotMatch:'*'}}))return error('Recording not saved. Try again.',409)
   entry.audio={clip,size:upload.file.size,type:upload.type}
  }
  item.history.push(entry)
 }
 if(!await bucket.put(key,JSON.stringify(items),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:"*"}})){
  if(takeKey)await bucket.delete(takeKey)
  return error('Another change was saved. Reopen Assignments.',409)
 }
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
 const criteria=['Tone and control','Rhythm and pulse','Accuracy','Expression and phrasing']
 const cleanup=[]
 function release(){cleanup.splice(0).forEach(fn=>fn());box.querySelectorAll('audio').forEach(a=>a.pause())}
 box.onclose=()=>{release();box.remove()};box.showModal()
 const date=s=>s.split('-').reverse().join('/')
 async function send(op,data={},file){
  message.textContent='';body.inert=true
  try{
   let form
   if(file){
    form=new FormData()
    for(const [k,v] of Object.entries(data))form.append(k,v)
    form.append('audio',file,'take')
    message.textContent='Uploading recording…'
   }
   const r=file?await fetch('/api/practice-audio',{method:'POST',body:form}):await fetch('/account/assignments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({student,op,...data})})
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
  release()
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
    if(h.audio){
     const player=el('audio');player.controls=true;player.preload='none';player.style.width='100%'
     player.src='/api/practice-audio?student='+(student||document.documentElement.dataset.user)+'&clip='+h.audio.clip
     player.onerror=()=>{if(player.isConnected)player.replaceWith(el('small','Unable to play this take. Check your connection or try another browser.'))}
     d.append(player)
    }
    if(h.grades){
     d.append(el('strong','Performance · '+h.grades.reduce((a,b)=>a+b,0)+'/20'))
     criteria.forEach((c,i)=>d.append(el('small',c+' · '+h.grades[i]+'/5')))
    }
   }
   const attempt={task:x.id,version:x.history.length}
   if(student&&x.status==='Submitted'){
    const n=field(d,'Feedback'),rubric=el('div')
    const marks=criteria.map(c=>{
     const row=el('label',c+' '),select=el('select')
     select.style.cssText='display:block;width:100%;font:inherit;padding:8px;border-radius:8px;background:white;color:inherit'
     select.add(new Option('Choose rating',''))
     ;['Needs support','Developing','Consistent','Secure','Performance ready'].forEach((v,i)=>select.add(new Option((i+1)+' · '+v,i+1)))
     row.append(select);rubric.append(row);return select
    })
    const score=el('strong')
    rubric.append(score);rubric.hidden=true
    rubric.onchange=()=>score.textContent='Total · '+marks.reduce((a,m)=>a+Number(m.value),0)+'/20'
    const toggle=button('Add assessment',()=>{rubric.hidden=!rubric.hidden;toggle.textContent=rubric.hidden?'Add assessment':'Remove assessment'},true)
    const review=op=>send(op,{...attempt,note:n.value,grades:rubric.hidden?undefined:marks.map(m=>Number(m.value))})
    d.append(toggle,rubric,el('br'),button('Complete',()=>review('complete')),button('Request revision',()=>review('revise'),true))
   }else if(!student&&pending){
    const n=field(d,'Practice notes'),picker=el('input'),preview=el('audio'),hint=el('small')
    picker.type='file';picker.accept='audio/*,.m4a,.webm,.ogg';picker.hidden=true
    preview.controls=true;preview.hidden=true;preview.style.width='100%'
    let take,url,rec,stream,timer,disposed=false
    const submit=button('Submit practice',()=>send('submit',{...attempt,note:n.value},take))
    const choose=button('Choose audio',()=>picker.click(),true)
    const clear=button('Remove take',()=>attach(),true)
    function attach(file){
     if(file&&(!file.size||file.size>12582912)){hint.textContent='Choose a nonempty recording up to 12 MB.';return}
     preview.pause();preview.removeAttribute('src')
     if(url)URL.revokeObjectURL(url)
     take=file;clear.hidden=preview.hidden=!take
     if(file){url=URL.createObjectURL(file);preview.src=url}
     hint.textContent=file?'Preview before submitting.':'Optional audio · up to 12 MB'
    }
    picker.onchange=()=>{attach(picker.files[0]);picker.value=''}
    function free(){clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null}
    function reset(){free();rec=null;record.textContent='Record';record.disabled=choose.disabled=submit.disabled=clear.disabled=false}
    const record=button('Record',async()=>{
     if(rec){record.disabled=true;rec.stop();return}
     record.disabled=choose.disabled=submit.disabled=clear.disabled=true
     try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true})
      if(disposed||!d.open){reset();return}
      preview.pause();const chunks=[]
      rec=new MediaRecorder(stream,{audioBitsPerSecond:96000})
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      rec.onstop=()=>{
       if(!disposed&&rec)attach(new Blob(chunks,{type:rec.mimeType}))
       reset()
      }
      rec.onerror=()=>{reset();hint.textContent='Recording failed. Choose an audio file instead.'}
      rec.start();record.disabled=false;record.textContent='Stop recording'
      const start=Date.now()
      hint.textContent='Recording · five-minute limit'
      timer=setInterval(()=>{
       const sec=Math.floor((Date.now()-start)/1000)
       hint.textContent='Recording · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' / 5:00'
       if(sec>=300&&rec?.state==='recording')record.click()
      },500)
     }catch{reset();hint.textContent='Microphone unavailable. Allow microphone access or choose a file.'}
    },true)
    record.hidden=!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia
    const stop=()=>{if(rec?.state==='recording')rec.stop();free()}
    d.addEventListener('toggle',()=>{if(!d.open)stop()})
    cleanup.push(()=>{disposed=true;stop();if(url)URL.revokeObjectURL(url)})
    attach()
    d.append(hint,picker,record,choose,clear,preview,el('br'),submit)
   }
   body.append(d)
  }
 }
 send('list')
}`
