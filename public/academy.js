const levels=['Beginner','Intermediate','Advanced','Performance']
const repertoire=[
 'Choose four bars or a short exercise. Mark the starting position and count aloud before playing twice.',
 'Choose eight bars. Mark two phrases, isolate the join and perform both without stopping.',
 'Choose a 16-bar passage. Mark the form, compare two interpretations and justify your choice in the journal.',
 'Program two contrasting works you can perform comfortably. Introduce each, perform both in one take and recover from errors without restarting.'
]
function recordFor(n){return state.terms?.[n]||{}}
function storeTerm(n,patch){
 state.terms??={}
 state.terms[n]={...recordFor(n),...patch};save()
}
function nextTerm(c){
 const i=levels.findIndex((_,j)=>!recordFor(c*4+j).passed)
 return 4*c+(i<0?3:i)
}
function termLink(c){
 const n=nextTerm(c)
 return `<div class=term><small>Music academy · ${courseNames[c]}</small><p>${levels[n%4]} · Semester ${n%4+1} of 4</p><button onclick="go('academy/${n}')">Open semester →</button></div>`
}
function transcript(){
 return '<h2>Academy record · Self-assessments</h2>'+courseNames.map((name,c)=>!available(c)?'':`<button class=item onclick="go('academy/${nextTerm(c)}')">${name} · ${levels.filter((_,i)=>recordFor(4*c+i).passed).length}/4 juries passed →</button>`).join('')
}
function academy(n){
 const c=n>>2,l=n%4,r=recordFor(n),id=c<6?c*6+[0,2,4,5][l]:lessonId(c,l*12),keys=study[id][0]
 return `<div class="lesson acad"><button class=back onclick="go('course/${c}')">← ${courseNames[c]} lessons</button>
 <h1>${courseNames[c]} academy</h1>
 <div>${levels.map((x,j)=>`<button class="${j===l?'primary':'outline'}" onclick="go('academy/${4*c+j}')">${j+1} · ${x}${recordFor(4*c+j).passed?' ✓':''}</button>`).join('')}</div>
 ${semesterList(c,l,true)}
 <div class=term><small>Semester ${l+1} · ${levels[l]} · 12 weeks</small><h2>Weeks 1–4 · Technique</h2><p>${projects[c]?.[l]||courses[c][l*12][c===6?3:2]}</p>
 <button onclick="go('lesson/${id}')">Review fundamentals · ${courses[c][lessonIndex(id)][0]} →</button></div>
 <section class=panel><small>Weeks 5–8</small><h2>Repertoire workshop</h2>${assignmentDetails(r.scoreId)}${scoreLink(c,l)}<p>${repertoire[l]}</p>
 <label>Work, exercise or bar numbers<input id=work maxlength=160 style="width:100%" placeholder="Enter your selection" oninput="storeTerm(${n},{work:this.value,scoreId:null})"></label>
 <p>${keys.length?'Related book study · '+(study[id][1]||courses[c][lessonIndex(id)][0]):'Use your assigned study material.'}</p>${keys.map(k=>`<button class=ref onclick="stopLab();readPage('${k}')">${pageTitle(k)} ›</button>`).join('')}
 <label>Interpretation journal<textarea id=interpret maxlength=1500 placeholder="What changed between takes?" oninput="storeTerm(${n},{notes:this.value})"></textarea></label>
 </section>
 <section class=panel><small>Semester assessment</small><h2>Examination center</h2><p>Theory, listening, reading and rhythm · 80% per exam</p><button class=primary onclick="examCenter(${n})">Open exams</button></section>
 <section class=panel><small>Weeks 9–11</small><h2>Sight-reading practice</h2><p>Read an unfamiliar line in 4/4. ${c===5?'Tap the rhythm on your pad, then identify each duration.':'Identify the written pitches in order, then practice the line in a comfortable octave.'} The quiz scores recognition. Rate your playing separately at the jury.</p>
 <button class=primary onclick="newExam(${n})">New reading</button><div id=exam></div><p id=best>Best score · ${r.best??'—'}% · Pass at 80%</p></section>
 <section class=panel>${c===5||c===6?'<h2>Pulse check</h2><p>Listen to four clicks, then tap eight steady beats at the same tempo.</p><button onclick="pulseTest()">Start count-in</button><button id=tapper disabled>Tap beat</button><p id=pulse></p>':pitchPanel(c)}</section>
 ${owner?'':`<section class=panel><small>Week 12 · Teacher review</small><h2>Semester jury</h2><p>Submit your performance and view your teacher’s decision.</p><button class=primary onclick="window.openPractice(undefined,undefined,false,${n})">Teacher jury</button></section>`}
 <form class=panel id=jury onsubmit="event.preventDefault();juryResult(${n},this)"><small>Week 12 · Self-assessment</small><h2>Perform in one take</h2><p>${studioData.faculty[c]?.juryPrompt||courses[c][l*12+11].at(-1)}</p><p>Perform your selected repertoire. Ask a listener to rate it or assess yourself. Pass with a named selection, 80% reading and at least Secure in every category.</p>
 ${[c===6?'Gesture clarity':'Sound & ease','Pulse & recovery',c===6?'Cues and releases':c===5?'Limb balance':'Pitch or voicing','Expression & continuity'].map((x,j)=>`<label>${x} <select name="j${j}" required><option value="">Rate</option>${studioData.rubricLevels.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>`).join('')}
 <button class=primary>Save self-assessment</button><p id=verdict role=status>${safeName(r.result||'')}</p><div id=advance>${advanceLink(n)}</div></form><p>Sync status in Progress · Independent study program</p></div>`
}
function advanceLink(n){return recordFor(n).passed?`<button type=button onclick="go('${n%4===3?'progress':'academy/'+(n+1)}')">✓ Passed · ${n%4===3?'View record':'Next semester'} →</button>`:''}
function juryResult(n,f){
 const scores=seq(4).map(i=>+f.elements['j'+i].value),r=recordFor(n)
 const issues=[]
 if(!r.work?.trim())issues.push('Name your repertoire above.')
 if(!(r.best>=80))issues.push('Repeat the reading exam.')
 scores.forEach((v,i)=>{if(!v)issues.push('Revisit '+f.querySelectorAll('label')[i].firstChild.textContent.trim()+'.')})
 const result=new Date().toLocaleDateString('en-GB')+' · '+scores.map(x=>studioData.rubricLevels[x]).join(' / ')+' · '+(issues.join(' ')||'Semester passed.')
 logActivity(courseNames[n>>2]+' · '+levels[n%4]+' · Jury · '+result)
 storeTerm(n,{result,passed:!!r.passed||!issues.length})
 $('#verdict').textContent=result;$('#advance').innerHTML=advanceLink(n)
}
let sheetTest,labTimer,micStream,labEpoch=0
function newExam(n){
 const l=n%4,course=n>>2,drums=course===5
 const clef=course===7?'alto':course===8?'bass':'treble'
 const bank=drums?['Quarter','Half','Whole','Eighth'].slice(0,l>=2?4:l?3:2):(course===7?'D3 E3 F3 G3 A3 B3 C4 D4 E4 F4 G4'.split(' '):course===8?'E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3'.split(' '):['C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5']).slice(0,[5,7,9,11][l])
 const notes=[],bars=2+l
 let html=''
 for(let b=0;b<bars;b++){
  let left=4
  let svg='<svg viewBox="0 0 320 116" aria-label="Measure '+(b+1)+'">'+seq(5).map(i=>`<path d="M4 ${32+i*12}H315" stroke="#223e34"/>`).join('')+'<path d="M315 32V80" stroke="black"/>'
  if(clef!=='treble')svg+=staffClef(clef)
  else if(!drums)svg+='<path fill="none" stroke="black" stroke-width="2.3" d="M23 79 C8 74 17 55 30 65 C41 76 25 91 13 79 C-5 60 40 43 26 17 C12 25 25 61 29 91 Q29 106 16 99"/><circle cx="17" cy="97" r="4"/>'
  else svg+='<path stroke="black" stroke-width="5" d="M17 44V68 M26 44V68"/>'
  svg+='<text x="40" y="54" font-size="24">4</text><text x="40" y="78" font-size="24">4</text>'
  while(left){
   const options=(l>=2?[.5,1,2,4]:[1,2,4]).filter(x=>x<=left&&(x<=2||l>0))
   const beats=drums&&l===3&&left===4 ? .5:drums?options[Math.floor(Math.random()*options.length)]:l&&left>=2&&Math.random()<.3?2:1
   const idx=drums?(beats===.5?3:Math.log2(beats)):Math.floor(Math.random()*bank.length)
   const x=82+(4-left)*62,y=drums?56:92-idx*6
   if(y===92)svg+=`<path d="M${x-13} 92h26" stroke="black"/>`
   svg+=`<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="${beats<=1?'black':'white'}" stroke="black" stroke-width="2"/>`
   if(beats<4)svg+=`<path d="M${x+(y>56?7:-7)} ${y}v${y>56?-35:35}" stroke="black" stroke-width="2"/>`
   if(beats===.5)svg+=`<path d="M${x-7} ${y+35}q18 -8 12 -23q2 10 -12 16Z"/>`
   notes.push(bank[idx]);left-=beats
  }
  html+=svg+'</svg>'
 }
 sheetTest={n,notes,answers:[],bank}
 $('#exam').innerHTML=html+'<div id=answerBox></div>';examButtons()
}
function examButtons(){
 const {n,notes,answers,bank}=sheetTest
 if(answers.length<notes.length){
  $('#answerBox').innerHTML='<p>Note '+(answers.length+1)+' of '+notes.length+' · '+answers.join(' ')+'</p>'+bank.map((v,i)=>`<button onclick="sheetTest.answers.push(sheetTest.bank[${i}]);examButtons()">${v}</button>`).join('')+'<button onclick="sheetTest.answers.pop();examButtons()">Undo</button>';return
 }
 const misses=notes.flatMap((x,i)=>x===answers[i]?[]:[(i+1)+' → '+x])
 const score=Math.round(100*(1-misses.length/notes.length)),best=Math.max(recordFor(n).best||0,score)
 logActivity(courseNames[n>>2]+' · '+levels[n%4]+' · Sight-reading '+score+'%')
 storeTerm(n,{best})
 $('#best').textContent='Best score · '+best+'% · Pass at 80%'
 $('#answerBox').textContent=score+'% · '+(misses.length?'Corrections by note number · '+misses.join(', '):'All correct')
}
function pitchPanel(c){
 const start=[60,62,40,60,71,60,60,55,43,60,63,79][c]
 return `<h2>Pitch studio</h2><p>Play or sing one sustained note. The microphone is analyzed on this device only. No audio is saved or uploaded. Stops after one minute.</p>
 <label>Sounding pitch <select id=goal>${seq(49).map(j=>`<option value="${36+j}" ${36+j===start?'selected':''}>${nameOf(36+j)}</option>`).join('')}</select></label>
 <button onclick="stop();voice=instrumentTone(${c},+$('#goal').value,1)">Hear target</button> <button onclick="listenPitch()">Start mic</button> <button onclick="stopLab()">Stop</button><div id=pitchOut class=readout>Ready</div>`
}
function stopLab(){
 labEpoch++;clearInterval(labTimer)
 if(ctx)sessionMode('playback')
 micStream?.getTracks().forEach(t=>t.stop());micStream=null
 if($('#liveTuner'))$('#liveTuner').textContent='Mic off'
 if($('#pitchOut'))$('#pitchOut').textContent='Mic off'
 if($('#tapper'))$('#tapper').disabled=true
}
function detectPitch(a,sr){
 let energy=0
 for(const x of a)energy+=x*x
 if(energy/a.length<.000025)return 0
 const len=a.length>>1
 let prev=0,top=0,k=0
 const scores=[]
 for(let lag=Math.floor(sr/2300);lag<=Math.min(len-1,Math.ceil(sr/58));lag++){
  let dot=0,sum=0
  for(let i=0;i<len;i++){const x=a[i],y=a[i+lag];dot+=x*y;sum+=x*x+y*y}
  const s=2*dot/sum;scores[lag]=s
  if(prev>top&&prev>scores[lag-2]&&prev>=s){top=prev;k=lag-1;if(top>.93)break}
  prev=s
 }
 if(top<.8||!scores[k-1]||!scores[k+1])return 0
 return sr/(k+.5*(scores[k-1]-scores[k+1])/(scores[k-1]+scores[k+1]-2*top))
}
async function listenPitch(auto=false){
 stopLab();endDrone();audio();sessionMode('play-and-record')
 const epoch=labEpoch,out=$(auto?'#liveTuner':'#pitchOut')
 out.textContent='Allow microphone access…'
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
  if(epoch!==labEpoch){stream.getTracks().forEach(t=>t.stop());return}
  micStream=stream
  const node=ctx.createAnalyser();node.fftSize=4096
  const src=ctx.createMediaStreamSource(stream);src.connect(node)
  const history=[]
  const buf=new Float32Array(node.fftSize),until=Date.now()+60000
  labTimer=setInterval(()=>{
   if(Date.now()>=until||!src.mediaStream.active)return stopLab()
   node.getFloatTimeDomainData(buf)
   const hz=detectPitch(buf,ctx.sampleRate)
   if(!hz){history.length=0;out.textContent='Listening · sustain one note';return}
   if(auto){
    const {m,cents}=proStudio.reading(hz)
    if(history.length&&history[0].m!==m)history.length=0
    history.push({m,cents})
    if(history.length>16)history.shift()
    const stable=history.length>=8?' · '+Math.round(100*history.filter(r=>Math.abs(r.cents)<=10).length/history.length)+'% within 10 cents':''
    out.previousElementSibling.value=cents
    out.textContent=nameOf(m)+' · '+hz.toFixed(1)+' Hz · '+(cents>0?'+':'')+cents+' cents · '+(Math.abs(cents)<=5?'In tune':cents>0?'Lower':'Raise')+stable
    return
   }
   const m=69+12*Math.log2(hz/440),d=Math.round((m-Number($('#goal').value))*100)
   out.textContent=nameOf(Math.round(m))+' · '+(Math.abs(d)<=10?'On target':Math.abs(d)+' cents '+(d>0?'sharp':'flat'))
  },125)
 }catch{stopLab();out.textContent='Mic unavailable. Check site permission or use Hear target.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLab()})
window.addEventListener('pagehide',stopLab)
function pulseTest(){
 stopLab();audio()
 let count=0,taps=[]
 const button=$('#tapper'),msg=$('#pulse')
 const click=()=>{
  tone(80,.09);msg.textContent='Count · '+(++count)
  if(count===4){
   clearInterval(labTimer);button.disabled=false;msg.textContent='Start on the next beat · 75 BPM'
  }
 }
 click();labTimer=setInterval(click,800)
 button.onclick=()=>{
  taps.push(performance.now());msg.textContent=taps.length+' / 8'
  if(taps.length===8){
   button.disabled=true
   const err=taps.slice(1).reduce((s,t,i)=>s+Math.abs(t-taps[i]-800),0)/7
   msg.textContent='Average beat interval error · '+Math.round(err)+' ms · '+(err<60?'Steady pulse':'Count the eighth notes and try again.')
  }
 }
}

function staffClef(clef){
 // Staff lines are at 32, 44, 56, 68 and 80. Reference lines F3 and C4.
 if(clef==='bass')return '<path fill="currentColor" d="M10 44C10 26 39 24 39 45Q39 66 9 77Q33 61 32 44C32 29 14 29 12 43Z"/><circle cx="15" cy="44" r="5"/><circle cx="44" cy="38" r="2.5"/><circle cx="44" cy="50" r="2.5"/>'
 return '<path stroke="currentColor" stroke-width="5" d="M10 32V80"/><path stroke="currentColor" stroke-width="2" d="M16 32V80"/><path fill="none" stroke="currentColor" stroke-width="3" d="M23 39C23 28 38 30 36 43Q35 52 26 49L20 56L26 63Q35 60 36 69C38 82 23 84 23 73"/>'
}
