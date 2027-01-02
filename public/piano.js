// Cadence studio piano. Short-lived partials supply the attack, slightly
// detuned strings sustain the body. All nodes use Cadence's selected output.
function grandEngine(volume){
 const output=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 output.gain.value=volume
 limit.threshold.value=-14;limit.knee.value=10;limit.ratio.value=5;limit.attack.value=.003;limit.release.value=.18
 output.connect(limit);limit.connect(bus)
 const voices=new Set(),waves=new Map()
 const hammer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.045),ctx.sampleRate)
 const data=hammer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(ctx.sampleRate*.008))
 function strike(m,force=.8){
  if(voices.size>=32)voices.values().next().value.mute()
  const sampled=proStudio.play(0,m,3,force,output,ctx.currentTime,v=>voices.delete(v))
  if(sampled){voices.add(sampled);return sampled}
  const now=ctx.currentTime,f=440*2**((m-69)/12),life=Math.min(18,9*(220/f)**.32)
  const damper=ctx.createGain(),pan=ctx.createStereoPanner(),parts=[]
  pan.pan.value=(m-62)/128
  damper.connect(pan);pan.connect(output)
  const v={m,held:true,mute(){
   if(!voices.delete(v))return
   damper.gain.setTargetAtTime(0,ctx.currentTime,.035)
   for(const o of parts)o.stop(ctx.currentTime+.19)
  }}
  voices.add(v)
  const amp=.155*force*Math.min(1.25,(320/f)**.19)
  function layer(freq,peak,decay,wave){
   const o=ctx.createOscillator(),env=ctx.createGain()
   o.frequency.value=freq
   if(wave)o.setPeriodicWave(wave)
   env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(peak,now+.004)
   env.gain.exponentialRampToValueAtTime(peak*.53,now+.12)
   env.gain.exponentialRampToValueAtTime(.00001,now+decay)
   o.connect(env);env.connect(damper);o.start(now);o.stop(now+decay+.02);parts.push(o)
   return o
  }
  const count=Math.max(1,Math.min(10,Math.floor(11000/f)))
  if(!waves.has(count)){
   const weights=[0,1,.52,.23,.135,.09,.044,.03,.019,.009,.005].slice(0,count+1)
   waves.set(count,ctx.createPeriodicWave(new Float32Array(weights.length),new Float32Array(weights)))
  }
  const wave=waves.get(count)
  const main=layer(f,amp,life,wave)
  main.onended=()=>voices.delete(v)
  if(m>=33)layer(f*1.00085,amp*.56,life*.84,wave)
  if(m>=45)layer(f*.99885,amp*.32,life*.73,wave)
  for(const k of [2,3,5,7,9]){
   const hz=f*k*Math.sqrt(1+.00016*k*k)
   if(hz<12000)layer(hz,amp*force*.67/k,Math.max(.24,life*1.05/k))
  }
  const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),h=ctx.createGain()
  noise.buffer=hammer;filter.type='bandpass';filter.frequency.value=Math.min(5600,700+f*2);filter.Q.value=.65
  h.gain.value=.045*force
  noise.connect(filter);filter.connect(h);h.connect(damper);noise.start(now)
  return v
 }
 return {strike,level:n=>output.gain.setTargetAtTime(n,ctx.currentTime,.015),
  lift(){for(const v of voices)if(!v.held)v.mute()},
  stop(){for(const v of voices)v.mute()},
  close(){this.stop();setTimeout(()=>limit.disconnect(),250)}}
}

function grandPiano(lesson=-1){
 if(document.querySelector('#grand'))return
 stop();endTheory();endDrone();stopLab();resetEar()
 const lessonMode=lesson>=0&&lesson<48&&available(0)
 const drills=[
  ['Five fingers','60 62 64 65 67 65 64 62 60'],
  ['Left hand','48 50 52 53 55 53 52 50 48'],
  ['C major scale','60 62 64 65 67 69 71 72'],
  ['Build a triad','60 64 67 60+64+67'],
  ['Hands in octaves','48+60 50+62 52+64 53+65 55+67 53+65 52+64 50+62 48+60'],
  ['Chord changes','60+64+67 60+65+69 59+62+67 60+64+67'],
  ['Detached notes','60 62 64 65 67 65 64 62 60'],
  ['Pairs of steps','60 62 62 64 64 65 65 67'],
  ['Bass and chords','48 60+64+67 60+64+67 43 59+62+67 59+62+67'],
  ['Steps and skips','60 62 64 64 67 64 60'],
  ['Chord releases','60+64+67 59+62+67 60+64+67'],
  ['Contrary motion','60 59+62 57+64 55+65 53+67 52+69 50+71 48+72'],
  ['G major scale','55 57 59 60 62 64 66 67'],
  ['A harmonic minor','57 59 60 62 64 65 68 69'],
  ['Triad inversions','60+64+67 64+67+72 67+72+76 72+76+79'],
  ['Broken chord','48 55 60 64 60 55 48'],
  ['Bass leap','48 60+64+67 43 59+62+67'],
  ['Parallel thirds','60+64 62+65 64+67 65+69 67+71'],
  ['Two-octave arpeggio','48 52 55 60 64 67 72'],
  ['Repeated notes','60 60 60 60 62 62 62 62'],
  ['Octave targets','48+60 50+62 52+64 53+65 55+67'],
  ['Inner voice','55+60+67 55+62+67 55+64+67 55+62+67'],
  ['Voicing a chord','48+64+67 48+65+69 47+62+67 48+64+67'],
  ['Two against three','48+60 - 62 48 64 - 48+60 - 62 48 64 -']
 ]
 const byLesson=[0,1,2,3,4,5,6,7,8,9,10,0,11,12,13,14,5,22,15,8,7,16,10,22,17,18,19,20,23,21,4,9,5,10,7,22,7,18,22,8,14,16,10,9,6,14,22,5]
 const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
 const button=(t,fn)=>{const n=el('button',t);n.type='button';n.onclick=fn;return n}
 const box=el('dialog');box.id='grand';box.dataset.page=location.hash;box.setAttribute('aria-label','Virtual grand piano')
 const row=()=>el('div','','gpRow')
 const top=row(),controls=row(),transport=row(),keyboard=el('div','','gpKeys'),status=el('div','','gpStatus'),bottom=row()
 status.setAttribute('role','status')
 const drill=el('select'),span=el('select'),vol=el('input')
 function options(select,label,items){
  select.setAttribute('aria-label',label)
  items.forEach((x,i)=>select.add(new Option(x,i)))
 }
 options(drill,'Keyboard exercise',drills.map(d=>d[0]))
 options(span,'Visible range',['1 octave','2 octaves','3 octaves'])
 drill.selectedIndex=lessonMode?byLesson[lesson]:0
 span.selectedIndex=innerWidth<570?0:1
 let start=60,engine,sustain=false,mode='',step=0,sequence=[],timeout,finish,keys=new Map(),held=new Map(),lit=[],matched=new Set()
 const synth=()=>{
  audio()
  if(ctx.state!=='running')ctx.resume().catch(()=>{status.textContent='Tap a key to resume sound.'})
  return engine??=grandEngine(vol.value/100)
 }
 const solid=(b,on)=>b.setAttribute('aria-pressed',String(on))
 const close=button('Close',()=>box.close())
 top.append(el('strong','Grand piano'),close)
 const prev=button('− Oct',()=>move(-12)),next=button('+ Oct',()=>move(12))
 prev.setAttribute('aria-label','Lower octave');next.setAttribute('aria-label','Higher octave')
 const pedal=button('Sustain',()=>{sustain=!sustain;solid(pedal,sustain);if(!sustain)engine?.lift()})
 solid(pedal,false)
 controls.append(prev,span,next,pedal)
 const demo=button('Listen',()=>begin('listen')),guide=button('Your turn',()=>begin('guide'))
 transport.append(drill,demo,guide)
 let priorSpan=null
 const chord=studioChords.picker(transport,[drill],load)
 transport.append(demo,guide)
 transport.classList.add('gpPractice')
 drill.style.flexBasis='110px'
 for(const s of transport.querySelectorAll('select'))s.style.minWidth='75px'
 transport.querySelector('[aria-label="Chord type"]').style.minWidth='124px'
 vol.type='range';vol.min=0;vol.max=100;vol.value=70;try{vol.value=localStorage.getItem(storageName('grandVolume'))??70}catch{}
 vol.setAttribute('aria-label','Piano volume')
 vol.oninput=()=>{engine?.level(vol.value/100);try{localStorage.setItem(storageName('grandVolume'),vol.value)}catch{}}
 const label=el('label','Volume ');label.append(vol)
 const tempo=el('select')
 tempo.setAttribute('aria-label','Exercise tempo')
 const speeds=[...new Set([40,52,60,72,84,96,108,120,140,Math.min(140,state.bpm)])].sort((a,b)=>a-b)
 for(const n of speeds)tempo.add(new Option(n+' bpm',n,false,n===Math.min(140,state.bpm)))
 tempo.onchange=()=>{if(mode==='listen')reset()}
 bottom.append(label,tempo,button('Stop all',()=>reset()))
 box.append(top)
 if(lessonMode)box.append(el('small','Lesson '+(lesson+1)+' · '+courses[0][lesson][0]))
 const technique=row(),hand=proStudio.choices('Hand',['Right hand','Left hand'],load)
 const form=proStudio.choices('Keyboard study',['Block chord','Arpeggio','Major scale','Natural minor scale'],load)
 const inversion=proStudio.choices('Inversion',['Root position','First inversion','Second inversion','Third inversion'],load)
 const tips=el('div','','practiceTips')
 technique.append(form,hand,inversion)
 technique.style.flexWrap='wrap'
 let fingers=''
 box.append(transport,technique,controls,status,keyboard,tips,bottom)
 proStudio.midi(box,proStudio.mount(box,0),press,release,reset)
 document.body.append(box);box.showModal()
 const black=m=>[1,3,6,8,10].includes(m%12)
 const range=()=>12*(span.selectedIndex+1)
 function draw(){
  keyboard.replaceChildren();keys.clear()
  const end=start+range(),total=Array.from({length:range()+1},(_,i)=>start+i).filter(m=>!black(m)).length
  let pos=0
  for(let m=start;m<=end;m++){
   const dark=black(m),k=el('button',dark?'':nameOf(m),'gpKey '+(dark?'accidental':'ivory'))
   k.type='button';k.dataset.m=m;k.setAttribute('aria-label',nameOf(m))
   if(total>16&&innerWidth<560&&m%12!==0)k.textContent=''
   k.style.left=(pos-(dark?.31:0))*100/total+'%';k.style.width=(dark?.62:1)*100/total+'%'
   if(!dark)pos++
   k.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)press('key',m)}}
   k.onkeyup=()=>release('key');k.onblur=()=>release('key')
   keyboard.append(k);keys.set(m,k)
  }
  prev.disabled=start===21;next.disabled=end===108
  paint()
 }
 function paint(){
  const active=new Set([...held.values()].map(v=>v.m))
  keys.forEach((k,m)=>{
   k.classList.toggle('pressed',active.has(m)||mode==='listen'&&lit.includes(m))
   k.classList.toggle('target',mode==='guide'&&lit.includes(m)&&!matched.has(m)||!mode&&chord()&&sequence[0]?.includes(m)&&!active.has(m))
  })
  if(!mode)status.textContent=active.size?[...active].sort((a,b)=>a-b).map(nameOf).join(' · '):chord()&&sequence.length?sequence.flat().map(nameOf).join(' · '):nameOf(start)+' – '+nameOf(start+range())+'   ·   Play freely or choose an exercise'
 }
 function release(id){
  const v=held.get(id)
  if(!v)return
  v.held=false;if(!sustain)v.mute()
  held.delete(id);paint()
 }
 function reset(){
  clearTimeout(timeout);clearTimeout(finish);engine?.stop();held.clear();matched.clear()
  mode='';lit=[];demo.textContent='Listen';guide.textContent='Your turn';paint()
 }
 function move(delta){
  reset()
  start=Math.max(21,Math.min(108-range(),start===21&&delta>0?24:start+delta))
  draw()
 }
 span.onchange=()=>move(0)
 function load(){
  reset()
  const choice=chord()
  technique.style.display=choice?'flex':'none'
  tips.hidden=!choice
  const kind=transport.querySelector('[aria-label="Chord type"]')
  kind.disabled=form.selectedIndex>=2
  fingers=''
  
  prev.disabled=next.disabled=span.disabled=!!choice
  if(choice){
   priorSpan??=span.selectedIndex
   const [r,q]=choice
   const base=hand.selectedIndex?48:60
   const scale=form.selectedIndex>=2
   const steps=studioChords.intervals[q]
   inversion.disabled=scale
   inversion.options[3].disabled=steps.length===3
   if(inversion.selectedIndex>=steps.length)inversion.selectedIndex=0
   const inv=scale?0:inversion.selectedIndex
   const study=keyboardStudy(r,steps,inv,form.selectedIndex,hand.selectedIndex)
   fingers=study.fingers
   const notes=study.offsets.map(i=>base+r+i)
   sequence=form.selectedIndex?notes.map(n=>[n]):[notes]
   tips.textContent=(hand.selectedIndex?'Left':'Right')+' · Suggested fingers '+[...fingers].join(' – ')+' · 1 = thumb'
   start=base
   span.selectedIndex=Math.ceil((Math.max(...notes)-base)/12)-1
   draw()
   prev.disabled=next.disabled=true
   return
  }
  if(priorSpan!==null){span.selectedIndex=priorSpan;priorSpan=null}
  sequence=drills[drill.selectedIndex][1].split(' ').map(s=>s==='-'?[]:s.split('+').map(Number))
  const low=Math.min(...sequence.flat()),high=Math.max(...sequence.flat())
  start=Math.floor(low/12)*12
  if(high>start+range())span.selectedIndex=Math.ceil((high-start)/12)-1
  move(0)
 }
 drill.onchange=load
 function advance(){
  matched.clear()
  if(step===sequence.length){
   const done=mode==='guide';reset();status.textContent=done?'Complete · '+(chord()?form.selectedOptions[0].text:drill.selectedOptions[0].text):'Ready for your turn';return
  }
  lit=sequence[step]
  const beat=60000/Number(tempo.value)/(!chord()&&drill.selectedIndex===23?3:1)
  status.textContent=(step+1)+' / '+sequence.length+'   ·   '+(lit.map(nameOf).join(' + ')||'Rest')
  if(fingers&&form.selectedIndex)status.textContent+=' · Finger '+fingers[step]
  paint()
  if(mode==='listen'){
   const playing=lit.map((m,i)=>synth().strike(m,!chord()&&drill.selectedIndex===22&&i<lit.length-1?.4:.85))
   finish=setTimeout(()=>{playing.forEach(v=>v.mute());lit=[];paint()},beat*(!chord()&&drill.selectedIndex===6?.35:!chord()&&drill.selectedIndex===7&&step%2?.58:.92))
  }
  if(mode==='listen'||!lit.length)timeout=setTimeout(()=>{step++;advance()},beat)
 }
 function begin(which){
  if(mode===which)return reset()
  load();synth();mode=which;step=0
  if(which==='listen')demo.textContent='Stop'
  else guide.textContent='Exit'
  advance()
 }
 function press(id,m,force=.8){
  if(mode==='listen')reset()
  if(held.get(id)?.m===m)return
  release(id)
  if(!mode&&!keys.has(m)&&m>=21&&m<=108){
   start=Math.max(21,Math.min(108-range(),Math.floor(m/12)*12));draw()
  }
  held.set(id,synth().strike(m,force));paint()
  if(mode!=='guide'||!lit.length)return
  if(!lit.includes(m)){status.textContent='Try '+lit.map(nameOf).join(' + ');return}
  matched.add(m);paint()
  if(matched.size===lit.length){
   lit=[];step++;timeout=setTimeout(advance,160)
  }
 }
 function at(e){
  const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('.gpKey')
  if(k)press(e.pointerId,+k.dataset.m);else release(e.pointerId)
 }
 keyboard.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault();keyboard.setPointerCapture(e.pointerId);at(e)
 }
 keyboard.onpointermove=e=>{if(keyboard.hasPointerCapture(e.pointerId))at(e)}
 keyboard.onpointerup=keyboard.onpointercancel=keyboard.onlostpointercapture=e=>release(e.pointerId)
 keyboard.oncontextmenu=e=>e.preventDefault()
 const hide=()=>{if(document.hidden)reset()}
 document.addEventListener('visibilitychange',hide);window.addEventListener('blur',reset)
 box.onclose=()=>{
  reset();engine?.close();document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',reset);box.remove()
 }
 load()
}

// One octave. Fingering strings are ordered from lowest to highest pitch.
function keyboardStudy(root,intervals,inv,form,left){
 if(form>=2){
  const major=form===2
  const right=major?
   '12312345 23123412 12312345 31234123 12312345 12341234 23412312 12312345 34123123 12312345 21231234 12312345':
   '12312345 34123123 12312345 23123412 12312345 12341234 34123123 12312345 23123412 12312345 21231234 12312345'
  const lower=major?
   '54321321 32143213 54321321 32143213 54321321 54321321 43213214 54321321 32143213 54321321 32143213 43214321':
   '54321321 32143213 54321321 21432132 54321321 54321321 43213214 54321321 32143213 54321321 32143213 43214321'
  return {offsets:major?[0,2,4,5,7,9,11,12]:[0,2,3,5,7,8,10,12],fingers:(left?lower:right).split(' ')[root]}
 }
 const offsets=intervals.map((_,i)=>intervals[(i+inv)%intervals.length]+(i+inv>=intervals.length?12:0))
 const fingers=intervals.length===4?(left?'5321':'1235'):left?(inv===2?'521':'531'):(inv===1?'125':'135')
 return {offsets,fingers}
}
