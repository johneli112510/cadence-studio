// Each lesson opens a specific lab view. The final two rows are quiz prompts,
// with the correct choice first in storage and shuffled for presentation.
const theoryPath=[
 ['Whole steps and half steps','Adjacent piano keys are a semitone apart, including black keys. A whole step spans two semitones. E to F and B to C have no key between them.','In C major, tap E then F. Compare the distance with C to D.',0,0,0,
 ['Which pair is a half step?','E to F','G to A','C to D'],['Semitones in one whole step?','2','1','3']],
 ['Major scale design','Starting on the tonic, move whole, whole, half, whole, whole, whole, half. Each letter name appears once before the octave.','Choose G major. Find the altered note needed for the last half step.',1,0,0,
 ['Which note is raised in G major?','F♯','C♯','G♯'],['Where is the first half step in major?','3 to 4','2 to 3','4 to 5']],
 ['Natural minor','Natural minor follows whole, half, whole, whole, half, whole, whole. Compared with the same tonic in major, degrees 3, 6 and 7 are lowered.','Play A minor. Change to A major and compare the third note.',0,1,0,
 ['Third degree of A natural minor?','C','C♯','B'],['Which degrees change from parallel major?','3, 6, 7','2, 4, 6','1, 4, 5']],
 ['The circle of fifths','Move clockwise by a perfect fifth. Each step adds one sharp or takes away a flat until the enharmonic boundary. The paired minor key shares the signature.','Start at C and move twice clockwise. Select natural minor to hear the relative minor.',2,0,0,
 ['Two clockwise steps from C major?','D major','B♭ major','G major'],['Relative minor of D major?','B minor','D minor','F minor']],
 ['Fixed do','In this fixed-do convention, note letters keep their syllables. C is Do, D Re, E Mi, F Fa, G Sol, A La and B Ti. Accidentals are shown beside the syllable.','Choose F major and fixed do. Say each syllable before tapping it.',11,0,0,
 ['Fixed do for F?','Fa','Do','Sol'],['Fixed do for the tonic of G major?','Sol','Do','Re']],
 ['Movable do','In movable do, the tonic is Do in every major key. Sing the steps Do Re Mi Fa Sol La Ti Do. Transpose the tonic while keeping the syllable order.','Compare the first three notes in G and D major using movable do.',1,0,0,
 ['Movable Do in D major?','D','C','G'],['In G major, what is Mi?','B','E','A']],
 ['Do-based minor','Keep Do on the minor tonic. Lower Mi to Me, La to Le and Ti to Te for natural minor. The second, fourth and fifth keep their major syllables.','In E minor sing Do Re Me and back. Check your third against the keyboard tones.',1,1,0,
 ['Degree three in do-based natural minor?','Me','Mi','Te'],['Which note is Me in E minor?','G','G♯','F♯']],
 ['Hearing intervals','Count letter names inclusively to find the interval number. A major third spans four semitones, a minor third three, a perfect fourth five and a perfect fifth seven.','Play degrees 1 and 3 separately, then 1 and 5. Try the listening challenge.',0,0,0,
 ['Semitones in a perfect fifth?','7','5','6'],['C up to E♭ is a…','Minor third','Major third','Perfect fourth']],
 ['Building triads','Stack alternate scale notes to build a triad. A major triad has four semitones then three. A minor triad reverses those distances.','Choose I in C major. Compare the block chord and its broken notes.',0,0,0,
 ['Root-position C major?','C E G','C E♭ G','C F G'],['Third of a minor triad above its root?','3 semitones','4 semitones','5 semitones']],
 ['Diminished triads','Two stacked minor thirds form a diminished triad. Its outer interval spans six semitones. The seventh degree of major carries this chord.','Hear vii° in C major. Compare the distance between its outer notes with those of V.',0,0,6,
 ['Quality of B D F?','Diminished','Minor','Major'],['Diminished fifth in semitones?','6','7','8']],
 ['First inversion','Inversion describes the lowest note. When the chord third is in the bass, the chord is in first inversion and carries the figure 6. The root keeps its Roman numeral.','Choose I in C major. Move to first inversion and listen to the bass E.',0,0,0,
 ['Bass of C major in first inversion?','E','C','G'],['Roman figure for first inversion?','6','6/4','7']],
 ['Second inversion','With the fifth in the bass, a triad is in second inversion. The other chord tones form a fourth and sixth above the bass.','Choose I in G major. Compare root position with second inversion and sing the new bass.',1,0,0,
 ['Bass of G major in second inversion?','D','G','B'],['Which order is C major in second inversion?','G C E','E G C','C G E']],
 ['Roman numerals','Numerals name the scale degree of the root. Uppercase indicates major, lowercase minor, and ° diminished. In major the order is I ii iii IV V vi vii°.','Choose D major. Tap ii, V and I in turn. Read the chord names before listening.',2,0,1,
 ['What is ii in D major?','E minor','E major','F♯ minor'],['What is V in D major?','A major','G major','A minor']],
 ['Harmonic function','Tonic feels settled. Predominants such as ii and IV prepare the dominant V, which often points home. Follow the bass while listening to each function.','Build I, IV, V and I in F major. Play the progression and identify the return.',11,0,3,
 ['Which chord often prepares V?','ii','I in isolation','V itself'],['IV in F major?','B♭ major','C major','B major']],
 ['Minor-key harmony','The fifth triad in natural minor is minor. Raising scale degree seven makes its third major, creating a stronger leading tone. This lab shows the natural form.','Compare v in A natural minor with V in A major. Listen for G changing to G♯.',0,1,4,
 ['Natural minor v in A minor?','E minor','E major','D minor'],['Which note turns that chord into major?','G♯','F♯','C♯']],
 ['Cadences by ear','An authentic cadence moves from V to I. A plagal cadence moves from IV to I. In a deceptive V to vi, the bass moves to degree six instead of resolving to the tonic.','Try V–I, IV–I and V–vi in C major. Sing just the bass notes and identify where each pair lands.',0,0,4,
 ['In C major, G major to A minor suggests…','Deceptive','Plagal','Authentic'],['Which pair is plagal in major?','IV to I','V to I','V to vi']]
]
const fifthKeys='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' ')
const fifthMinors='A E B F♯ C♯ G♯ D♯ B♭ F C G D'.split(' ')
function harmonyData(index,minor,fixed){
 const root=(index*7+(minor?9:0))%12
 const notes=keyData(root,minor,(minor?fifthMinors:fifthKeys)[index])
 const syllables=(minor?'Do Re Me Fa Sol Le Te':'Do Re Mi Fa Sol La Ti').split(' ')
 const roman=(minor?'i ii° III iv v VI VII':'I ii iii IV V vi vii°').split(' ')
 for(const [i,n] of notes.entries()){
  n.syl=fixed?['Do','Re','Mi','Fa','Sol','La','Ti']['CDEFGAB'.indexOf(n.name[0])]+n.name.slice(1):syllables[i%7]
  if(root>5)n.midi-=12
 }
 function triad(d,inv){
  const tones=[0,2,4].map(k=>({...notes[d+k]}))
  for(let i=0;i<inv;i++){
   const bass=tones.shift();bass.midi+=12;tones.push(bass)
  }
  const quality=roman[d].includes('°')?'diminished':roman[d]===roman[d].toLowerCase()?'minor':'major'
  const symbol=roman[d]+['','⁶','⁶⁴'][inv]
  return {tones,symbol,label:notes[d].name+' '+quality+(inv?' / '+tones[0].name:'')}
 }
 return {notes:notes.slice(0,8),roman,triad}
}
function theoryCount(){return theoryPath.filter((_,i)=>state.theory?.[i]?.best===100).length}
function theoryEntry(){
 return '<button class="outline theoryEntry" onclick="theoryStudio()">Theory, harmony &amp; solfège · '+theoryCount()+' / 16</button>'
}
window.theoryStudio=function(){
 if(document.getElementById('harmonyStudio'))return
 stop();endDrone();resetEar();stopLab();endTheory()
 const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e}
 const btn=(t,fn)=>{const n=el('button',t);n.type='button';n.onclick=fn;return n}
 function select(title,items,value){
  const n=el('select');n.setAttribute('aria-label',title)
  items.forEach((x,i)=>n.add(new Option(x,i)));n.selectedIndex=value;return n
 }
 const box=el('dialog'),bar=el('div','','hRow'),body=el('div')
 box.id='harmonyStudio';box.dataset.page=location.hash;box.setAttribute('aria-label','Theory studio')
 bar.append(el('strong','Theory studio'),btn('Close',()=>box.close()))
 box.append(bar,body);document.body.append(box);box.showModal()
 const tracks=['Foundations','Solfège','Triads','Harmony']
 let page=0,index=0,degree=0,minor=0,fixed=false,inversion=0,timer,sounds=[],progression=[]
 function quiet(){
  clearTimeout(timer);sounds.forEach(o=>o.stop());sounds=[]
  box.querySelectorAll('.sounding').forEach(n=>n.classList.remove('sounding'))
 }
 function play(groups,buttons=[],delay=600){
  quiet();let i=0
  function next(){
   buttons.forEach(b=>b.classList.remove('sounding'))
   if(i===groups.length)return
   buttons[i]?.classList.add('sounding')
   sounds=groups[i++].map(m=>tone(m,delay*.00094))
   timer=setTimeout(next,delay)
  }
  next()
 }
 function home(){
  quiet();body.replaceChildren(el('h2','Theory, harmony & solfège'),el('p',theoryCount()+' of 16 lessons complete · Answer both questions correctly to finish each lesson.'))
  const first=theoryPath.findIndex((_,i)=>state.theory?.[i]?.best!==100)
  if(first>=0)body.append(btn('Continue · '+theoryPath[first][0],()=>lesson(first)))
  body.append(btn('Listening practice',()=>ear()))
  tracks.forEach((title,t)=>{
   const details=el('details');details.open=t===Math.floor(first/4)
   details.append(el('summary',(t+1)+' · '+title))
   for(let i=t*4;i<t*4+4;i++){
    const best=state.theory?.[i]?.best
    details.append(btn((best===100?'✓ ':i+1+'. ')+theoryPath[i][0]+(best!==undefined&&best<100?' · '+best+'%':''),()=>lesson(i)))
   }
   body.append(details)
  })
  box.scrollTop=0
 }
 function lesson(i){
  quiet();page=i
  const [title,text,task,key,mode,d]=theoryPath[i]
  index=key;degree=d;minor=mode;fixed=i===4;inversion=0;progression=[]
  const lab=el('div')
  body.replaceChildren(btn('← Course',home),el('small',tracks[i>>2]+' · '+(i+1)+' / 16'),el('h2',title),el('p',text),el('p',task,'task'),lab)
  function draw(){
   quiet()
   const {notes,roman,triad}=harmonyData(index,minor,fixed)
   const modeSelect=select('Scale',['Major','Natural minor'],minor),sol=select('Solfège',['Movable do','Fixed do'],+fixed)
   modeSelect.onchange=()=>{minor=modeSelect.selectedIndex;progression=[];draw()}
   sol.onchange=()=>{fixed=!!sol.selectedIndex;draw()}
   const row=el('div','','hRow');row.append(modeSelect,sol)
   const ring=el('div','','fifths')
   const sig=index<=6?index:index-12
   const center=el('div',(minor?fifthMinors:fifthKeys)[index]+(minor?' minor':' major')+'\n'+(!sig?'No sharps or flats':Math.abs(sig)+(sig>0?' sharps':' flats')).replace(/^1 (sharp|flat)s$/,'1 $1'))
   ring.append(center)
   fifthKeys.forEach((key,n)=>{
    const angle=n*Math.PI/6
    const b=btn('',()=>{index=n;progression=[];draw();play([[harmonyData(index,minor,fixed).notes[0].midi]])})
    b.append(el('b',key),el('span',fifthMinors[n]+'m'))
    b.style.left=50+41*Math.sin(angle)+'%';b.style.top=50-41*Math.cos(angle)+'%'
    b.setAttribute('aria-pressed',String(n===index));ring.append(b)
   })
   const scale=el('div','','hNotes')
   const pitches=notes.map(n=>{
    const b=btn('',()=>play([[n.midi]],[b]));b.append(el('b',n.name),el('span',n.syl));scale.append(b);return b
   })
   const chords=el('div','','hChords')
   roman.forEach((symbol,n)=>{
    const b=btn(symbol,()=>{degree=n;draw();play([triad(n,inversion).tones.map(x=>x.midi)],[],1200)})
    b.setAttribute('aria-pressed',String(n===degree));chords.append(b)
   })
   const inv=select('Inversion',['Root position','First inversion','Second inversion'],inversion)
   inv.onchange=()=>{inversion=inv.selectedIndex;draw()}
   const current=triad(degree,inversion),sequence=el('div','','sequence')
   function update(){
    sequence.replaceChildren()
    if(!progression.length)return
    const items=progression.map(([d,v])=>triad(d,v))
    const labels=items.map((x,j)=>{
     const b=btn(x.symbol,()=>play([x.tones.map(n=>n.midi)],[],1100));b.title=x.label;sequence.append(b);return b
    })
    sequence.append(el('p',items.map(x=>x.label).join(' → ')),btn('Play progression',()=>play(items.map(x=>x.tones.map(n=>n.midi)),labels,950)),btn('Undo',()=>{quiet();progression.pop();update();add.disabled=false}))
   }
   const add=btn('Add chord',()=>{progression.push([degree,inversion]);add.disabled=progression.length>=8;update()})
   add.disabled=progression.length>=8;update()
   lab.replaceChildren(el('h3','Circle of fifths'),row,ring,scale,btn('Play scale',()=>play(notes.map(n=>[n.midi]),pitches)),btn('Stop',quiet),
    el('h3','Build a triad'),chords,inv,el('p',current.symbol+' · '+current.label+' · '+current.tones.map(n=>n.name).join(' – ')),
    btn('Together',()=>play([current.tones.map(n=>n.midi)],[],1250)),btn('Broken',()=>play(current.tones.map(n=>[n.midi]))),add,sequence)
  }
  draw()
  body.append(btn('Listening practice',()=>ear(i)),btn('Take quiz',()=>quiz(i)))
  box.scrollTop=0
 }
 function answers(list,fn){
  const group=el('div','','choices')
  const options=[...list]
  for(let j=options.length-1;j>0;j--){
   const k=Math.floor(Math.random()*(j+1));[options[j],options[k]]=[options[k],options[j]]
  }
  for(const value of options)group.append(btn(value,()=>{
   for(const b of group.children)b.disabled=true
   fn(value)
  }))
  body.append(group)
 }
 function quiz(i){
  quiet();let points=0
  function step(j){
   const [prompt,...choices]=theoryPath[i][6+j]
   body.replaceChildren(btn('← Lesson',()=>lesson(i)),el('small','Question '+(j+1)+' of 2'),el('h2',prompt))
   answers(choices,value=>{
    const correct=value===choices[0]
    if(correct)points+=50
    body.append(el('p',correct?'Correct.':'Correct answer · '+choices[0]))
    if(j===0)body.append(btn('Next question',()=>step(1)))
    else{
     state.theory??={};const item=state.theory[i]??={}
     item.best=Math.max(item.best||0,points);save()
     body.append(el('strong',points+'% · Best '+item.best+'%'),el('br'),btn('Try again',()=>quiz(i)),btn('Course',home))
     if(points===100&&i<15)body.append(btn('Next lesson',()=>lesson(i+1)))
    }
   })
   box.scrollTop=0
  }
  step(0)
 }
 function ear(back,type=0){
  quiet()
  const mode=select('Listening exercise',['Intervals','Triad quality','Inversions'],type)
  mode.onchange=()=>ear(back,mode.selectedIndex)
  const groups=[[[0,3],[0,4],[0,5],[0,7]],[[0,4,7],[0,3,7],[0,3,6]],[[0,4,7],[4,7,12],[7,12,16]]][type]
  const names=[['Minor third','Major third','Perfect fourth','Perfect fifth'],['Major','Minor','Diminished'],['Root position','First inversion','Second inversion']][type]
  const n=Math.floor(Math.random()*groups.length),root=53+Math.floor(Math.random()*10),notes=groups[n].map(x=>root+x)
  const replay=()=>play(type?[notes]:notes.map(m=>[m]),[],type?1500:750)
  body.replaceChildren(btn('← Back',()=>back===undefined?home():lesson(back)),el('h2','Listening practice'),mode,btn('Play sound',replay))
  answers(names,value=>{
   body.append(el('p',(value===names[n]?'Correct · ':'Answer · ')+names[n]+' · '+notes.map(nameOf).join(' – ')),btn('New example',()=>ear(back,type)))
  })
  box.scrollTop=0
 }
 const hide=()=>{if(document.hidden)quiet()}
 document.addEventListener('visibilitychange',hide)
 box.onclose=()=>{quiet();document.removeEventListener('visibilitychange',hide);box.remove();document.querySelectorAll('.theoryEntry').forEach(e=>e.outerHTML=theoryEntry())}
 home()
}
