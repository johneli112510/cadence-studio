// Small local GeneralUser GS banks. Decode on demand, without blocking the first note.
const proStudio=(()=>{
 // First-second fundamental offsets in cents, measured on decoded bank notes.
 const tuning={"2": {"40": -8, "50": 2, "60": 4, "70": 5}, "8": {"36": -8, "43": -7, "50": 3, "57": 0, "64": 9}, "4": {"60": 1, "69": 5, "78": 0, "87": 4, "96": -2}, "0": {"33": -8, "45": -1, "57": 3, "69": 3, "81": 5, "93": 16}, "10": {"49": 1, "57": -1, "65": -1, "73": -1, "80": -1}, "9": {"60": 4, "67": 3, "74": 5, "81": 4}, "7": {"48": 5, "55": 3, "62": 5, "69": 8, "76": 18}, "11": {"72": 9, "80": 6, "88": 6, "96": 5}, "3": {"45": 15, "55": 11, "65": 9, "75": -8}, "1": {"55": 0, "62": 6, "69": 3, "76": -8, "83": 44}}
 const banks=new Map(),pending=new Map()
 let enabled=true
 try{enabled=localStorage.getItem('cadence.samples')!=='off'}catch{}
 async function warm(c){
  if(!enabled||c===6)return
  if(!pending.has(c)){
   const request=fetch('/voice'+c+'.json?v=390').then(r=>r.json()).then(async data=>{
    const decoder=new OfflineAudioContext(1,1,24000)
    const samples=await Promise.all(Object.entries(data).map(async([m,b])=>{
     const bytes=Uint8Array.from(atob(b),x=>x.charCodeAt(0))
     return [+m,await decoder.decodeAudioData(bytes.buffer)]
    }))
    banks.set(c,samples)
   }).catch(()=>pending.delete(c))
   pending.set(c,request)
  }
  await pending.get(c)
 }
 function play(c,m,d=2,level=1,dest=bus,when=ctx.currentTime,finished=()=>{}){
  if(!enabled||!banks.has(c))return null
  const [root,buffer]=banks.get(c).reduce((a,b)=>Math.abs(b[0]-m)<Math.abs(a[0]-m)?b:a)
  if(c===5&&root!==m)return null
  const src=ctx.createBufferSource(),env=ctx.createGain()
  src.buffer=buffer
  const rate=2**((100*(m-root)-(tuning[c]?.[root]||0))/1200)
  src.playbackRate.value=rate
  const duration=Math.min(d,buffer.duration/rate)
  env.gain.setValueAtTime(.26*level,when)
  env.gain.setValueAtTime(.26*level,when+duration*.86)
  env.gain.linearRampToValueAtTime(0,when+duration)
  src.connect(env);env.connect(dest)
  let ended=false
  function mute(){
   if(ended)return
   ended=true
   const t=ctx.currentTime
   env.gain.cancelScheduledValues(t)
   env.gain.setTargetAtTime(0,t,.012)
   src.stop(t+.07)
  }
  const v={m,held:true,mute,stop:mute}
  src.onended=()=>{ended=true;env.disconnect();finished(v)}
  src.start(when);src.stop(when+duration)
  return v
 }
 function choices(label,options,fn){
  const s=document.createElement('select')
  s.setAttribute('aria-label',label)
  options.forEach((x,i)=>s.add(new Option(x,i)))
  s.onchange=fn
  return s
 }
 function action(text,fn){
  const b=document.createElement('button')
  b.textContent=text;b.type='button';b.onclick=fn;return b
 }
 function mount(box,c){
  const panel=document.createElement('details'),row=document.createElement('div')
  panel.className='proTools'
  panel.innerHTML='<summary>'+(c===0?'Sound, tuner & MIDI':c===5?'Kit sound':'Sound & tuner')+'</summary>'
  panel.append(row)
  box.append(panel)
  const label=document.createElement('small')
  async function refresh(){
   label.textContent='Loading samples…'
   await warm(c)
   label.textContent=!enabled?'Original sound':!banks.has(c)?'Original sound · samples unavailable':c===9?'Short nylon-string approximation':c===3?'Choir sample':'Sampled sound ready'
  }
  const engine=choices('Instrument sound',['Sampled','Original'],()=>{
   enabled=!engine.selectedIndex
   try{localStorage.setItem('cadence.samples',enabled?'on':'off')}catch{}
   refresh()
  })
  engine.selectedIndex=enabled?0:1
  row.append(engine,label);refresh()
  if(c!==5){
   const tuner=action('Tune',()=>{
    if($('#autoPitch')){closeTuner();return}
    box.dispatchEvent(new Event('beforetune'))
    stopLab()
    stopStudy()
    const area=document.createElement('section')
    area.id='autoPitch'
    area.innerHTML='<meter min="-50" max="50" value="0" aria-label="Cents from pitch"></meter><output id="liveTuner">Listening…</output><small>Concert pitch · A4 = 440 Hz · One note at a time</small>'
    panel.append(area)
    tuner.textContent='Stop tuner'
    listenPitch(true)
   })
   function closeTuner(){
    const area=panel.querySelector('#autoPitch')
    if(area){stopLab();area.remove();tuner.textContent='Tune'}
   }
   panel.ontoggle=()=>{if(!panel.open)closeTuner()}
   box.addEventListener('close',closeTuner)
   box.addEventListener('endtune',closeTuner)
   row.append(tuner)
  }
  return row
 }
 function midi(box,row,press,release,reset){
  let access,epoch=0
  const devices=new Map(),status=document.createElement('small')
  function detach(input){
   input.onmidimessage=null
   for(const id of devices.get(input)||[])release(id)
   devices.delete(input)
  }
  function scan(){
   for(const input of devices.keys())if(input.state==='disconnected'||!access.inputs.has(input.id))detach(input)
   for(const input of access.inputs.values()){
    if(devices.has(input)||input.state==='disconnected')continue
    const keys=new Set();devices.set(input,keys)
    input.onmidimessage=({data:[cmd,n,v]})=>{
     const kind=cmd&240,id=input.id+'/'+(cmd&15)+'/'+n
     if(kind===144&&v>0){keys.add(id);press(id,n,v/127)}
     else if(kind===128||kind===144){keys.delete(id);release(id)}
     else if(kind===176&&(n===120||n===123)){keys.clear();reset()}
    }
   }
   status.textContent=devices.size?'Connected · '+[...devices.keys()].map(d=>d.name||'Keyboard').join(', '):'Plug in a MIDI keyboard'
  }
  function off(){
   epoch++
   if(access)access.onstatechange=null
   for(const input of devices.keys())detach(input)
   access=null;button.textContent='Connect MIDI';status.textContent='';button.disabled=false
  }
  const button=action('Connect MIDI',async()=>{
   if(access){off();reset();return}
   if(!navigator.requestMIDIAccess){status.textContent='Web MIDI unavailable here. Use the touch keys.';return}
   const token=++epoch;button.disabled=true
   try{
    audio()
    const result=await navigator.requestMIDIAccess({sysex:false})
    if(!box.open||token!==epoch||document.hidden)return
    access=result;access.onstatechange=scan;scan();button.textContent='Disconnect MIDI'
   }catch{status.textContent='MIDI unavailable. Check browser permission.'}
   finally{button.disabled=false}
  })
  row.append(button,status)
  const hide=()=>{if(document.hidden){off();reset()}}
  document.addEventListener('visibilitychange',hide)
  box.addEventListener('close',()=>{off();document.removeEventListener('visibilitychange',hide)})
 }
 function reading(hz){
  const exact=69+12*Math.log2(hz/440),m=Math.round(exact)
  return {m,cents:Math.round((exact-m)*100)}
 }
 let cancel=()=>{}
 function stopStudy(){cancel()}
 function coach(parent,c,notes){
  const bow=[1,7,8].includes(c)
  const row=document.createElement('div'),hint=document.createElement('p')
  row.className='proPractice';hint.className='practiceTips'
  const style=choices(bow?'Bowing':'Strumming',bow?['Separate bows','Slur in pairs','Short strokes']:['Down strokes','Down and up','Syncopation'],stopStudy)
  const position=choices('Shift exercise',c===8?['First to fourth','Fourth to neck octave']:['First to third','Third to fifth','Fifth to seventh'],stopStudy)
  const strings=choices('Practice string',c===1?['G','D','A','E']:['C','G','D','A'],stopStudy)
  function explain(){
   stopStudy()
   hint.textContent=bow?'Slide finger 1 with a light touch. Move the thumb with the hand. Listen for a clean arrival.':'Keep the wrist moving on rests. Follow the arrows across the strings.'
  }
  const start=action(bow?'Practice shift':'Play strum',()=>{
   if(start.textContent==='Stop'){stopStudy();return}
   stopStudy();audio()
   const pitches=bow?[]:notes()
   if(!bow&&!pitches.length){hint.textContent='Choose a chord first.';return}
   const base=(c===8?36:c===7?48:55)+strings.selectedIndex*7
   const [a,b]=(c===8?[[2,7],[7,12]]:[[2,5],[5,9],[9,12]])[position.selectedIndex]
   const sequence=bow?[a,a,b,b,b,b,a,a]:['D-D-D-D-','DUDUDUDU','D-DU-UDU'][style.selectedIndex].split('')
   const timers=[],voices=[]
   const beat=60000/state.bpm/(bow?1:2)
   start.textContent='Stop'
   cancel=()=>{
    timers.forEach(clearTimeout);voices.forEach(v=>v.stop())
    start.textContent=bow?'Practice shift':'Play strum';cancel=()=>{}
   }
   sequence.forEach((step,i)=>timers.push(setTimeout(()=>{
    if(!row.isConnected)return stopStudy()
    if(bow){
     const slur=style.selectedIndex===1
     const stroke=slur&&i%2?'Continue bow':(slur?Math.floor(i/2):i)%2?'↑ Up':'↓ Down'
     hint.textContent=stroke+' · '+nameOf(base+step)+' · '+(step===a?'Start position':'Shifted position')+' · 1'
     voices.push(instrumentTone(c,base+step,beat*(style.selectedIndex===2?.00038:slur?.00106:.00083)))
    }else{
     hint.textContent=(Math.floor(i/2)+1)+(i%2?' &':'')+' · '+(step==='D'?'↓ Down':step==='U'?'↑ Up':'Rest')
     if(step!=='-')(step==='U'?[...pitches].reverse():pitches).forEach((m,j)=>timers.push(setTimeout(()=>voices.push(instrumentTone(c,m,beat*.0015)),j*Math.min(26,beat/8))))
    }
   },i*beat)))
   timers.push(setTimeout(()=>{stopStudy();hint.textContent='Repeat at the same tempo without the guide.'},9*beat))
  })
  if(bow)row.append(strings,position)
  for(const item of [strings,position,style])item.onchange=explain
  row.append(style,start,hint);parent.append(row);explain()
  parent.addEventListener('close',stopStudy)
 }
 if(typeof window!=='undefined'){
  window.addEventListener('hashchange',stopStudy)
  window.addEventListener('pagehide',stopStudy)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopStudy()})
 }
 return {warm,play,mount,midi,choices,action,reading,coach,stopStudy}
})()
