const podium=(()=>{
 const two=[[150,150],[150,43]],four=[[150,150],[62,111],[238,111],[150,40]]
 const patterns={
  2:['2/4 · two',two],3:['3/4 · three',[[150,150],[240,105],[150,40]]],4:['4/4 · four',four],
  '5a':['5/4 · 3 + 2',[[150,150],[95,110],[43,73],[238,128],[150,38]],3],
  '5b':['5/4 · 2 + 3',[[150,150],[56,105],[230,138],[255,78],[150,38]],2],
  6:['6/8 · six',[[150,154],[98,115],[42,78],[215,138],[258,82],[150,36]],3],
  7:['7/8 · 2 + 2 + 3',[[150,150],[95,124],[45,98],[90,64],[237,126],[252,77],[150,36]],4],
  73:['7/8 · 3 + 2 + 2',[[150,150],[95,120],[44,82],[222,140],[255,92],[205,61],[150,30]],3],
  9:['9/8 · three',[[150,150],[240,105],[150,40]]],
  62:['6/8 · two',two],12:['12/8 · four',four]
 }
 let frame,voice
 function halt(){
  cancelAnimationFrame(frame);voice?.stop();voice=null
  const start=document.getElementById('beatStart')
  if(start)start.textContent='Start'
 }
 document.addEventListener('visibilitychange',halt)
 function trainer(){return `<div class=panel><div class=row><h2>Beat trainer</h2><select aria-label="Beat pattern" id=pattern>${Object.entries(patterns).map(([k,[name]])=>'<option value="'+k+'">'+name+'</option>').join('')}</select></div>
  <svg viewBox="0 0 300 190" style="display:block;width:100%;max-width:420px;margin:auto;background:#123f35;border-radius:16px" role="img" aria-label="Numbered beat path from the conductor’s perspective" id=trace></svg>
  <p id=beatText></p>
  <label>Rehearsal <select id=cuePlan><option>Section entrances</option><option>Shape a crescendo</option><option>Fermata and release</option></select></label>
  <p id=cueText class=practiceTips></p>
  <label>Tempo · <output id=beatSpeed>72</output> BPM <input type=range min=40 max=192 value=72 id=beatTempo></label>
  <div><button class=primary id=beatStart>Start</button> <label><input type=checkbox id=beatSound checked> Click</label></div>
  <p class=muted>Right hand, from your viewpoint. Follow the numbers in order. The gold marker reaches each point on the beat. BPM counts the numbered gestures.</p></div>`}
 function lesson(id){
  const [title,pages,meter,task,check]=courses[6][id-288]
  main.innerHTML=`<div class=lesson><button class=back onclick="go('course/6')">← Conducting</button><br>
  <small>Semester ${1+Math.floor((id-288)/12)} · Lesson ${id-287} of 48</small><h1>${title}</h1>
  <p>${task}</p>${mainStudio.button(6,id)}
  ${[9,10].filter(bookAllowed).map(slot=>`<button class=ref data-read="${slot}" id="${slot===9?'guideLink':'techniqueLink'}"><div>${titles[slot]}<br><small>Open PDF · ${slot===9?pages:techniquePages[id-288]}</small></div>›</button>`).join('')}
  <p class=muted id=guideMessage role=status></p>${trainer()}
  <div class=panel><h2>Check your work</h2><p>${check}</p><label>Rehearsal notes<textarea maxlength=2000 id=podNotes style="width:100%"></textarea></label>
  <button class=primary onclick="complete(${id})">${state.done[id]?'✓ Completed · Reopen':'Mark complete'}</button>
  ${id>288?`<button onclick="go('lesson/${id-1}')">Previous</button>`:''}
  ${id<335?`<button onclick="go('lesson/${id+1}')">Next lesson →</button>`:`<button onclick="go('progress')">View progress</button>`}</div></div>`
  const notes=$('#podNotes')
  for(const link of main.querySelectorAll('[data-read]'))link.onclick=async()=>{
   halt()
   const slot=link.dataset.read,key=study[id][0].find(k=>k.startsWith(slot+'-'))
   if(!key)return
   $('#guideMessage').textContent=''
   return readPage(key,()=>{if(link.isConnected)$('#guideMessage').textContent=catalogError?'Could not load books. Please try again.':owner?'In Books, upload '+titles[slot]+'.':'This book is not available yet. You can still practice below.'})
  }
  notes.value=state.notes[id]||''
  notes.oninput=()=>{state.notes[id]=notes.value;save()}
  mount(meter)
 }
 function mount(meter='4'){
  const pattern=$('#pattern'),tempo=$('#beatTempo'),start=$('#beatStart'),trace=$('#trace'),text=$('#beatText'),sound=$('#beatSound')
  pattern.value=meter
  const cue=$('#cuePlan'),message=$('#cueText')
  const plans=[
   ['Prepare strings with eye contact','Bring in strings and look toward winds','Cue winds and prepare brass','Cue brass and signal a clean cutoff'],
   ['Small gestures for quiet strings','Open the left palm toward winds','Expand the arc as brass join','Hold tempo and narrow the release'],
   ['Show a steady pulse','Prepare the fermata on the final beat','Suspend the beat and sustain the sound','Close the hand, breathe and prepare the return']
  ]
  cue.onchange=reset
  let points,accent,marker
  function reset(){
   halt()
   message.textContent=plans[cue.selectedIndex][0]
   const config=patterns[pattern.value]
   points=config[1];accent=config[2]
   trace.innerHTML='<path stroke="#98b8ab" stroke-width="2" fill="none" d="M'+points.join(' L')+' Z"/>'+points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="14" fill="#123f35" stroke="${!i||i===accent?'#ffcf82':'#fff'}"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="white">${i+1}</text>`).join('')+'<circle r="17" fill="none" stroke="#ffcf82" stroke-width="5"/>'
   marker=trace.lastElementChild
   move(...points[0]);text.textContent=config[0]+' · Ready'
  }
  function move(x,y){
   if(cue.selectedIndex===1){
    const scale=[.4,.65,1,.6][Number(marker.dataset.bar)||0]
    x=150+(x-150)*scale;y=95+(y-95)*scale
   }
   marker.setAttribute('cx',x);marker.setAttribute('cy',y)}
  function play(){
   const origin=performance.now()
   let last=-1
   start.textContent='Stop'
   function tick(){
    const t=(performance.now()-origin)*tempo.value/60000,n=Math.floor(t),i=n%points.length,f=t-n
    if(last!==n){
     const bar=Math.floor(n/points.length)%4
     marker.dataset.bar=bar
     message.textContent=plans[cue.selectedIndex][bar]
     last=n;text.textContent='Bar '+(1+Math.floor(n/points.length))+' · Beat '+(i+1)+' of '+points.length
     if(sound.checked&&!(cue.selectedIndex===2&&bar===2))voice=tone(!i?84:i===accent?79:72,.09)
    }
    const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
    if(cue.selectedIndex===2&&Math.floor(n/points.length)%4===2)move(150,40)
    else move(x+(u-x)*f+(points.length===2?24*Math.sin(Math.PI*f)*(i?-1:1):0),y+(v-y)*f-18*Math.sin(Math.PI*f))
    frame=requestAnimationFrame(tick)
   }
   tick()
  }
  pattern.onchange=reset
  tempo.oninput=()=>{$('#beatSpeed').textContent=tempo.value;reset()}
  start.onclick=()=>start.textContent==='Start'?play():reset()
  reset()
 }
 return {lesson,halt,trainer,mount}
})()
