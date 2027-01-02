// Relative semitones for short technique exercises, independent of repertoire.
const vocalDrills=[
 ['Breath and release','Breathe in gently, then let the air out on a soft “sss”. Shorten either phase whenever you need to.',[]],
 ['One-note hum','Hear the pitch, hum softly and keep the jaw free.',[0]],
 ['Vowel match','Keep one pitch through “ee”, “eh” and “ah”. Pause between vowels in guided mode.',[0,0,0]],
 ['Legato arch','Connect five notes on “oo”. Listen for a smooth turn at the top.',[0,2,4,2,0]],
 ['Thirds','Sing the lower note first, then hear the upper note before moving.',[0,4,0,3,0]],
 ['Chord tones','Sing the root, third and fifth separately. Return to the root.',[0,4,7,4,0]],
 ['Gentle onset','Start with “mm” and open into “ah” without changing pitch.',[0,0]],
 ['Diction and pulse','Speak “ma, me, mi, mo” on the pulse, then sing each syllable.',[0,2,2,0]],
 ['Neighbor turn','Sing “noo” on a step up and back. Listen for a centered return.',[0,2,0]],
 ['Soft release','Sustain an easy vowel and let the last note taper without pushing.',[4,2,0]],
 ['Five-tone scale','Sing do, re, mi, fa, sol and return by step.',[0,2,4,5,7,5,4,2,0]],
 ['Minor third','Echo the interval on a hum. Repeat on “ah”.',[0,3,0]],
 ['Fourth and fifth','Return to the starting pitch between the fourth and fifth.',[0,5,0,7,0]],
 ['Semitone and tone','Compare a half-step and a whole step above the same pitch.',[0,1,0,2,0]],
 ['Descending release','Use a light “ng” and descend by step. Lower the key for comfort.',[7,5,4,2,0]],
 ['Sustained center','Listen first, then hold a comfortable pitch for two seconds.',[0]],
 ['Agility cells','Sing each three-note cell slowly before joining the groups.',[0,2,4,2,4,5,4,5,7]],
 ['Connected leap','Hear the fifth before moving. Keep both vowels equally clear.',[0,7,5,4,2,0]],
 ['Dynamic control','Repeat at three comfortable volumes. Keep the pitch stable.',[0,0,0]],
 ['Melisma','Use one vowel through the entire pattern. Keep the beat even.',[0,2,4,5,4,2,0]],
 ['Cadence','Hear the pull of the leading note back to the starting pitch.',[0,-1,0]],
 ['Register connection','Try a light octave only if both notes are comfortable. Otherwise select Neighbor turn.',[0,12,0]],
 ['Minor scale','Use a comfortable starting pitch. Listen for the minor third and sixth.',[0,2,3,5,7,8,10,12]],
 ['Major scale','Sing up one octave, pausing if needed. Choose a smaller exercise if the top feels difficult.',[0,2,4,5,7,9,11,12]],
 ['Soprano · floating fifth','Connect “oo” to “ah” on the upper pitch. Keep the descent even.',[0,4,7,7,5,4,2,0]],
 ['Alto · vowel balance','Sing “oh” down the first three notes. Repeat on “ee” at the same volume.',[7,5,4,2,0,2,0]],
 ['Tenor · register bridge','Use a quiet lip trill, then sing on “oo”. Keep the top note easy.',[0,2,4,5,7,5,4,2,0]],
 ['Bass · resonant descent','Hum the first pitch. Open to “oh” as you descend, then sustain the root.',[7,4,2,0,0]]
]
const vocalLinks=[0,1,2,3,4,5,6,0,7,8,9,3,10,11,12,13,2,7,0,14,15,1,4,3,16,17,2,7,18,10,19,7,6,12,9,22,10,6,7,18,5,20,9,18,1,20,23,3]
function vocalReading(hz,target){
 if(!Number.isFinite(hz)||hz<=0)return null
 const midi=69+12*Math.log2(hz/440)
 return {nearest:Math.round(midi),cents:Math.round(100*(midi-target)),offset:Math.round(100*(midi-Math.round(midi)))}
}
window.vocalStudio=function(lesson=-1){
 if(!available(3)||document.getElementById('vocalStudio'))return
 stop();endDrone();endTheory();resetEar();stopLab()
 const el=(tag,t='',cls='')=>{const n=document.createElement(tag);n.textContent=t;n.className=cls;return n}
 const btn=(t,fn)=>{const n=el('button',t);n.type='button';n.onclick=fn;return n}
 const select=(label,choices)=>{const s=el('select');s.setAttribute('aria-label',label);choices.forEach(([n,v])=>s.add(new Option(n,v)));return s}
 const box=el('dialog'),row=()=>el('div','','vRow'),header=row(),tabs=row(),settings=row(),actions=row(),stage=el('div','','vStage')
 box.id='vocalStudio';box.dataset.page=location.hash;box.setAttribute('aria-label','Vocal coaching studio')
 const drill=select('Exercise',vocalDrills.map(([t],i)=>[t,i]))
 drill.selectedIndex=vocalLinks[lesson]??3
 const roots=select('Starting pitch',Array.from({length:41},(_,i)=>[nameOf(40+i),40+i]))
 roots.value='60'
 const tempos=Array.from({length:161},(_,i)=>40+i)
 const speed=select('Playback tempo',tempos.map(b=>[b+' bpm',b]))
 const baseBpm=typeof state==='object'&&Number.isFinite(state?.bpm)?state.bpm:60
 speed.value=String(Math.max(40,Math.min(200,Math.round(baseBpm))))
 const coach=el('p'),track=el('div','','vNotes'),large=el('strong'),detail=el('div'),meter=el('div','','vMeter'),needle=el('i'),result=el('p','','vResult')
 const help=el('small','Microphone analysis stays on this device. No recordings are saved. Choose an easy range and stop if uncomfortable.')
 const rangeTab=btn('Range check',()=>{range=true;render()}),singTab=btn('Warm-ups',()=>{range=false;if(!drill.selectedIndex)drill.selectedIndex=3;render()})
 const breatheTab=btn('Breathing',()=>{range=false;drill.selectedIndex=0;render()})
 const minus=btn('−',()=>transpose(-1)),plus=btn('+',()=>transpose(1))
 minus.setAttribute('aria-label','Lower by one semitone');plus.setAttribute('aria-label','Raise by one semitone')
 let range=false,run=0,timer,limit,osc,source,step=0,low=null,high=null,session=false
 let pattern=[],targets=[]
 function clear(){
  run++;clearInterval(timer);clearTimeout(limit)
  if(osc){try{osc.stop()}catch{}osc=null}
  source?.disconnect();source=null
  if(session)stopLab()
  session=false;meter.hidden=true
  stage.classList.remove('inhale','breathing')
  targets.forEach(n=>n.classList.remove('current'))
 }
 const halt=btn('Stop',()=>render())
 function busy(){actions.replaceChildren(halt);result.textContent=''}
 function mark(i){
  targets.forEach((n,k)=>n.classList.toggle('current',i===k))
  track.querySelector('.current')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function transpose(change){
  if(!roots.options[roots.selectedIndex+change]||roots.options[roots.selectedIndex+change].disabled)return
  roots.selectedIndex+=change;render()
 }
 function showRange(){
  result.textContent='Low '+(low===null?'—':nameOf(low))+'  ·  High '+(high===null?'—':nameOf(high))+(low!==null&&high!==null?'  ·  '+(high-low)+' semitones':'')
 }
 function finish(message){
  render();large.textContent=message;detail.textContent=''
 }
 function breathing(){
  clear();busy();stage.classList.add('breathing')
  const start=performance.now()
  function tick(){
   const elapsed=Math.floor((performance.now()-start)/1000)
   if(elapsed>=21){finish('Three cycles complete');return}
   const t=elapsed%7
   stage.classList.toggle('inhale',t<3)
   large.textContent=(t<3?'Inhale · ':'Release · ')+(t<3?3-t:7-t)
   detail.textContent='Cycle '+(Math.floor(elapsed/7)+1)+' of 3 · No breath hold'
  }
  tick();timer=setInterval(tick,150)
 }
 function listen(loop=false){
  clear();busy();audio();step=0
  const ms=60000/+speed.value
  function tick(){
   if(step===pattern.length){
    if(loop)step=0
    else{finish('Your turn');return}
   }
   mark(step);large.textContent=nameOf(pattern[step]);detail.textContent=(loop?'Loop · ':'Listen · ')+(step+1)+' / '+pattern.length
   osc=instrumentTone(3,pattern[step++],ms*.0009)
  }
  timer=setInterval(tick,ms);tick()
 }
 async function microphone(side){
  box.dispatchEvent(new Event('endtune'))
  clear();busy();session=true
  const ticket=run
  large.textContent='Allow microphone';detail.textContent='Waiting for permission…'
  try{
   audio();sessionMode('play-and-record')
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
   if(ticket!==run||!box.open){stream.getTracks().forEach(t=>t.stop());return}
   micStream=stream
   if(ctx.state!=='running')await ctx.resume()
   if(ticket!==run)return
   const analyser=ctx.createAnalyser();analyser.fftSize=4096
   const buf=new Float32Array(analyser.fftSize)
   source=ctx.createMediaStreamSource(stream);source.connect(analyser)
   let streak=0,candidate=null,total=0,hits=0,repeated=false
   step=0;meter.hidden=false
   const required=range?8:drill.selectedIndex===15?20:5
   if(!range)mark(0)
   const resting=()=>{large.textContent=range?'Sing a comfortable '+side+' note':'Sing '+nameOf(pattern[step]);detail.textContent=repeated?'Pause briefly before repeating':'Sustain one clear note'}
   resting()
   limit=setTimeout(()=>finish('Mic stopped · 60 seconds'),60000)
   timer=setInterval(()=>{
    if(ticket!==run)return
    if(!stream.active){finish('Microphone disconnected');return}
    analyser.getFloatTimeDomainData(buf)
    const read=vocalReading(detectPitch(buf,ctx.sampleRate),pattern[step]||60)
    if(!read){streak=0;repeated=false;needle.hidden=true;resting();return}
    if(repeated)return
    const delta=range?read.offset:read.cents
    const accurate=Math.abs(delta)<=25
    needle.hidden=false;needle.style.left=Math.min(99,Math.max(1,50+delta/2))+'%'
    large.textContent=nameOf(read.nearest)+(range?'':' → '+nameOf(pattern[step]))
    const direction=delta<0?'flat':'sharp'
    detail.textContent=(accurate?'On pitch · ':'')+Math.abs(delta)+' cents '+(delta?direction:'')
    if(range){
     streak=accurate?(candidate===read.nearest?streak+1:1):0
     candidate=read.nearest
     if(streak>=required){
      if(side==='low'&&high!==null&&candidate>high||side==='high'&&low!==null&&candidate<low){finish('Check low and high order');return}
      if(side==='low')low=candidate;else high=candidate
      finish(nameOf(candidate)+' captured');showRange()
     }
     return
    }
    total++;if(accurate)hits++
    streak=accurate?streak+1:0
    result.textContent='Note '+(step+1)+' / '+pattern.length+' · Hold '+streak+' / '+required
    if(streak>=required){
     streak=0;step++
     if(step===pattern.length){
      finish('Exercise complete')
      result.textContent=Math.round(100*hits/total)+'% of detected pitch readings within ±25 cents'
      return
     }
     repeated=pattern[step]===pattern[step-1];mark(step);resting()
    }
   },100)
  }catch{if(ticket===run)finish('Mic unavailable · Check permissions')}
 }
 const parts=[
  ['Choose voice part',60,3,''],
  ['Soprano',65,24,'Float the upper note and return with the same light tone.'],
  ['Alto',57,25,'Keep the vowel steady as you descend.'],
  ['Tenor',53,26,'Let the tone lighten as the line rises.'],
  ['Bass',45,27,'Keep a clear onset and avoid pressing down on low notes.']
 ]
 const part=select('Voice part',parts.map(([name],i)=>[name,i]))
 part.onchange=()=>{
  const [,root,exercise]=parts[part.selectedIndex]
  range=false;drill.selectedIndex=exercise;roots.value=String(root);render()
 }
 function render(){
  clear()
  const [,prompt,offsets]=vocalDrills[drill.selectedIndex],breath=!range&&!offsets.length
  for(const [tab,on] of [[singTab,!breath&&!range],[breatheTab,breath],[rangeTab,range]])tab.setAttribute('aria-pressed',String(on))
  result.textContent='';track.replaceChildren();actions.replaceChildren()
  settings.hidden=range||breath;drill.hidden=range||breath;track.hidden=range||breath
  if(range){
   coach.textContent='Capture an easy low note, then an easy high note. Hold each steady for about a second. This measures two notes, not your voice type.'
   large.textContent='Comfortable range';detail.textContent='Results last until you close the studio.'
   actions.append(btn('Capture low',()=>microphone('low')),btn('Capture high',()=>microphone('high')),btn('Clear',()=>{low=high=null;showRange()}))
   showRange();return
  }
  coach.textContent=(parts[part.selectedIndex][3]+' '+prompt).trim()
  if(breath){
   large.textContent='Easy breathing';detail.textContent='3 seconds in · 4 seconds out'
   actions.append(btn('Start breathing',breathing));return
  }
  const top=84-Math.max(...offsets)
  for(const n of roots.options)n.disabled=+n.value>top
  if(+roots.value>top)roots.value=String(top)
  minus.disabled=roots.selectedIndex===0;plus.disabled=+roots.value>=top
  pattern=offsets.map(x=>+roots.value+x)
  targets=pattern.map((n,i)=>btn(nameOf(n),()=>{render();mark(i);osc=instrumentTone(3,n,1);large.textContent=nameOf(n)}))
  track.append(...targets)
  large.textContent='Start on '+nameOf(pattern[0]);detail.textContent='Listen first, then match each note at your own pace.'
  actions.append(btn('Listen',()=>listen(false)),btn('Loop',()=>listen(true)),btn('Sing with mic',()=>microphone(null)))
 }
 drill.onchange=roots.onchange=render
 speed.onchange=()=>{state.bpm=+speed.value;save();render()}
 header.append(el('strong','Vocal studio'),btn('Close',()=>box.close()))
 tabs.append(singTab,breatheTab,rangeTab)
 settings.append(minus,roots,plus,speed)
 meter.append(needle);stage.append(large,meter,detail)
 box.addEventListener('beforetune',render)
 box.append(header)
 if(lesson>=0)box.append(el('small',courses[3][lesson][0]))
 box.append(tabs,part,drill,settings,coach,track,stage,actions,result,help)
 proStudio.mount(box,3);document.body.append(box);box.showModal();render()
 const hide=()=>{if(document.hidden)render()}
 window.addEventListener('pagehide',render)
 document.addEventListener('visibilitychange',hide)
 box.onclose=()=>{clear();window.removeEventListener('pagehide',render);document.removeEventListener('visibilitychange',hide);box.remove()}
}
