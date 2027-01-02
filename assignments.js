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
 const learner=teacher?(await read(bucket,id))?.user:who
 if(teacher&&learner?.status!=='approved')return error('Choose an approved student.',403)
 const key='practice/v1/'+id,obj=await bucket.get(key)
 const items=obj?await obj.json():[],now=Date.now(),today=day(now)
 const terms=Array.from({length:48},(_,i)=>i).filter(i=>!learner.policy?.courses||learner.policy.courses.includes(String(i>>2)))
 const result=()=>json({items,today,learner:learner.name,terms})
 if(b.op==='list')return result()
 const item=items.find(x=>x.id===b.task)
 const note=clean(b.note,1200)
 let takeKey
 if(!note&&!upload)return error('Enter up to 1,200 characters.')
 if(teacher&&b.op==='create'){
  const title=clean(b.title,90)
  if(!title||typeof b.due!=='string'||!/^\d{4}-\d\d-\d\d$/.test(b.due)||b.due<today||!Number.isFinite(Date.parse(b.due))||day(Date.parse(b.due))!==b.due)return error('Enter a title and a valid due date from today onwards.')
  const jury=b.jury
  if(jury!==undefined){
   if(!terms.includes(jury))return error('Select an assigned semester.',403)
   if(items.some(x=>x.jury===jury&&x.status!=='Completed'))return error('This semester already has an open jury.',409)
  }
  items.unshift({id:crypto.randomUUID(),jury,title,due:b.due,note,status:'Assigned',history:[]})
 }else{
  if(!item||item.history.length!==b.version)return error('Assignment changed. Reopen Assignments to refresh.',409)
  if(!teacher&&b.op==='submit'&&['Assigned','Revise'].includes(item.status)){
   if(item.jury!==undefined){
    if(!terms.includes(item.jury))return error('Course access is paused. Contact your teacher.',403)
    if(!upload)return error('Attach a performance recording for this jury.')
   }
   item.status='Submitted'
  }else if(teacher&&item.status==='Submitted'&&['complete','revise'].includes(b.op)){
   if(item.jury!==undefined&&!terms.includes(item.jury))return error('Course access is paused.',403)
   if(item.jury!==undefined&&!b.grades)return error('Rate all four criteria for this jury.')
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
export const openPractice=String.raw`function openPractice(student,name,report=false,semester){
 const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n}
 const box=el('dialog'),body=el('div'),message=el('p'),bar=el('div')
 box.className='practiceBoard'
 const style=el('style',"\n .practiceBoard{width:min(94vw,620px);max-height:88dvh;box-sizing:border-box;background:#faf9f5;color:#173d34;border:0;border-radius:20px;padding:20px;overflow:auto;overflow-wrap:anywhere;font:16px/1.5 system-ui}\n .practiceBoard::backdrop{background:#102b2580}\n .practiceBoard .topline{display:flex;justify-content:space-between;align-items:center;gap:12px}\n .practiceBoard details{background:white;border:1px solid #dddcd2;border-radius:14px;margin:12px 0;padding:14px}\n .practiceBoard summary{font-weight:650;cursor:pointer}\n .practiceBoard small{display:block;color:#52675e;font:14px/1.6 system-ui;letter-spacing:normal;text-transform:none}\n .practiceBoard p{white-space:pre-wrap;margin:8px 0 16px;color:inherit}\n .practiceBoard label{display:block;margin:12px 0;font-weight:500}\n .practiceBoard :is(input,textarea){display:block;width:100%;box-sizing:border-box;font:16px system-ui;padding:10px;border:1px solid #cdcfc7;border-radius:9px;background:white;color:inherit}\n .practiceBoard button{background:#184c3f;color:white;padding:10px 15px;font:600 15px system-ui;border:0;border-radius:20px;margin:5px 5px 5px 0}\n .practiceBoard button.alt{background:#ebece5;color:#184c3f}\n .practiceBoard button:disabled{opacity:.55}\n ")
 function button(title,fn,alt=false){
  const b=el('button',title);b.type='button';b.onclick=fn;if(alt)b.className='alt';return b
 }
 const termName=i=>['Piano','Violin','Guitar','Singing','Flute','Drums','Conducting','Viola','Cello','Ukulele','Alto Saxophone','Recorder'][i>>2]+' · '+['Beginner','Intermediate','Advanced','Performance'][i%4]
 const juryTitle=x=>x.jury===undefined?x.title:termName(x.jury)+' jury · '+x.title
 bar.className='topline'
 bar.append(el('strong',report?'Performance report':semester!==undefined?'Teacher jury · '+termName(semester):student?'Assignments · '+name:'My assignments'),button('Close',()=>box.close(),true))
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
 function performanceReport(items,today,learner){
  const history=[],latest=[]
  for(const task of items){
   const rows=task.history.filter(h=>h.grades).map(h=>({...h,title:juryTitle(task),total:h.grades.reduce((a,b)=>a+b,0)}))
   history.push(...rows)
   if(rows.length)latest.push(rows.at(-1))
  }
  history.sort((a,b)=>a.at-b.at)
  const sheet=el('div');sheet.className='cadenceSheet'
  const css=el('style',[
   '.cadenceSheet{font:16px/1.45 system-ui;color:#163f35;overflow-wrap:anywhere;text-align:left}',
   '.cadenceSheet h2{font:normal 26px Georgia;margin:8px 0}.cadenceSheet h3{font:bold 17px system-ui;margin:20px 0 7px;break-after:avoid}',
   '.cadenceSheet small{display:block;color:#506960;font:14px/1.5 system-ui;letter-spacing:0;text-transform:none}',
   '.cadenceSheet p{margin:6px 0 12px;white-space:pre-wrap}.cadenceSheet .datum{break-inside:avoid;margin:9px 0}',
   '.cadenceSheet .track{height:9px;background:#e3e8e1;border-radius:6px;overflow:hidden;margin-top:4px;print-color-adjust:exact}',
   '.cadenceSheet .fill{background:#256853;height:100%}.cadenceSheet .metric{display:flex;gap:10px;justify-content:space-between}.cadenceSheet b{white-space:nowrap}',
   'body>.cadenceSheet{display:none}',
   '@media print{body:has(>.cadenceSheet)>:not(.cadenceSheet){display:none!important}body>.cadenceSheet{display:block;font-size:11pt}body:has(>.cadenceSheet){background:white!important;margin:0!important;padding:0!important;overflow:visible!important}dialog.practiceBoard::backdrop{display:none}}'
  ].join(''))
  box.append(css)
  function datum(label,value,max,digits=0){
   const row=el('div'),line=el('div'),track=el('div'),fill=el('div')
   row.className='datum';line.className='metric';track.className='track';fill.className='fill'
   line.append(el('span',label),el('b',value.toFixed(digits)+' / '+max))
   fill.style.width=value/max*100+'%';track.append(fill);row.append(line,track);sheet.append(row)
  }
  const completed=items.filter(t=>t.status==='Completed').length
  sheet.append(el('small','CADENCE  ·  '+date(today)),el('h2',learner||'Student progress'),el('small',completed+' of '+items.length+' assignments completed · '+history.length+' graded attempts'))
  const juries=items.filter(t=>t.jury!==undefined)
  if(juries.length){
   sheet.append(el('h3','Teacher jury record'))
   for(const t of juries){
    const last=t.history.at(-1)
    const result=t.status==='Completed'?'Passed · '+new Date(last.at).toLocaleDateString('en-GB',{timeZone:'Asia/Dubai'})+' · '+last.grades.reduce((a,b)=>a+b,0)+'/20':t.status
    sheet.append(el('p',juryTitle(t)+' · '+result))
   }
  }
  const pending=items.filter(t=>['Revise','Assigned'].includes(t.status)).sort((a,b)=>a.due.localeCompare(b.due))
  const recent=history.at(-1)
  if(latest.length){
   const avg=latest.reduce((a,h)=>a+h.total,0)/latest.length
   sheet.append(el('h3','Average · '+avg.toFixed(1)+' / 20'),el('small','Latest grade per assignment. Ungraded work is excluded.'))
   const sums=criteria.map((_,i)=>latest.reduce((a,h)=>a+h.grades[i],0))
   const low=Math.min(...sums),high=Math.max(...sums)
   const labels=v=>criteria.filter((_,i)=>sums[i]===v).join(', ')
   sums.forEach((s,i)=>datum(criteria[i],s/latest.length,5,1))
   if(high===low)sheet.append(el('p','All four criteria are evenly matched.'))
   else sheet.append(el('p','Strongest · '+labels(high)),el('p','Practice focus · '+labels(low)))
   const drills=[
    'Repeat one short phrase at three volumes. Listen for a clear start, steady sound and controlled release.',
    'Clap the rhythm over a slow pulse. Perform it twice at that tempo before adding 4 bpm.',
    'Isolate two difficult beats. Practise slowly until three clean repetitions, then add the surrounding beats.',
    'Mark the high point of one phrase. Perform it twice with different dynamics and compare the shape.'
   ]
   const focus=sums.map((s,i)=>s===low?i:-1).filter(i=>i>=0)
   sheet.append(el('h3','This week · three 15-minute sessions'),el('small','Suggested from your rubric scores. Use '+(pending[0]||recent).title+'.'))
   for(let i=0;i<2;i++){
    const k=focus[i%focus.length]
    sheet.append(el('p','Session '+(i+1)+' · '+(i&&focus.length===1?'Repeat the exercise on a second phrase and compare both takes.':drills[k])))
   }
   sheet.append(el('p','Session 3 · Record one uninterrupted take. Compare it with the teacher’s feedback and write down one change you can hear.'))
   sheet.append(el('h3','Latest graded feedback'),el('small',recent.title),el('p',recent.note))
   sheet.append(el('h3','Grade history'),el('small','Every graded attempt, oldest first.'))
   for(const h of history)datum(new Date(h.at).toLocaleDateString('en-GB',{timeZone:'Asia/Dubai'})+' · '+h.title+' · '+h.status,h.total,20)
  }else{
   sheet.append(el('h3','No grades yet'),el('p','Your chart and rubric scores will appear after your teacher grades a submission.'),
    el('h3','This week'),el('p',pending.length?'Practise '+pending[0].title+' slowly. Record one take, listen back and submit your observations.':'Choose a short passage from your lessons. Record a first take and repeat it later this week at the same tempo.'))
  }
  if(pending.length){
   sheet.append(el('h3','Open assignments'))
   for(const t of pending)sheet.append(el('p',t.title+' · '+t.status+' · '+(t.due<today?'Overdue ':'Due ')+date(t.due)))
  }
  const copy=sheet.cloneNode(true)
  function printStart(){document.body.append(copy)}
  function printEnd(){copy.remove()}
  window.addEventListener('beforeprint',printStart)
  window.addEventListener('afterprint',printEnd)
  cleanup.push(()=>{
   printEnd()
   window.removeEventListener('beforeprint',printStart)
   window.removeEventListener('afterprint',printEnd)
  })
  body.replaceChildren(button('Print report',()=>window.print(),true),sheet)
 }
 function draw({items,today,learner,terms}){
  release()
  if(report)return performanceReport(items,today,name||learner)
  if(semester!==undefined)items=items.filter(x=>x.jury===semester)
  body.replaceChildren(el('small','Deadlines are at the end of the day in Dubai.'))
  if(student){
   const d=el('details');d.open=!items.length;d.append(el('summary','New assignment'))
   const kind=el('select')
   kind.setAttribute('aria-label','Assignment type')
   kind.style.cssText='width:100%;padding:10px;margin-top:10px;font:inherit;color:inherit;border:1px solid #ccc;border-radius:10px;background:white'
   kind.add(new Option('Practice assignment',''))
   for(const i of terms)kind.add(new Option('Jury · '+termName(i),i))
   const rule=el('small','Requires a recording and a four-part assessment. You decide whether the performance passes.')
   rule.hidden=true
   kind.onchange=()=>{rule.hidden=kind.value===''}
   d.append(kind,rule)
   const title=field(d,'Title','text'),due=field(d,'Due date','date'),note=field(d,'Practice instructions')
   due.min=today;due.value=new Date(Date.parse(today)+604800000).toISOString().slice(0,10)
   d.append(button('Assign',()=>send('create',{jury:kind.value===''?undefined:Number(kind.value),title:title.value,due:due.value,note:note.value})));body.append(d)
  }else if(!items.length)body.append(el('p',semester===undefined?'No assignments yet.':'Your teacher has not assigned a jury for this semester yet.'))
  const rank=x=>x.status==='Completed'?2:(student?x.status==='Submitted':x.status!=='Submitted')?0:1
  for(const x of items.sort((a,b)=>rank(a)-rank(b)||a.due.localeCompare(b.due))){
   const jury=x.jury!==undefined
   const rubricLabels=jury?[
    ['Touch and balance','Hand coordination'],['Bow control','Intonation'],['Right-hand control','Fretting accuracy'],
    ['Breath and resonance','Pitch and diction'],['Air and articulation','Fingering and pitch'],['Stick control','Limb coordination'],
    ['Gesture clarity','Cues and releases'],['Bow distribution','Alto-clef accuracy'],['Bow contact','Shifts and intonation'],
    ['Strumming control','Chord changes'],['Air and articulation','Keywork and pitch'],['Air and tonguing','Hole coverage and pitch']
   ][x.jury>>2]:null
   const labels=rubricLabels?[rubricLabels[0],criteria[1],rubricLabels[1],criteria[3]]:criteria
   const d=el('details'),summary=el('summary',juryTitle(x))
   const pending=['Assigned','Revise'].includes(x.status)
   const due=pending&&today>x.due?'Overdue':pending&&today===x.due?'Due today':'Due'
   const line=el('small',jury&&x.status==='Completed'?'Passed by teacher · '+new Date(x.history.at(-1).at).toLocaleDateString('en-GB',{timeZone:'Asia/Dubai'}):x.status+' · '+due+' '+date(x.due))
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
     labels.forEach((c,i)=>d.append(el('small',c+' · '+h.grades[i]+'/5')))
    }
   }
   const attempt={task:x.id,version:x.history.length}
   if(student&&x.status==='Submitted'){
    const n=field(d,'Feedback'),rubric=el('div')
    const marks=labels.map(c=>{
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
    if(jury){toggle.hidden=true;rubric.hidden=false;d.append(el('small','Rate all four criteria and add feedback. Passing records your approval in the student report.'))}
    d.append(toggle,rubric,el('br'),button(jury?'Pass jury':'Complete',()=>review('complete')),button('Request revision',()=>review('revise'),true))
   }else if(!student&&pending){
    if(jury&&!terms.includes(x.jury)){d.append(el('p','Course access paused. Ask your teacher to restore it before submitting.'));body.append(d);continue}
    if(jury)d.append(el('p','Submit one continuous performance. Include the work and composer in your notes.'))
    const n=field(d,'Practice notes'),picker=el('input'),preview=el('audio'),hint=el('small')
    picker.type='file';picker.accept='audio/*,.m4a,.webm,.ogg';picker.hidden=true
    preview.controls=true;preview.hidden=true;preview.style.width='100%'
    let take,url,rec,stream,timer,disposed=false
    const submit=button(jury?'Submit jury':'Submit practice',()=>send('submit',{...attempt,note:n.value},take))
    const choose=button('Choose audio',()=>picker.click(),true)
    const clear=button('Remove take',()=>attach(),true)
    function attach(file){
     if(file&&(!file.size||file.size>12582912)){hint.textContent='Choose a nonempty recording up to 12 MB.';return}
     preview.pause();preview.removeAttribute('src')
     if(url)URL.revokeObjectURL(url)
     take=file;clear.hidden=preview.hidden=!take
     if(file){url=URL.createObjectURL(file);preview.src=url}
     hint.textContent=file?'Preview before submitting.':(jury?'Recording required':'Optional audio')+' · up to 12 MB'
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
