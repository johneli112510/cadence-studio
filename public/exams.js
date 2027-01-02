window.examCenter=function(initial,student){
 const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e}
 const btn=(t,fn,cls='')=>{const b=el('button',t,cls);b.type='button';b.onclick=fn;return b}
 const kinds=['Music theory','Ear training','Sight-reading','Rhythm accuracy']
 const termName=i=>['Piano','Violin','Guitar','Singing','Flute','Drums','Conducting','Viola','Cello','Ukulele','Alto Saxophone','Recorder'][i>>2]+' · '+['Beginner','Intermediate','Advanced','Performance'][i%4]
 const date=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Asia/Dubai'})
 const box=el('dialog','','examBox'),body=el('div'),msg=el('p'),top=el('div','','exrow')
 const style=el('style',[
 '.examBox,.exCert{color:#193e34;font:16px/1.48 system-ui;background:#faf9f4;text-align:left;box-sizing:border-box;overflow-wrap:anywhere}',
 '.examBox{width:min(94vw,600px);max-height:90dvh;border:0;border-radius:20px;padding:20px;margin:auto}.examBox::backdrop{background:#132f27aa}',
 '.examBox h2,.exCert h2{font:normal 27px Georgia;margin:16px 0 8px}.examBox p{margin:10px 0;white-space:pre-line}.examBox p:empty{display:none}',
 '.examBox button,.examBox select{font:600 15px system-ui;border:0;border-radius:14px;background:#e8ece4;color:#184935;min-height:44px;padding:10px 14px;margin:4px 0;touch-action:manipulation}',
 '.examBox select{max-width:100%;font-size:16px;width:100%;background:white;border:1px solid #ccc}.examBox button.solid{background:#154b3c;color:white}',
 '.exrow{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}.examBox .unit{padding:10px 0;border-bottom:1px solid #d9ded3}',
 '.examBox small{display:block;letter-spacing:normal;text-transform:none;color:#536960;font:14px system-ui}.examBox summary{cursor:pointer;margin:15px 0;font-weight:600}',
 '.examBox .gridAnswers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.examBox .pad{width:100%;height:125px;font-size:24px;user-select:none}',
 '.examBox svg{display:block;width:100%;max-width:310px;margin:auto}.exCert{padding:7%;border:5px double #a67f38;text-align:center;margin:12px 0;background:white}.exCert p{margin:14px 0}.exCert small{font-size:12px;display:block}',
 'body>.exCert{display:none}@media print{body:has(>.exCert)>:not(.exCert){display:none!important}body:has(>.exCert){margin:0!important;background:white!important;padding:0!important}body>.exCert{display:block;margin:8% auto;break-inside:avoid}dialog.examBox::backdrop{display:none}}'
 ].join(''))
 let term=initial,timer,nodes=[],cert,copy
 function quiet(){clearTimeout(timer);for(const o of nodes)try{o.stop()}catch{}nodes=[]}
 function printStart(){if(cert){copy=cert.cloneNode(true);document.body.append(copy)}}
 function printEnd(){copy?.remove()}
 window.addEventListener('beforeprint',printStart);window.addEventListener('afterprint',printEnd)
 top.append(el('strong','Examination center'),btn('Close',()=>box.close()))
 msg.setAttribute('role','status')
 box.append(style,top,msg,body);document.body.append(box);box.showModal()
 box.onclose=()=>{quiet();printEnd();window.removeEventListener('beforeprint',printStart);window.removeEventListener('afterprint',printEnd);box.remove()}
 function reset(){quiet();body.replaceChildren();msg.textContent='';cert=null;box.scrollTop=0}
 async function request(op,data={}){
  body.inert=true;msg.textContent='Loading…'
  try{
   const r=await fetch('/account/exams',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,student,term,...data})})
   const value=await r.json()
   if(!r.ok)throw Error(value.error)
   if(!box.open)return
   reset()
   if(op==='start')attempt(value);else home(value)
  }catch(e){
   msg.textContent=e.message||'Could not load exam.'
   msg.append(el('br'),btn('Reload center',()=>request('list')))
  }finally{body.inert=false;box.scrollTop=0}
 }
 function home(v){
  if(!v.terms.length){body.append(el('p','No courses assigned.'));return}
  term=v.term
  const select=el('select')
  select.setAttribute('aria-label','Semester')
  for(const i of v.terms)select.add(new Option(termName(i),i,false,i===term))
  select.onchange=()=>{term=Number(select.value);request('list')}
  body.append(select)
  if(v.result){
   const r=v.result
   body.append(el('h2',kinds[r.kind]+' · '+r.score+'%'),el('strong',r.score>=80?'Passed':'Try again'))
   if(r.review.length)body.append(el('p',r.review.join('\n')))
  }
  body.append(el('p','Pass each exam at 80%. Your best score counts.'))
  v.best.forEach((score,i)=>{
   const row=el('div','','exrow unit'),label=el('div')
   label.append(el('strong',kinds[i]),el('small',score===null?'No attempts':(score>=80?'Passed · ':'Best · ')+score+'%'))
   row.append(label)
   if(!student)row.append(btn(score===null?'Start':'Retake',()=>request('start',{kind:i}),score===null?'solid':''))
   body.append(row)
  })
  body.append(el('h2','Semester certificate'))
  if(v.certificate)body.append(btn('View certificate',()=>certificate(v.certificate),'solid'))
  else body.append(el('p',document.documentElement.dataset.user==='owner'?'Owner practice mode. Certificates are for students.':v.best.filter(x=>x>=80).length+' of 4 exams passed · '+(v.jury?'Teacher jury passed':'Teacher jury approval required')))
  if(v.history.length){
   const log=el('details')
   log.append(el('summary','Exam history ('+v.history.length+')'))
   for(const h of v.history)log.append(el('p',date(h.at)+' · '+kinds[h.kind]+' · '+h.score+'%'))
   body.append(log)
  }
 }
 function certificate(c){
  reset()
  cert=el('div','','exCert')
  cert.append(el('strong','C A D E N C E'),el('h2','Certificate of Semester Completion'),el('p','Awarded to'),el('h2',c.name),el('p','For completing all four examinations and the teacher-reviewed performance jury in'),el('h2',termName(term)),...c.marks.map((n,i)=>el('div',kinds[i]+' · '+n+'%')),el('p','Jury passed '+date(c.jury)+' · Issued '+date(c.issued)),el('small','Cadence Studio · '+c.code))
  body.append(cert,btn('Print certificate',()=>window.print(),'solid'),document.createTextNode(' '),btn('Back',()=>request('list')))
 }
 function staff(q){
  const img=el('div'),y=q.drums?56:92-6*q.symbol
  const up=y>56,x=up?147:133
  let art='<svg viewBox="0 0 240 114" role="img" aria-label="Staff with one note">'
  for(let i=0;i<5;i++)art+='<path d="M8 '+(32+i*12)+'H232" stroke="currentColor"/>'
  if(!q.drums&&q.clef&&q.clef!=='treble')art+=staffClef(q.clef)
  else art+=q.drums?'<path d="M22 44v24M32 44v24" stroke="black" stroke-width="5"/>':'<path fill="none" stroke="black" stroke-width="2.3" d="M30 79 C15 74 24 55 37 65 C48 76 32 91 20 79 C2 60 47 43 33 17 C19 25 32 61 36 91 Q36 106 23 99"/>'
  if(y===92)art+='<path d="M126 92h28" stroke="black"/>'
  art+='<ellipse cx="140" cy="'+y+'" rx="8" ry="5" stroke="black" stroke-width="2" fill="'+(q.drums&&q.symbol<2?'white':'black')+'"/>'
  if(!q.drums||q.symbol>0)art+='<path stroke="black" stroke-width="2" d="M'+x+' '+y+'v'+(up?-35:35)+'"/>'
  if(q.drums)for(let i=2;i<q.symbol;i++)art+='<path d="M133 '+(91-9*(i-2))+'q20 -9 13 -23q2 10 -13 16Z"/>'
  img.innerHTML=art+'</svg>';return img
 }
 function play(midi,delay,duration){
  const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay
  o.frequency.value=440*2**((midi-69)/12)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.16,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(gain);gain.connect(bus);o.start(t);o.stop(t+duration);nodes.push(o)
 }
 function attempt(a){
  const answers=[]
  const exit=()=>request('list')
  function submit(){quiet();body.replaceChildren(btn('Submit answers',submit,'solid'));request('submit',{answers,token:a.token})}
  function question(){
   reset()
   const q=a.questions[answers.length]
   body.append(el('small',kinds[a.kind]+' · '+(answers.length+1)+' / 5'),el('h2',q.prompt))
   if(q.pair)body.append(btn('Play interval',()=>{quiet();audio();q.pair.forEach((m,i)=>play(m,i*.67,.55))},'solid'))
   if(q.symbol!==undefined)body.append(staff(q))
   const choices=el('div','','gridAnswers')
   for(const c of q.choices)choices.append(btn(c,()=>{answers.push(c);if(answers.length===5)submit();else question()}))
   body.append(choices,btn('Exit exam',exit))
  }
  if(a.kind!==3){question();return}
  const beat=60000/a.bpm
  const pad=btn('Tap',()=>{},'solid pad'),hint=el('p','Listen to four clicks, then continue at the same tempo for eight taps. Six of seven gaps must be within 15% of the beat.')
  pad.disabled=true
  function tap(){
   if(pad.disabled)return
   const now=performance.now()
   if(!answers.length)pad.firstTap=now
   answers.push(now-pad.firstTap)
   pad.textContent=answers.length+' / 8'
   if(answers.length===8){pad.disabled=true;submit()}
  }
  pad.onpointerdown=e=>{if(e.isPrimary&&e.button===0)tap()}
  pad.onclick=e=>{if(!e.detail&&e.pointerType!=='touch'&&e.pointerType!=='mouse')tap()}
  const start=btn('Start count-in',async()=>{
   quiet();audio();pad.disabled=true;answers.length=0
   if(ctx.state!=='running')await ctx.resume()
   if(!start.isConnected)return
   for(let i=0;i<4;i++)play(i?79:84,i*beat/1000,.075)
   pad.textContent='Listen…';start.textContent='Restart'
   timer=setTimeout(()=>{pad.disabled=false;pad.textContent='Tap · 0 / 8'},beat*3.45)
  })
  body.append(el('h2','Rhythm · '+a.bpm+' bpm'),hint,pad,start,btn('Exit exam',exit))
 }
 request('list')
}
