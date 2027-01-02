// One bar per study. Pitched staff positions here represent kit surfaces.
// R/L encode the principal strokes. Small grace strokes are demonstrated only.
const drumStudies=[
 ['Quarter pulse',1,'RLRL'],
 ['Alternating eighths',2,'RLRLRLRL'],
 ['Kick and backbeat',1,'K S K S'],
 ['Rock groove',2,'KH H SH H KH H SH H'],
 ['Offbeat kick',2,'KH H SH KH H KH SH H'],
 ['Two-beat fill',2,'KH H SH H S S T F'],
 ['Left lead',2,'LRLRLRLR'],
 ['Double strokes',2,'RRLLRRLL'],
 ['Moving accents',4,'RLRLRLRLRLRLRLRL',[0,5,10,15]],
 ['Closed hat',1,'H HS H HS'],
 ['Pickup',2,'KH H SH H KH H S S'],
 ['Single paradiddle',4,'RLRRLRLLRLRRLRLL',[0,4,8,12]],
 ['Double paradiddle',3,'RLRLRRLRLRLL',[0,6]],
 ['Alternating flams',1,'RLRL',[],1],
 ['Drag preparation',1,'RLRL',[],2],
 ['Five-stroke roll',4,'RRLLR---LLRRL---',[4,12]],
 ['Six-stroke roll',3,'RLLRRLRLLRRL',[0,5,6,11]],
 ['Ghost notes',2,'KH sH SH H KH sH SH H'],
 ['Open hat',2,'KH H SH O KH H SH O'],
 ['Triplets',3,'RLRLRLRLRLRL',[0,3,6,9]],
 ['Shuffle',3,'KH - H SH - H KH - H SH - H'],
 ['Swing ride',3,'I - - I - I I - - I - I'],
 ['Snare response',3,'I - S I - I I S - I - I'],
 ['Quiet bass',3,'Ik - - Ik - I Ik - - Ik - I'],
 ['Three over two',3,'KS - S K S - KS - S K S -'],
 ['Delayed snare',4,'KH - H - H S H - KH - H - SH - H -'],
 ['Linear four',4,'H S K T H S K T H S K T H S K T'],
 ['Inverted paradiddle',4,'RLLRLRRLRLLRLRRL',[0,4,8,12]],
 ['Flam accent',3,'RLRLRLRLRLRL',[0,3,6,9],1],
 ['Five beats · 3 + 2',2,'RLRLRLRLRL',[0,6]],
 ['Seven eighths · 2 + 2 + 3',2,'RLRLRLR',[0,2,4]],
 ['Across the kit',2,'S T S S F S F F',[0,4]],
 ['Cymbal balance',2,'CK H SH H KH H SH H'],
 ['Four-part fill',4,'S S S S T T T T F F F F S T F K'],
 ['Space and return',2,'K - S - K K S -'],
 ['Paradiddle-diddle',3,'RLRRLLRLRRLL',[0,6]],
 ['Flam taps',2,'RRLLRRLL',[0,2,4,6],1],
 ['Drag paradiddle',4,'RLRRLRLLRLRRLRLL',[0,4,8,12],2],
 ['Nine-stroke roll',4,'RRLLRRLLR---R---',[8,12]],
 ['Ride against kick',4,'IK - H K IS - H - I K H - IS - HK -'],

]
const drumLinks=[0,1,2,3,4,5,6,7,8,9,10,3,11,12,13,14,15,16,17,4,18,19,20,5,21,22,23,24,25,26,27,28,14,29,30,20,31,9,19,34,8,32,0,34,32,33,5,3]
const drumLabels={H:'Hi-hat',O:'Open hat',C:'Crash',I:'Ride',T:'Rack tom',F:'Floor tom',S:'Snare',K:'Kick'}
function drumBar(index){
 const [title,div,pattern,accent=[],grace=0]=drumStudies[index]
 const cells=pattern.includes(' ')?pattern.split(' '):[...pattern]
 const steps=cells.map((cell,i)=>{
  const hand=/^[RL]$/.test(cell)?cell:''
  return {hand,pads:hand?['S']:cell==='-'?[]:[...cell.toUpperCase()],soft:cell.includes('s')?'S':cell.includes('k')?'K':'',accent:accent.includes(i),grace:!accent.length||accent.includes(i)?grace:0}
 })
 const seven=steps.length===7
 return {title,steps,div,beats:seven?7:steps.length/div,unit:seven?1:div,meter:seven?8:4}
}
function drumMark(expected,hits,windowMs){
 const left=expected.slice(),errors=[]
 for(const tap of hits){
  let best=-1,diff=Infinity
  left.forEach((goal,i)=>{
   const d=Math.abs(tap.at-goal.at)
   if(goal.pad===tap.pad&&d<diff&&d<=windowMs){best=i;diff=d}
  })
  if(best>=0)errors.push(tap.at-left.splice(best,1)[0].at)
 }
 const extra=hits.length-errors.length
 const mean=errors.length?Math.round(errors.reduce((a,b)=>a+b,0)/errors.length):null
 return {score:Math.round(100*errors.length/(expected.length+extra)),correct:errors.length,missed:left.length,extra,mean}
}
window.drumStudio=function(lesson=-1){
 if(!available(5)||document.getElementById('drumStudio'))return
 stop();endDrone();endTheory();resetEar();stopLab()
 const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e}
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=fn;return b}
 const box=el('dialog'),top=el('div','','dsRow'),controls=el('div','','dsRow'),actions=el('div','','dsRow')
 box.id='drumStudio';box.dataset.page=location.hash;box.setAttribute('aria-label','Drum studio')
 const pick=el('select'),speed=el('select'),click=el('input'),label=el('label','Click '),score=el('div','','dsScore')
 const status=el('div','','dsStatus'),pads=el('div','','dsPads'),help=el('details')
 status.setAttribute('role','status')
 pick.setAttribute('aria-label','Study');speed.setAttribute('aria-label','Tempo')
 drumStudies.forEach(([title],i)=>pick.add(new Option(title,i)))
 pick.selectedIndex=drumLinks[lesson]??3
 for(const n of [40,50,60,72,80,90,100,110,120,140,160])speed.add(new Option(n+' bpm',n,false,n===72))
 click.type='checkbox';click.checked=true;label.append(click)
 top.append(el('strong','Drum studio'),btn('Close',()=>box.close()))
 controls.append(pick,speed,label)
 const listen=btn('Listen',()=>start('demo')),practice=btn('Your turn',()=>start('test')),metroBtn=btn('Metronome',()=>start('metro')),halt=btn('Stop',()=>reset())
 actions.append(listen,practice,metroBtn,halt)
 help.append(el('summary','How to read and play'),el('p','Read from left to right. R and L suggest hands on the snare. > marks an accent. Small strokes before a note are played for you in the demo. Parentheses indicate a quiet hit. X heads are cymbals. Stacked notes sound together.'),el('p','Your turn starts after one bar of clicks. Play one bar on the pads. Match the instrument and timing of each main hit. Extra taps lower your score. Hand choice, volume and grace notes are not graded. Use device speakers or wired headphones for lower latency.'))
 box.append(top)
 if(lesson>=0)box.append(el('small',courses[5][lesson][0]))
 box.append(controls,score,actions,status,pads,help)
 proStudio.mount(box,5);document.body.append(box);box.showModal()
 let study,mode='',origin,beat,slot,frame,interval,epoch=0,noise,goals=[],hits=[],last=-999,lit=new Map()
 const sources=new Set(),buttons={}
 function sound(k,t,scale=1){
  const key={K:36,S:38,H:42,O:46,C:49,I:51,T:47,F:41}[k]
  const sampled=key&&proStudio.play(5,key,1,scale,bus,t,v=>sources.delete(v))
  if(sampled){sources.add(sampled);return}
  const drum={K:[155,48,.42],T:[255,145,.32],F:[175,87,.42],S:[276,174,.15],M:[1160,1160,.065],m:[840,840,.055]}[k]
  function route(src,output,amount,life){
   const gain=ctx.createGain()
   gain.gain.setValueAtTime(amount*scale,t);gain.gain.exponentialRampToValueAtTime(.00001,t+life)
   output.connect(gain);gain.connect(bus);src.start(t);src.stop(t+life);sources.add(src)
   src.onended=()=>sources.delete(src)
  }
  if(drum){
   const osc=ctx.createOscillator()
   osc.frequency.setValueAtTime(drum[0],t);osc.frequency.exponentialRampToValueAtTime(drum[1],t+.06)
   route(osc,osc,k==='K'?.48:k==='S'?.17:.25,drum[2])
  }
  if('SHOIC'.includes(k)){
   if(!noise||noise.sampleRate!==ctx.sampleRate){
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.6),ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   src.buffer=noise;filter.type=k==='S'||k==='I'?'bandpass':'highpass'
   filter.frequency.value={H:7200,O:6200,I:4700,C:3200,S:2100}[k]
   filter.Q.value=k==='I'?3.4:.75
   src.connect(filter)
   route(src,filter,k==='S'?.39:.19,{H:.09,O:.52,I:.84,C:1.48,S:.23}[k])
  }
 }
 function flash(k){
  clearTimeout(lit.get(k));buttons[k].classList.add('lit')
  lit.set(k,setTimeout(()=>buttons[k].classList.remove('lit'),110))
 }
 function tap(k){
  audio()
  const t=ctx.currentTime
  sound(k,t);flash(k)
  if(mode==='test'&&t>=origin-slot*.45&&t<origin+study.steps.length*slot)hits.push({pad:k,at:(t-origin)*1000})
 }
 for(const k of ['C','I','H','O','T','F','S','K']){
  const b=btn(drumLabels[k],e=>{if(!e.detail&&!e.pointerType)tap(k)})
  b.dataset.pad=k;b.onpointerdown=e=>{if(e.button===0){e.preventDefault();tap(k)}}
  b.oncontextmenu=()=>false;buttons[k]=b;pads.append(b)
 }
 function reset(){
  clearTimeout(timerEnd);epoch++;mode='';cancelAnimationFrame(frame);clearInterval(interval)
  for(const s of sources)try{s.stop()}catch{}
  sources.clear();score.querySelectorAll('.now').forEach(e=>e.classList.remove('now'))
  status.textContent='Tap the kit or listen to the study.'
  for(const b of [pick,speed,click,listen,practice,metroBtn])b.disabled=false
  halt.hidden=true
 }
 function render(){
  reset();study=drumBar(pick.selectedIndex)
  const {steps,div,beats,unit,meter}=study
  const width=60+steps.length*38,y={C:25,H:35,O:35,I:45,T:55,S:65,F:75,K:85}
  let svg='<svg role="img" aria-label="Drum notation" viewBox="0 0 '+width+' 143">'
  const path=(d,w=1)=>'<path d="'+d+'" stroke="currentColor" stroke-width="'+w+'" fill="none"/>'
  const txt=(x,y,t)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'">'+t+'</text>'
  for(let j=0;j<5;j++)svg+=path('M4 '+(50+10*j)+'H'+(width-4))
  svg+=path('M12 59v22M20 59v22',4)+txt(36,66,beats)+txt(36,84,meter)+path('M'+(width-5)+' 50v40',2)
  steps.forEach((s,i)=>{
   const x=64+i*38,count=meter===8?i+1:i%div===0?i/div+1:div===4?['','e','+','a'][i%4]:div===3?['','trip','let'][i%3]:'+'
   svg+='<g data-col="'+i+'"><rect x="'+(x-18)+'" y="2" width="36" height="137" rx="6"/>'
   if(!s.pads.length){
    svg+=path('M'+(x+4)+' 61l-6 18',1.8)
    for(let j=0;j<(div===4?2:1);j++)svg+='<circle cx="'+(x-1-j*2)+'" cy="'+(63+j*6)+'" r="2.5"/>'+path('M'+(x-1-j*2)+' '+(65+j*6)+'l5 -3')
   }
   for(const k of s.pads){
    const h=y[k]
    if('CHOI'.includes(k))svg+=path('M'+(x-5)+' '+(h-5)+'l10 10m-10 0l10 -10',2)
    else svg+='<ellipse cx="'+x+'" cy="'+h+'" rx="6" ry="4" transform="rotate(-18 '+x+' '+h+')"/>'
    if(s.soft===k)svg+=txt(x,h+5,'(   )'.replace('   ','  '))
    if(k==='O')svg+='<circle cx="'+x+'" cy="24" r="3" stroke="currentColor" fill="none"/>'
   }
   if(s.pads.length)svg+=path('M'+(x+5)+' '+Math.max(...s.pads.map(k=>y[k]))+'V17',1.7)
   if(s.grace)for(let j=0;j<s.grace;j++)svg+='<circle cx="'+(x-10-j*6)+'" cy="64" r="2.6"/>'+path('M'+(x-8-j*6)+' 64v-14l4 5')
   if(s.accent)svg+=txt(x,12,'&gt;')
   svg+=txt(x,112,s.hand||s.pads.join('')||'–')+txt(x,132,count)+'</g>'
   const group=meter===8?(i<4?2:3):div
   const first=meter===8?(i<2?0:i<4?2:4):i-i%unit
   if(div>=2&&s.pads.length){
    const right=i<first+group-1&&steps[i+1]?.pads.length
    const left=i>first&&steps[i-1]?.pads.length
    if(right||!left)svg+=path('M'+(x+5)+' 17h'+(right?38:10),4)+(div===4?path('M'+(x+5)+' 23h'+(right?38:10),4):'')
   }
   if(div===3&&i%3===1)svg+=txt(x+16,12,'3')
  })
  score.innerHTML=svg+'</svg>'
  score.querySelector('svg').style.minWidth=Math.max(280,steps.length*32+52)+'px'
  score.scrollLeft=0
  help.querySelector('summary').textContent='Guide · '+[...new Set(steps.flatMap(s=>s.pads))].map(k=>k+' '+drumLabels[k]).join(' · ')
 }
 function finish(){
  const r=drumMark(goals,hits,Math.min(130,slot*440));reset()
  status.textContent=r.score+'% · '+r.correct+' correct · '+r.missed+' missed · '+r.extra+' extra'+(r.mean===null?'':Math.abs(r.mean)<14?' · On time':' · '+Math.abs(r.mean)+' ms '+(r.mean>0?'late':'early'))
 }
 function animate(){
  if(!mode)return
  const elapsed=ctx.currentTime-origin,index=Math.floor(elapsed/slot)
  if(index!==last){
   last=index
   if(index<0)status.textContent='Count in · '+Math.min(study.beats,Math.ceil(-elapsed/beat))
   else if(mode==='metro')status.textContent='Beat '+(Math.floor(elapsed/beat)%study.beats+1)+' / '+study.beats
   else if(index>=study.steps.length){if(mode==='test')finish();else reset();return}
   else{
    score.querySelector('.now')?.classList.remove('now')
    const col=score.querySelector('[data-col="'+index+'"]')
    col.classList.add('now')
    if(score.scrollWidth>score.clientWidth)score.scrollLeft=col.getBoundingClientRect().left-score.getBoundingClientRect().left+score.scrollLeft-score.clientWidth*.4
    if(mode==='demo')study.steps[index].pads.forEach(flash)
    status.textContent=(mode==='demo'?'Listen':'Play')+' · '+(study.steps[index].pads.map(k=>drumLabels[k]).join(' + ')||'Rest')
   }
  }
  frame=requestAnimationFrame(animate)
 }
 async function start(which){
  reset();const ticket=epoch
  audio();if(ctx.state!=='running')await ctx.resume()
  if(ticket!==epoch||!box.open)return
  mode=which;last=-999;hits=[];goals=[];score.scrollLeft=0
  for(const b of [pick,speed,click,listen,practice,metroBtn])b.disabled=true
  halt.hidden=false;beat=60/Number(speed.value);slot=beat/study.unit
  const t=ctx.currentTime+.13
  origin=t+(mode==='test'?study.beats*beat:0)
  if(mode==='metro'){
   let n=0
   const schedule=()=>{while(t+n*beat<ctx.currentTime+.25){sound(n%study.beats?'m':'M',t+n*beat);n++}}
   schedule();interval=setInterval(schedule,60)
  }else{
   for(let b=0;b<study.beats;b++){
    if(mode==='test')sound(b?'m':'M',t+b*beat)
    if(click.checked)sound(b?'m':'M',origin+b*beat,.6)
   }
   study.steps.forEach((s,i)=>{
    const time=origin+i*slot
    if(mode==='demo')for(let n=1;n<=s.grace;n++)sound('S',time-n*.029,.28)
    for(const k of s.pads){
     if(mode==='demo')sound(k,time,s.soft===k?.24:s.accent?1.35:.88)
     goals.push({pad:k,at:i*slot*1000})
    }
   })
   if(mode==='test')timerEnd=setTimeout(()=>{if(ticket===epoch&&mode==='test')finish()},(origin-t+study.steps.length*slot+.22)*1000)
  }
  animate()
 }
 let timerEnd
 pick.onchange=render
 const hide=()=>{if(document.hidden)reset()}
 document.addEventListener('visibilitychange',hide)
 box.onclose=()=>{reset();clearTimeout(timerEnd);document.removeEventListener('visibilitychange',hide);box.remove()}
 render()
}
