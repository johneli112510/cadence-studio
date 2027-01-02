// Strings are indexed low to high. Each exercise addresses a string and a
// semitone offset, so the same pitch on another string has a distinct target.
window.stringStudio=function(c,lesson=-1){
 if(![1,2].includes(c)||!available(c)||document.getElementById('strings'))return
 stop();endTheory();endDrone();resetEar();stopLab()
 const violin=c===1,tuning=violin?[55,62,69,76]:[40,45,50,55,59,64]
 const options=violin?['First position','Second position','Third position','Fifth position','Fourth position','Sixth position','Seventh position']:['Frets 1–5','Frets 5–9','Frets 8–12','Frets 4–8','Frets 3–7']
 const starts=violin?[1,3,5,8,7,10,12]:[1,5,8,4,3]
 const chordData=[
  ['Em','022000','023000'],['Am','x02210','x02310'],['C','x32010','x32010'],
  ['G','320003','210003'],['D','xx0232','xx0132'],['A','x02220','x01230'],
  ['E','022100','023100'],['Dm','xx0231','xx0231'],['F','133211','134211'],
  ['G7','320001','320001'],['A7','x02020','x02030'],['B7','x21202','x21304']
 ]
 const drills=violin?[
  ['Open strings',0,'00 10 20 30 20 10 00'],
  ['First finger',0,'10 12 10 20 22 20'],
  ['High second',0,'12 14 15 22 24 25'],
  ['D major',0,'10 12 14 15 20 22 24 25'],
  ['Low second',0,'10 12 13 15 13 12 10'],
  ['Fourth finger unisons',0,'07 10 17 20 27 30'],
  ['G major',0,'00 02 04 05 10 12 14 15'],
  ['Low first',0,'20 21 22 21 20'],
  ['Second position frame',1,'14 15 17 19 17 15 14'],
  ['Third position frame',2,'25 27 29 2a 29 27 25'],
  ['Fifth position frame',3,'19 1a 1c 1e 1c 1a 19'],
  ['D to A crossings',0,'10 20 12 22 14 24 15 25'],
  ['First to third shift',0,'12 15 12 15 12', '11111'],
  ['Thirds on D and A',0,'15 22 17 24 15 22'],
  ['Octave check',0,'12 27 12 27'],
  ['A major',0,'20 22 24 25 30 32 34 35']
 ]:[
  ['Open strings',0,'00 10 20 30 40 50'],
  ['First position',0,'00 01 03 10 12 13'],
  ['C major',0,'13 20 22 23 30 32 40 41'],
  ['G major',0,'03 10 12 13 20 22 24 30'],
  ['Alternating bass',0,'10 41 20 41 10 41 20 41'],
  ['Treble reading',0,'40 41 43 50 51 53'],
  ['A minor pentatonic',1,'05 08 15 17 25 27 35 37 45 48 55 58'],
  ['C major in eighth position',2,'08 0a 0c 18 1a 1c 29 2a','13413423'],
  ['A minor arpeggio',0,'10 22 32 41 50 41 32 22'],
  ['Half-step pairs',1,'55 56 57 58 57 56 55'],
  ['Octave shapes',1,'05 27 15 37 25 48'],
  ['Fifth position triad',1,'35 45 55 45 35','11111'],
  ...chordData.map(([name,shape,fingers])=>[name+' chord',0,'',fingers,shape])
 ]
 const maps=violin?
 [0,0,1,2,11,3,4,5,0,3,11,3,6,7,2,11,0,3,12,9,12,1,11,9,8,10,12,13,13,14,11,0,2,5,10,15,9,3,13,6,10,11,15,9,12,8,6,3]:
 [0,1,12,13,14,8,1,5,14,15,12,13,4,8,5,20,6,11,9,9,6,15,8,8,20,6,3,2,10,7,8,4,2,11,12,6,5,9,4,7,2,15,0,8,6,2,11,8]
 const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e}
 const button=(text,fn)=>{const e=el('button',text);e.type='button';e.onclick=fn;return e}
 const select=(name,items)=>{
  const e=el('select');e.setAttribute('aria-label',name)
  items.forEach((item,i)=>e.add(new Option(item,i)));return e
 }
 const box=el('dialog'),bar=el('div','','sRow'),menu=el('div','','sRow'),actions=el('div','','sRow')
 box.id='strings';box.dataset.page=location.hash;box.setAttribute('aria-label',names[c]+' fingerboard')
 const board=el('div','','sNeck'),info=el('div','','sInfo'),help=el('p'),shapeLine=el('strong','','sShape')
 const drill=select('Exercise',['Free play',...drills.map(d=>d[0])]),position=select(violin?'Hand position':'Fret range',options)
 const speed=select('Tempo',[48,60,72,84,96,120].map(b=>b+' bpm'));speed.selectedIndex=2
 const listen=button('Listen',()=>begin('demo')),guide=button('Your turn',()=>begin('guide')),strum=button('Strum',()=>begin('strum'))
 const stopBtn=button('Stop',()=>reset())
 info.setAttribute('role','status')
 bar.append(el('strong',names[c]+' fingerboard'),button('Close',()=>box.close()))
 if(violin){
  const opts=[...position.options]
  for(const idx of [0,1,2,4,3,5,6])position.append(opts[idx])
 }
 menu.append(drill,position);actions.append(listen,guide,strum,speed,stopBtn)
 const chord=violin?()=>null:studioChords.picker(menu,[drill,position],load)
 box.append(bar)
 if(lesson>=0&&lesson<48)box.append(el('small',courses[c][lesson][0]))
 box.append(menu,board,info,shapeLine,actions,help)
 proStudio.coach(box,c,()=>exercise?.[4]?sequence.map(k=>{const [s,n]=pair(k);return tuning[s]+n}):[])
 proStudio.mount(box,c);document.body.append(box);box.showModal()
 let mode='',step=0,timer,exercise,sequence=[],cells=new Map(),active=new Map()
 const voices=new Set()
 function sound(m,duration){
  audio()
  const sampled=proStudio.play(c,m,duration,1,bus,ctx.currentTime,v=>voices.delete(v))
  if(sampled){voices.add(sampled);return sampled}
  const t=ctx.currentTime,f=440*2**((m-69)/12),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  const osc=ctx.createOscillator()
  osc.frequency.value=f
  if(violin){
   osc.type='sawtooth';filter.type='lowpass';filter.frequency.value=Math.min(4700,1450+f*1.55)
   const vibrato=ctx.createOscillator(),depth=ctx.createGain()
   vibrato.frequency.value=5.3;depth.gain.setValueAtTime(0,t);depth.gain.linearRampToValueAtTime(9,t+.42)
   vibrato.connect(depth);depth.connect(osc.detune);vibrato.start(t);vibrato.stop(t+duration+.2)
  }else{
   const amps=Float32Array.from([0,1,.55,.29,.08,.02,-.12,-.09,-.035,.01,.035])
   osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(amps.length),amps))
   filter.frequency.setValueAtTime(5200,t);filter.frequency.exponentialRampToValueAtTime(680,t+.75)
  }
  osc.connect(filter);filter.connect(gain);gain.connect(bus)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(violin?.14:.18,t+(violin?.063:.004))
  if(!violin)gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  else gain.gain.setTargetAtTime(0,t+duration,.028)
  osc.start(t);osc.stop(t+duration+.18)
  const v={mute(){
   if(!voices.delete(v))return
   if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(ctx.currentTime)
   else{const level=gain.gain.value;gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(level,ctx.currentTime)}
   gain.gain.setTargetAtTime(0,ctx.currentTime,.017);osc.stop(ctx.currentTime+.1)
  }}
  voices.add(v);osc.onended=()=>voices.delete(v);return v
 }
 const code=(s,n)=>String(s)+n.toString(16)
 const pair=k=>[+k[0],parseInt(k[1],16)]
 function finger(k){
  const [s,n]=pair(k)
  if(!n)return '0'
  if(exercise?.[4]&&+exercise[4][s]===n)return exercise[3][s]
  if(!violin&&exercise?.[3]&&sequence.includes(k))return exercise[3][sequence.indexOf(k)]
  if(violin&&exercise?.[3]&&sequence.includes(k))return exercise[3][sequence.indexOf(k)]
  const offset=n-starts[+position.value]
  if(!violin)return !exercise?.[4]&&sequence.includes(k)?['1','2','3','4','4'][offset]:''
  return ['1122334','1122334','1223344','1122334','1122334','1122334','1122334'][+position.value][offset]
 }
 function describe(k){
  const [s,n]=pair(k),f=finger(k)
  return nameOf(tuning[s]+n)+' · '+nameOf(tuning[s])+' string · '+(!n?'open':(violin?'finger '+f:'fret '+n+(f?' · finger '+f:'')))
 }
 function reset(){
  proStudio.stopStudy()
  clearTimeout(timer);mode='';step=0;active.clear()
  for(const v of voices)v.mute()
  for(const k of cells.values())k.classList.remove('hit','target')
  info.textContent='Tap any note to play'
 }
 function draw(){
  reset();cells.clear();board.replaceChildren()
  const start=starts[+position.value],shape=exercise?.[4]
  const offsets=[0,...Array.from({length:violin?7:5},(_,i)=>start+i)]
  board.style.setProperty('--cols',offsets.length)
  for(const n of offsets)board.append(el('span',!n?'Open':violin?'+'+n:n))
  for(let s=tuning.length-1;s>=0;s--){
   for(const n of offsets){
    const k=code(s,n),note=nameOf(tuning[s]+n)
    const cell=button('',null)
    cell.className='sNote';cell.dataset.note=k;cell.setAttribute('aria-label',describe(k))
    cell.style.setProperty('--wire',(1+(tuning.length-1-s)*.37)+'px')
    if(!n)cell.classList.add('nut')
    if(shape&&+shape[s]===n)cell.classList.add('shape')
    if(shape&&shape[s]==='x'&&!n)cell.classList.add('muted')
    cell.append(el('span',note),el('small',shape&&shape[s]==='x'&&!n?'×':finger(k)))
    cell.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)play(k,'keyboard')}}
    cell.onkeyup=cell.onblur=()=>release('keyboard')
    cell.onclick=e=>{if(e.detail===0&&!e.pointerType){play(k,'access');release('access')}}
    board.append(cell);cells.set(k,cell)
   }
  }
  board.classList.toggle('fretted',!violin)
  shapeLine.hidden=!shape
  shapeLine.textContent=shape?exercise[0]+(chord()?' · '+studioChords.spelling(...chord()):'')+' · Low to high · '+shape.toUpperCase().split('').join('  '):''
  help.textContent=violin?'Highest string on top. Columns count semitones from open. Small numbers suggest fingers 1–4. Spacing is schematic.':shape?'Green dots show the shape. Small numbers indicate fingers. 0 open · × mute. Repeated 1 means an index barre. Play along from the lowest sounding string.':'High E on top. Small numbers suggest fingers 1–4. Notes show sounding pitch.'
  listen.disabled=guide.disabled=!exercise;strum.hidden=!shape
 }
 function load(){
  const choice=chord()
  exercise=choice?studioChords.guitar(...choice,chordData):drills[drill.selectedIndex-1]
  if(exercise)position.value=String(exercise[1])
  sequence=!exercise?[]:exercise[4]?Array.from(exercise[4],(n,s)=>n==='x'?null:code(s,+n)).filter(Boolean):exercise[2].split(' ')
  draw()
 }
 function cue(){
  if(step===sequence.length){const done=mode==='guide';reset();info.textContent=done?'Complete · '+exercise[0]:'Ready for your turn';return}
  const k=sequence[step],cell=cells.get(k)
  info.textContent=(step+1)+' / '+sequence.length+' · '+describe(k)
  cell.classList.add('target')
  if(mode==='guide')return
  const beat=mode==='strum'?65:60000/parseInt(speed.selectedOptions[0].text)
  const [s,n]=pair(k)
  sound(tuning[s]+n,violin?beat*.00084:2.1)
  timer=setTimeout(()=>{if(mode!=='strum')cell.classList.remove('target');step++;cue()},mode==='strum'&&step===sequence.length-1?1550:beat)
 }
 function begin(which){reset();audio();mode=which;cue()}
 function release(id){
  const held=active.get(id);if(!held)return
  active.delete(id)
  if(violin)held.voice.mute()
  if(![...active.values()].some(x=>x.k===held.k))cells.get(held.k)?.classList.remove('hit')
 }
 function play(k,id){
  if(mode&&mode!=='guide')reset()
  if(active.get(id)?.k===k)return
  release(id)
  const [s,n]=pair(k)
  if(voices.size>=20)voices.values().next().value.mute()
  active.set(id,{k,voice:sound(tuning[s]+n,violin?6:2.5)})
  cells.get(k).classList.add('hit')
  if(mode!=='guide')info.textContent=describe(k)
  else if(k===sequence[step]){
   cells.get(k).classList.remove('target');step++
   if(step===sequence.length){mode='';info.textContent='Complete · '+exercise[0]}
   else cue()
  }else info.textContent='Try '+describe(sequence[step])
 }
 function point(e){
  const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sNote')?.dataset.note
  if(key)play(key,e.pointerId);else release(e.pointerId)
 }
 board.onpointerdown=e=>{if(e.button===0){e.preventDefault();board.setPointerCapture(e.pointerId);point(e)}}
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))point(e)}
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>release(e.pointerId)
 board.oncontextmenu=e=>e.preventDefault()
 position.onchange=()=>{drill.selectedIndex=0;load()}
 drill.onchange=load;speed.onchange=reset
 const hide=()=>{if(document.hidden)reset()}
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',hide)
 box.onclose=()=>{reset();window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',hide);box.remove()}
 drill.selectedIndex=1+(maps[lesson]??(violin?3:2));load()
}
