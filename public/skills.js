const musicianship=(()=>{
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const intervals=['Minor second','Major second','Minor third','Major third','Perfect fourth','Tritone','Perfect fifth','Minor sixth','Major sixth','Minor seventh','Major seventh','Octave']
 const chords={'Major 7':[0,4,7,11],'Dominant 7':[0,4,7,10],'Minor 7':[0,3,7,10],'Half-diminished 7':[0,3,6,10],'Diminished 7':[0,3,6,9]}
 function ear(i){
  const root=52+Math.floor(Math.random()*12)
  if(i<4){
   const start=[0,3,6,8][i],opts=intervals.slice(start,start+4),answer=pick(opts)
   const distance=intervals.indexOf(answer)+1
   return {prompt:i%2?'Descending interval':'Ascending interval',opts,answer,groups:[[root],[root+(i%2?-distance:distance)]],hint:distance+' semitones'}
  }
  if(i<7){
   const opts=Object.keys(chords),answer=pick(opts)
   return {prompt:'Seventh chord quality',opts,answer,groups:[chords[answer].map(x=>x+root)],hint:'Semitones above root · '+chords[answer].join(' · ')}
  }
  const opts=['Root position','First inversion','Second inversion'],answer=pick(opts),minor=pick([true,false])
  const notes=[root,root+(minor?3:4),root+7]
  for(let j=0;j<opts.indexOf(answer);j++)notes.push(notes.shift()+12)
  return {prompt:(minor?'Minor':'Major')+' triad position',opts,answer,groups:[notes],hint:['Root','Third','Fifth'][opts.indexOf(answer)]+' in the bass'}
 }
 function read(i){
  const bass=i%2===1,rhythm=i>=6
  const opts=rhythm?['Quarter','Half','Whole']:[...'CDEFGAB']
  const steps=[],beats=[],answer=[]
  let remaining=4
  while(remaining){
   const step=pick([0,1,2,3,4,5,6,7,8].filter(x=>x!==steps.at(-1)))
   const beat=rhythm?pick([1,1,2,2,4].filter(x=>x<=remaining)):1
   steps.push(step);beats.push(beat);remaining-=beat
   answer.push(rhythm?opts[Math.log2(beat)]:opts[((bass?4:2)+step)%7])
  }
  return {prompt:(bass?'Bass':'Treble')+' clef · '+(rhythm?'Enter note values':'Enter note names'),bass,steps,beats,opts,answer:answer.join(' '),hint:rhythm?'Beats · '+beats.join(' + '):'Bottom line · '+(bass?'G':'E')}
 }
 function staff(q){
  let shapes=''
  for(let y=32;y<=80;y+=12)shapes+='<path d="M5 '+y+'h310"/>'
  const clef=q.bass?'<path fill="currentColor" d="M14 78Q46 57 38 39C31 23 10 35 12 47C15 57 27 49 21 43Q18 40 14 44C19 25 43 29 31 57Q26 68 14 78"/><circle cx="46" cy="38" r="2"/><circle cx="46" cy="50" r="2"/>':
  '<path stroke-width="3" d="M18 93C29 106 39 96 35 76L24 25Q22 15 32 5C52 32 7 44 12 66C17 88 51 81 45 62C40 46 15 56 26 72"/><circle cx="20" cy="92" r="4"/>'
  let x=85
  q.steps.forEach((s,i)=>{
   const y=80-6*s,b=q.beats[i],a=x+(s>=4?-7:7)
   shapes+='<ellipse cx="'+x+'" cy="'+y+'" rx="7" ry="5" stroke-width="2.5" fill="'+(b===1?'currentColor':'white')+'" transform="rotate(-18 '+x+' '+y+')"/>'
   if(b!==4)shapes+='<path stroke-width="2" d="M'+a+' '+y+'v'+(s>=4?34:-34)+'"/>'
   x+=56*b
  })
  return '<svg viewBox="0 0 320 110" role="img" aria-label="Four beats of staff notation" style="width:100%;background:white;border-radius:12px"><g stroke="currentColor" fill="none">'+shapes+clef+'<path d="M315 32v48"/></g></svg>'
 }
 const titles=['Ear training','Sight-reading']
 function entry(){return '<button class="outline skillsEntry" onclick="musicianship.open()">Ear &amp; reading exams</button>'}
 function open(){
  if(document.getElementById('harmonyStudio'))return
  stop();endDrone();resetEar();stopLab();endTheory()
  const box=document.createElement('dialog')
  box.id='harmonyStudio';box.dataset.page=location.hash
  box.setAttribute('aria-label','Musicianship exams')
  document.body.append(box)
  box.innerHTML='<div class="hRow"><strong>Musicianship</strong><button>Close</button></div><section></section>'
  box.querySelector('button').onclick=()=>box.close()
  const panel=box.querySelector('section')
  let mode,results,timer,voices=[]
  function quiet(){clearTimeout(timer);voices.forEach(o=>o.stop());voices=[]}
  function play(q){
   quiet()
   voices=q.groups[0].map(n=>tone(n,.95))
   if(q.groups[1])timer=setTimeout(()=>voices.push(tone(q.groups[1][0],.95)),650)
  }
  function button(label,fn,parent=panel){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  function menu(){
   panel.innerHTML='<p>10 questions per exam · 80% to pass</p>'
   titles.forEach((name,i)=>{
    const best=state.skills?.[i]?.best
    panel.insertAdjacentHTML('beforeend','<h2>'+name+'</h2><p>'+(i?'Read four beats in treble and bass clefs. Tap each pitch or duration in order.':'Identify intervals, seventh chords and triad inversions. Replay as needed.')+'</p>')
    button('Start '+name.toLowerCase()+(best==null?'':' · Best '+best+'%'),()=>{mode=i;results=[];question()})
   })
  }
  function question(){
   quiet()
   const i=results.length,q=mode?read(i):ear(i),input=[]
   panel.innerHTML='<small>'+titles[mode]+' · '+(i+1)+' / 10</small><h2>'+q.prompt+'</h2>'+(mode?staff(q):'')
   const output=document.createElement('p'),choices=document.createElement('div')
   output.setAttribute('aria-live','polite')
   choices.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:12px 0'
   panel.append(output,choices)
   function grade(value){
    quiet()
    results.push({...q,value})
    if(results.length===10)finish()
    else question()
   }
   if(!mode){
    const listen=button('Play sound',()=>{
     play(q);listen.textContent='Replay'
     choices.querySelectorAll('button').forEach(b=>b.disabled=false)
    })
    output.before(listen)
    q.opts.forEach(x=>button(x,()=>grade(x),choices).disabled=true)
   }else{
    const update=()=>{
     output.textContent=input.join(' · ')||'Tap your answer below'
     undo.disabled=!input.length
     submit.disabled=!input.length||(i<6&&input.length!==4)
     choices.querySelectorAll('button').forEach(b=>b.disabled=input.length===4)
    }
    q.opts.forEach(x=>button(x,()=>{input.push(x);update()},choices))
    const undo=button('Undo',()=>{input.pop();update()})
    const submit=button('Submit answer',()=>grade(input.join(' ')))
    update()
   }
   box.scrollTop=0
  }
  function finish(){
   const misses=results.filter(q=>q.answer!==q.value),score=100-misses.length*10
   state.skills??={}
   state.skills[mode]={best:Math.max(score,state.skills[mode]?.best||0)}
   save()
   panel.innerHTML='<small>'+titles[mode]+'</small><h2>'+score+'% · '+(score>=80?'Passed':'Keep practising')+'</h2><p>'+(10-misses.length)+' of 10 correct</p>'
   button('Try again',()=>{quiet();results=[];question()})
   button('All exams',()=>{quiet();menu()})
   for(const q of misses){
    const item=document.createElement('div');item.className='sequence'
    item.innerHTML='<b>'+q.prompt+'</b>'+(mode?staff(q):'')+'<p>You chose '+q.value+'<br>Correct · '+q.answer+'</p><small>'+q.hint+'</small>'
    if(!mode)button('Replay',()=>play(q),item)
    panel.append(item)
   }
   box.scrollTop=0
  }
  document.addEventListener('visibilitychange',quiet)
  box.onclose=()=>{quiet();document.removeEventListener('visibilitychange',quiet);box.remove()}
  menu();box.showModal()
 }
 return {open,entry,ear,read,staff}
})()
