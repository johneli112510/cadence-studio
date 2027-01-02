const mainStudio=(()=>{
 const names='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')
 const note=m=>names[m%12]+(Math.floor(m/12)-1)
 const shapes=[
 '0003 1114 2220 3331 4442 2010 3121 0232 5343 2100 3211 4322',
 '0333 1444 2210 3321 0432 1013 2120 0231 1342 2000 3111 4222',
 '0001 1112 2223 3334 1202 2313 3424 0212 1323 0100 1211 2322'
 ].map(row=>row.split(' '))
 const fingers=[
 '0003 1114 1230 2341 2341 2010 3121 0231 4131 2100 3211 3211',
 '0134 1234 2310 3421 0321 1013 2130 0231 2341 2000 3111 4111',
 '0001 1112 1112 1112 1203 2314 2314 0213 1324 0100 1324 1324'
 ].map(row=>row.split(' '))
 // Paired holes are marked with +, a vented thumb with ~.
 const recorder='T1234567 T123456+7 T123456 T12345+6 T12345 T123467 T12356 T123 T1345+6 T12 T134 T1 T2 12 2 23456 ~12345 ~12346 ~1235 ~123 ~124 ~12 ~1256+7 ~1245 ~145'.split(' ')
 function saxKeys(m){
  if(m>=86)return ['', ['Palm D','Palm E♭','Side E','Palm F'].slice(0,m-85).join(' + ')]
  if(m<62)return ['123456',['Low B♭','Low B','Low C','Low C♯'][m-58]]
  const i=(m-62)%12
  return [['123456','123456','12345','1234','1235','123','123','12','1','1','2',''][i],({1:'E♭',6:'G♯',8:'Bis'})[i]]
 }
 function diagram(c,m){
  const sax=c===10,[held,extra]=sax?saxKeys(m):[recorder[m-60]]
  function hand(label,keys){
   return `<div><b>${label}</b><div class="holes">${[...keys].map(k=>{
    const part=held.includes('+'+k)||k==='T'&&held.includes('~')
    const state=part?'partial':held.includes(k)?'closed':'open'
    return `<span class="${state}" aria-label="${k} ${state}">${k}</span>`
   }).join('')}</div></div>`
  }
  return `<div class="hands">${hand('Left',sax?'123':'T123')}${hand('Right',sax?'456':'4567')}</div>
   <p>${sax?'Octave key '+(m>=74?'on':'off')+' · '+(extra||'No extra keys'):'T = thumb'+(held.includes('~')?' · Crack the thumb hole slightly':held.includes('+')?' · Cover one opening of hole '+held.at(-1):'')}</p>
   <div class="muted">Filled = ${sax?'press':'cover'} · Hollow = open</div>`
 }
 const button=(c,id)=>`<button class="outline studioLink" onclick="go('studioLab/${c}${id===undefined?'':'/'+id}')">${courseNames[c]} Studio →</button>`
 const select=(id,label,list)=>`<label>${label} <select id="${id}">${list.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>`
 let pulseTimer=null,pulseBound=false,pulseContext=null
 const clicks=new Set()
 function stopPulse(){
  clearTimeout(pulseTimer);pulseTimer=null
  if(pulseContext)pulseContext.removeEventListener('statechange',checkPulse)
  pulseContext=null
  for(const src of clicks){src.disconnect();src.stop()}
  clicks.clear()
  const b=$('#pulseToggle')
  if(b){b.textContent='Metronome';b.setAttribute('aria-pressed','false')}
 }
 function tempoBar(){
  return `<div class="labRow" role="group" aria-label="Studio metronome"><button class="outline" id="bpmDown" aria-label="Decrease tempo by 5 BPM">−5</button><strong id="labBpm">${state.bpm} BPM</strong><button class="outline" id="bpmUp" aria-label="Increase tempo by 5 BPM">+5</button><button class="outline" id="pulseToggle" aria-pressed="false">Metronome</button></div>`
 }
 function checkPulse(){
  if(pulseContext&&pulseContext.state!=='running')stopPulse()
 }
 function startPulse(){
  audio()
  const clock=pulseContext=ctx
  clock.addEventListener('statechange',checkPulse)
  let beat=0,next=clock.currentTime+.03
  const period=60/state.bpm
  function schedule(){
   if(clock!==pulseContext)return
   const now=clock.currentTime
   // Skip missed beats after a stall. Never play a burst of catch-up clicks.
   if(next<now){
    const skip=Math.ceil((now-next)/period)
    next+=skip*period;beat+=skip
   }
   while(next<now+.12){
    const src=clock.createOscillator(),env=clock.createGain()
    src.frequency.value=440*2**(((beat++%4?84:91)-69)/12)
    env.gain.setValueAtTime(0,next)
    env.gain.linearRampToValueAtTime(.17,next+.009)
    env.gain.exponentialRampToValueAtTime(.0001,next+.09)
    src.connect(env);env.connect(bus)
    clicks.add(src)
    src.onended=()=>{clicks.delete(src);env.disconnect()}
    src.start(next);src.stop(next+.09)
    next+=period
   }
   pulseTimer=setTimeout(schedule,25)
  }
  schedule()
  const b=$('#pulseToggle')
  if(b){b.textContent='Stop click';b.setAttribute('aria-pressed','true')}
 }
 function bindTempo(){
  if(!pulseBound&&typeof window!=='undefined'){
   pulseBound=true
   window.addEventListener('hashchange',stopPulse)
   window.addEventListener('pagehide',stopPulse)
   document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPulse();stop()}})
  }
  const toggle=$('#pulseToggle'),down=$('#bpmDown'),up=$('#bpmUp'),label=$('#labBpm')
  if(!toggle)return
  function setBpm(delta){
   state.bpm=Math.min(200,Math.max(40,state.bpm+delta))
   label.textContent=state.bpm+' BPM'
   save()
   if(pulseTimer){stopPulse();startPulse()}
  }
  down.onclick=()=>setBpm(-5)
  up.onclick=()=>setBpm(5)
  toggle.onclick=()=>pulseTimer?stopPulse():startPulse()
 }
 function sound(c,pitches){
  stop()
  chordVoices=pitches.map(m=>instrumentTone(c,m,1.45))
 }
 function winds(c){
  const sax=c===10,low=sax?58:60
  let current=sax?71:67
  $('#labBody').innerHTML=`<div class="panel">
   <div class="labRow"><h2 id="labNote"></h2><button class="primary" id="repeatPitch">Hear note</button></div>
   ${tempoBar()}
   <div id="labHands" aria-live="polite"></div></div>
   <h3>Written notes · ${sax?'E♭ alto':'Baroque soprano'}</h3>
   <div class="labNotes">${Array.from({length:sax?32:recorder.length},(_,i)=>`<button class="outline" data-midi="${low+i}">${note(low+i)}</button>`).join('')}</div>
   <p>${sax?'1–3 are left index through ring. 4–6 are right index through ring. Try switching between C♯5 and D5 slowly, adding the octave key as the fingers land.':'1–3 are left index through ring. 4–7 are right index through little finger. Alternate E4 and F4. Lift 5 as 6 and 7 land together.'}</p>`
  function show(){
   $('#labNote').textContent=note(current)+' → '+note(concertPitch(c,current))+' sounding'
   $('#labHands').innerHTML=diagram(c,current)
   for(const b of main.querySelectorAll('[data-midi]'))b.setAttribute('aria-pressed',+b.dataset.midi===current)
  }
  $('#repeatPitch').onclick=()=>sound(c,[concertPitch(c,current)])
  for(const b of main.querySelectorAll('[data-midi]'))b.onclick=()=>{current=+b.dataset.midi;show();$('#repeatPitch').click()}
  bindTempo()
  show()
 }
 function board(c){
  const uke=c===9,viola=c===7
  const tuning=uke?ukeOpen:viola?[69,62,55,48]:[57,50,43,36]
  const positions=viola?['First','Third']:['First','Fourth']
  $('#labBody').innerHTML=`<div class="panel">
   <div class="labRow">${uke?select('rootNote','Root',names)+select('quality','Chord',['Major','Minor','Dominant 7']):select('position','Position',positions)}
    <button class="primary" id="repeatPitch">${uke?'Hear chord':'Hear note'}</button></div>
   ${tempoBar()}
   <p id="labNote" aria-live="polite"></p>
   <div id="labBoard"></div>
   <p id="labHint"></p>
   ${uke?select('windowFret','Frets',['Open – 4','1 – 5','5 – 9','8 – 12']):''}</div>
   <p>${uke?'High G tuning · Rows run from string 4 to 1. Gold tiles show the chord. 0 is open, 1–4 run from index to little finger. A repeated finger can press several strings as a barre. Play each string separately, then strum. Move closer to the fret if a note buzzes.':'Swipe across the board for more notes on small screens. Numbers show left-hand fingers. Open means no finger. Tap a note, sing it, then match it with a slow bow. Compare your fourth finger with the next open string when they share a pitch.'}</p>`
  let last=[tuning[0]]
  function draw(changeChord){
   const pos=uke?0:+$('#position').value
   const shape=uke?[...shapes[$('#quality').value][$('#rootNote').value]].map(Number):[]
   if(uke&&changeChord)$('#windowFret').value=shape.includes(5)?1:0
   const start=uke?[0,1,5,8][$('#windowFret').value]:0
   const offsets=uke?[0,1,2,3,4].map(n=>start+n):viola?(pos?[0,5,6,7,8,9,10,11,12]:[0,1,2,3,4,5,6,7]):pos?[0,7,8,9,10]:[0,2,3,4,5]
   const labels=uke?offsets.map(n=>n||'Open'):viola?(pos?['Open','1','Lo 2','2','Lo 3','3','Lo 4','4','Hi 4']:['Open','Lo 1','1','Lo 2','2','3','Hi 3','4']):['Open','1','2','3','4']
   const grid=$('#labBoard')
   grid.scrollLeft=0
   grid.style.setProperty('--cols',offsets.length)
   grid.innerHTML='<b>Str.</b>'+labels.map(x=>'<b>'+x+'</b>').join('')+tuning.map((m,i)=>`<b>${note(m)}</b>`+offsets.map((n,j)=>`<button class="outline ${shape[i]===n?'target':''}" data-tone="${m+n}" aria-label="${note(m)} string, ${uke?'fret ':'finger '}${labels[j]}, ${note(m+n)}">${note(m+n)}</button>`).join('')).join('')
   if(uke){
    last=tuning.map((m,i)=>m+shape[i])
    const hand=fingers[$('#quality').value][$('#rootNote').value]
    $('#labHint').innerHTML='<b>G · C · E · A</b> &nbsp; Frets '+shape.join(' – ')+'<br>Suggested fingers '+[...hand].join(' – ')+(start>1?' <button class="outline" id="restoreShape">Show chord</button>':'')
    if(start>1)$('#restoreShape').onclick=()=>draw(true)
   }else{
    last=[tuning[0]+offsets[1]]
    $('#labHint').textContent=viola?'Lo = low · Hi = high. Adjust the finger within the position.':'Place fingers 1–4 a semitone apart. Keep the thumb relaxed.'
   }
   $('#labNote').textContent=uke?'Chord · '+last.map(note).join(' · '):'Reference · '+note(last[0])
   grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    grid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))
    $('#labNote').textContent=b.getAttribute('aria-label')
    if(!uke)last=[+b.dataset.tone]
    sound(c,[+b.dataset.tone])
   })
  }
  $('#repeatPitch').onclick=()=>sound(c,last)
  for(const el of main.querySelectorAll('#labBody select'))el.onchange=()=>{draw(el.id!=='windowFret');if(el.id!=='windowFret')sound(c,last)}
  bindTempo()
  draw(true)
 }
 function open(c){
  stopPulse()
  const id=Number(location.hash.split('/')[2])
  const lesson=Number.isInteger(id)&&id>=0&&id<lessonCount&&lessonCourse(id)===c
  main.innerHTML=`<div class="lesson lab"><button class="back" onclick="go('${lesson?'lesson/'+id:'course/'+c}')">← Back to ${lesson?'lesson':'course'}</button><h1>${courseNames[c]} Studio</h1><div id="labBody"></div></div>`
  if(c===6){
   $('#labBody').innerHTML=podium.trainer()+'<h3>Lead four bars</h3><p>Give a silent breath on the last beat before you begin. Cue the entrance with your eyes, keep the pulse steady for four bars and close your left hand on the next downbeat. Repeat with the click off.</p>'
   podium.mount(lesson?courses[6][id-288][2]:'4')
  }else if(c>=10)winds(c)
  else board(c)
 }
 return {open,button,diagram}
})()
