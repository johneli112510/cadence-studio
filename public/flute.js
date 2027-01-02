// Concert flute, C foot. T = B thumb, b = B-flat thumb, g = G-sharp.
// 123 and 456 are the left and right main keys. e, s, c are foot keys.
// Reference: https://www.wfg.woodwind.org/flute/fl_bas_1.html through fl_bas_3.html
window.fluteStudio=function(lesson=-1){
 if(!available(4)||document.getElementById('fluteStudio'))return
 stop();endTheory();endDrone();stopLab();resetEar()
 const lower=['T123456c','T123456s','T123456','T123456e','T12345e','T1234e','T1236e','T123e','T123ge','T12e','T14e','T1e']
 const middle=['1e','e','T23456','T23456e',...lower.slice(4)]
 const upper=['1e','e','T23e','T123g456e','T1245e','T134e','T136e','123e','23ge','T24e','T4d','b13D','123g4']
 const chart=[...lower,...middle,...upper]
 const names=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']
 const pitch=n=>names[n%12]+(4+Math.floor(n/12))
 const patterns=[
 ['First B',[11,11,11]],['B to A to G',[11,9,7,9,11]],['Five-note descent',[11,9,7,5,4]],
 ['Light attacks',[7,7,9,9,11,11]],['Right-hand changes',[7,5,4,5,7]],
 ['Low D and E',[4,2,4,2]],['F and F sharp',[7,5,7,6,7]],['B-flat neighbors',[9,10,11,10,9]],
 ['G major',[7,9,11,12,14,16,18,19]],['Octave response',[7,19,7,19]],
 ['Middle D crossing',[11,12,14,12,11]],['Three-note groups',[4,5,7,5,7,9,7,9,11]],
 ['Fifth preparation',[7,14,7,14]],['Harmonic targets',[2,14,21,14,2]],
 ['Upper register',[19,24,26,28,26,24,19]],['Chromatic joins',[11,12,13,14,15,16,17]],
 ['Trill preparation',[9,11,9,11,9,7]],['Upper neighbors',[26,27,28,29,30,31,32,33]],
 ['D major',[2,4,6,7,9,11,13,14]],['F major',[5,7,9,10,12,14,16,17]],
 ['Octave contrasts',[2,14,4,16,5,17,7,19]],['Low foot keys',[2,1,0,1,2]],
 ['C major',[0,2,4,5,7,9,11,12]],['Upper octave G major',[19,21,23,24,26,28,30,31]]
 ]
 const links=[0,1,2,3,4,2,1,3,3,2,4,1,5,6,7,8,9,10,3,11,9,19,12,8,13,14,15,3,11,18,9,16,16,14,19,17,3,20,23,14,10,15,12,8,18,20,23,14]
 const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
 const button=(text,fn,cls='')=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n}
 const select=(title,labels)=>{const s=el('select');s.setAttribute('aria-label',title);labels.forEach((x,i)=>s.add(new Option(x,i)));return s}
 const box=el('dialog'),head=el('div','','flRow'),controls=el('div','','flRow'),actions=el('div','','flRow')
 box.id='fluteStudio';box.dataset.page=location.hash;box.setAttribute('aria-label','Flute fingering studio')
 const drill=select('Exercise',patterns.map(x=>x[0]))
 drill.selectedIndex=links[lesson]??1
 const notes=select('Concert pitch',chart.map((_,i)=>pitch(i)))
 const tempo=select('Tempo',[48,60,72,84,96].map(t=>t+' bpm'));tempo.selectedIndex=1
 const noteBar=el('div','','flRow'),diagram=el('div','','flDiagram'),tip=el('p'),status=el('div','','flStatus')
 status.setAttribute('role','status')
 const legend=el('small','Filled = press · Outline = release')
 const keys=new Map(),controlsMap={T:'B thumb',b:'B-flat thumb','1':'Left index','2':'Left middle','3':'Left ring',g:'Left little finger G sharp','4':'Right index','5':'Right middle','6':'Right ring',e:'Right little finger E flat',s:'Right little finger C sharp',c:'Right little finger low C',d:'D trill',D:'D sharp trill'}
 let note=0,step=0,mode='',timer,voice,pressed=new Set(),thumb=false
 const alternatives={10:'b1e',22:'b1e',30:'b136e'}
 const goal=()=>thumb&&alternatives[note]||chart[note]
 function silence(){
  if(!voice)return
  const v=voice;voice=null
  if(v.mute)return v.mute()
  v.gain.gain.cancelAndHoldAtTime?.(ctx.currentTime)
  v.gain.gain.setTargetAtTime(0,ctx.currentTime,.013)
  v.osc.stop(ctx.currentTime+.07);v.noise.stop(ctx.currentTime+.07)
 }
 function hear(duration=.95){
  audio();silence()
  voice=proStudio.play(4,note+60,duration)
  if(voice)return
  const t=ctx.currentTime,f=440*2**((note-9)/12)
  const osc=ctx.createOscillator(),gain=ctx.createGain(),noise=ctx.createBufferSource()
  const wave=Float32Array.from([0,1,.21,.085,.03,.009])
  osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(wave.length),wave))
  osc.frequency.value=f
  const air=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.21),ctx.sampleRate),data=air.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.13
  noise.buffer=air;noise.loop=true
  const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=Math.min(5200,2*f+800);filter.Q.value=1.7
  noise.connect(filter);filter.connect(gain);osc.connect(gain);gain.connect(bus)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.15,t+.045)
  gain.gain.linearRampToValueAtTime(.12,t+duration*.8);gain.gain.linearRampToValueAtTime(0,t+duration)
  osc.start(t);noise.start(t);osc.stop(t+duration);noise.stop(t+duration)
  voice={gain,osc,noise};osc.onended=()=>{if(voice?.osc===osc)voice=null}
 }
 function clear(){clearTimeout(timer);silence();mode='';step=0}
 function paint(){
  keys.forEach((b,k)=>{
   const down=pressed.has(k)
   b.setAttribute('aria-pressed',String(down))
   b.classList.toggle('flMiss',mode==='hint'&&down!==goal().includes(k))
  })
 }
 function toggle(k){
  if(mode==='listen')return
  if(pressed.has(k))pressed.delete(k)
  else{
   for(const group of ['Tb','esc'])if(group.includes(k))for(const other of group)pressed.delete(other)
   pressed.add(k)
  }
  if(!mode){
   const matches=chart.flatMap((x,i)=>x.length===pressed.size&&[...x].every(ch=>pressed.has(ch))?[pitch(i)]:[])
   if(pressed.size===3&&[...'b1e'].every(ch=>pressed.has(ch)))matches.push('B♭4','B♭5')
   status.textContent=matches.length?'Possible pitches · '+matches.join(' / '):'Explore the keys · Show fingering to reset'
  }
  paint()
 }
 function group(title,codes,labels){
  const section=el('div','','flHand'),row=el('div','','flKeys')
  section.append(el('strong',title),row)
  ;[...codes].forEach((k,i)=>{
   const b=button(labels[i],()=>toggle(k),'flKey')
   b.setAttribute('aria-label',controlsMap[k]);keys.set(k,b);row.append(b)
  })
  diagram.append(section)
 }
 group('Left hand','123',['Index','Middle','Ring'])
 group('Right hand','456',['Index','Middle','Ring'])
 group('Left extras','Tbg',['B thumb','B♭ thumb','G♯'])
 group('Right footjoint','esc',['E♭','C♯','Low C'])
 group('Trill keys','dD',['D','D♯'])
 const alt=button('B♭ thumb',()=>{thumb=!thumb;show(note)})
 const lowerBtn=button('−',()=>show(note-1)),higherBtn=button('+',()=>show(note+1))
 lowerBtn.setAttribute('aria-label','Lower semitone');higherBtn.setAttribute('aria-label','Higher semitone')
 const hearBtn=button('Hear note',()=>{if(mode==='listen')show(note);hear()},'flPrimary')
 const check=button('Check',evaluate,'flPrimary'),hint=button('Hint',()=>{mode='hint';paint();status.textContent='Gold rings mark keys to change.'})
 const reset=button('Show fingering',()=>show(note))
 const quiz=button('Your turn',()=>begin('quiz'),'flPrimary'),listen=button('Listen',()=>begin('listen')),stopBtn=button('Stop',()=>show(note))
 const sequence=()=>patterns[drill.selectedIndex][1]
 function show(n){
  clear();note=n;display()
 }
 function display(){
  notes.selectedIndex=note;lowerBtn.disabled=note===0;higherBtn.disabled=note===chart.length-1
  const test=mode==='quiz'||mode==='hint'
  alt.hidden=!!mode||!alternatives[note]
  alt.textContent=thumb?'Use B thumb':'Use B♭ thumb'
  check.hidden=hint.hidden=!test;reset.hidden=!!mode;stopBtn.hidden=!mode
  quiz.hidden=listen.hidden=!!mode
  pressed=new Set(test?'':goal())
  status.textContent=mode?(step+1)+' / '+sequence().length+' · '+pitch(note)+(test?' · Set the keys, then check.':''):pitch(note)+' · '+(note<14?'Low':note<26?'Middle':'High')+' register'
  tip.textContent=note===14||note===15?'Lift the left index finger for middle D and E♭.':note===10||note===22?(thumb?'Use the B♭ thumb fingering.':'Use the B thumb and right index fingering.'):[2,14].includes(note)?'Leave the right little finger off for D.':note>=26?'Set the upper-register fingering before starting the air.':chart.some((x,i)=>i!==note&&x===chart[note])?'The octave shares these keys. Change air speed and direction to select the register.':'Keep the fingertips close to the keys between changes.'
  paint()
 }
 function evaluate(){
  const correct=pressed.size===goal().length&&[...goal()].every(k=>pressed.has(k))
  if(!correct){status.textContent='Try '+pitch(note)+' again or tap Hint.';return}
  hear(.45)
  if(++step===sequence().length){
   mode='';display();status.textContent='Complete · '+patterns[drill.selectedIndex][0];return
  }
  mode='quiz';note=sequence()[step];display()
 }
 function begin(kind){
  clear();mode=kind
  function next(){
   note=sequence()[step];display()
   if(mode==='listen'){
    const beat=60000/parseInt(tempo.selectedOptions[0].text)
    hear(beat*.85)
    timer=setTimeout(()=>{if(++step<sequence().length)next();else{show(note);status.textContent='Ready for your turn'}},beat)
   }
  }
  next()
 }
 drill.onchange=()=>show(sequence()[0]);notes.onchange=()=>show(notes.selectedIndex)
 head.append(el('strong','Flute studio'),button('Close',()=>box.close()))
 controls.append(drill,tempo)
 noteBar.append(lowerBtn,notes,higherBtn,hearBtn)
 actions.append(listen,quiz,check,hint,stopBtn,reset,alt)
 box.append(head)
 if(lesson>=0)box.append(el('small',courses[4][lesson][0]))
 box.append(controls,noteBar,status,diagram,legend,actions,tip)
 proStudio.mount(box,4);document.body.append(box);box.showModal();show(sequence()[0])
 const pause=()=>{if(document.hidden)show(note)}
 document.addEventListener('visibilitychange',pause)
 box.onclose=()=>{clear();document.removeEventListener('visibilitychange',pause);box.remove()}
}
