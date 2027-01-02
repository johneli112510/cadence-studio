function practiceCourse(c,id){
 const instrument=courseNames[c],slot=c+4,subtitle=['Alto clef','Bass clef','High G tuning','E-flat transposition','Soprano in C'][c-7]
 if(id===undefined){
  main.innerHTML=`<div class=lesson><button class=back onclick="go('lessons')">← All courses</button><h1>${instrument}</h1><p>${count(c)} of 48 lessons complete · ${subtitle}</p>${mainStudio.button(c)}${termLink(c)}${listing(c)}${scoreLink()}</div>`
  return
 }
 state.last=id;state.started=true;save()
 const i=lessonIndex(id),[title,page,task,check]=courses[c][i]
 main.innerHTML=`<div class=lesson><button class=back onclick="go('course/${c}')">← ${instrument} lessons</button><br>
 <small>${instrument} · Semester ${1+Math.floor(i/12)} · Lesson ${i+1} of 48</small><h1>${title}</h1>
 <p>${task}</p>${mainStudio.button(c,id)}
 ${bookAllowed(slot)?`<button id=stringBook class=ref><div>${titles[slot]}<br><small>Open PDF · Page ${page}</small></div>›</button><p role=status id=stringStatus></p>`:''}
 <div class=panel>${instrumentTools(c)}
 <p id=playedPitch aria-live=polite>Reference pitch · A4 = 440 Hz</p><button onclick="tool(0)">Metronome · <span id=tempoText>${state.bpm}</span> BPM</button></div>
 <div class=panel><h2>Check your playing</h2><p>${check}</p>
 <label>Practice notes<textarea style="width:100%" maxlength=2000 id=bowNotes></textarea></label>
 <button class=primary onclick="complete(${id})">${state.done[id]?'✓ Completed · Reopen':'Mark complete'}</button>
 ${i?`<button onclick="go('lesson/${id-1}')">Previous</button>`:''}
 ${i<47?`<button onclick="go('lesson/${id+1}')">Next lesson →</button>`:'<button onclick="go(&quot;progress&quot;)">View progress</button>'}</div></div>`
 const notes=$('#bowNotes'),link=$('#stringBook')
 notes.value=state.notes[id]||''
 notes.oninput=()=>{state.notes[id]=notes.value;save()}
 if(link)link.onclick=async()=>{
  stop()
  const key=slot+'-'+page
  return readPage(key,()=>{if(link.isConnected)$('#stringStatus').textContent=catalogError?'Books could not load. Please retry.':'The book is not available yet. You can still practice below.'})
 }
}

function instrumentTools(c){
 if(c===9)return ukuleleTools()
 if(c>=10)return windTools(c)
 const viola=c===7
 const offsets=viola?[0,2,3,4,5,7]:[0,2,3,4,5]
 const fingers=viola?['Open','1','Low 2','High 2','3','4']:['Open','1','2','3','4']
 const tuning=viola?[69,62,55,48]:[57,50,43,36]
 return `<h2>First position</h2><p>Tap a note to hear it. Each row starts on an open string. Numbers show the left-hand finger.</p>
 <div id=pitchGrid style="display:grid;grid-template-columns:repeat(${offsets.length},minmax(0,1fr));gap:3px;text-align:center">
 ${fingers.map(f=>'<b style="font-size:12px">'+f+'</b>').join('')}
 ${tuning.map(m=>offsets.map((n,j)=>`<button style="min-height:44px;padding:0;font-size:13px;margin:0" class="${j?'outline':'primary'}" aria-label="${nameOf(m)} string, ${fingers[j]}, ${nameOf(m+n)}" onclick="stop();voice=instrumentTone(${c},${m+n},1.3);$('#playedPitch').textContent=this.getAttribute('aria-label')">${nameOf(m+n)}</button>`).join('')).join('')}</div>
`
}

const ukeOpen=[67,60,64,69]
const ukeShapes={C:'0003',F:'2010',G:'0232',G7:'0212',Am:'2000',A:'2100',A7:'0100',Dm:'2210',D:'2220',Em:'0432',F7:'2313'}
function ukuleleTools(){
 return `<h2>Ukulele fretboard</h2><p>Tap a fret to hear its pitch. Rows run from string 4 to 1 in high G tuning. Choose a chord to highlight its shape.</p>
 <div id=pitchGrid style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;text-align:center">
 ${['Open',1,2,3,4].map(x=>'<b>'+x+'</b>').join('')}
 ${ukeOpen.map((m,j)=>seq(5).map(n=>`<button style="min-height:44px;margin:0;padding:0" class=outline aria-label="String ${4-j}, fret ${n}, ${nameOf(m+n)}" onclick="stop();voice=instrumentTone(9,${m+n},1);$('#playedPitch').textContent=this.getAttribute('aria-label')">${nameOf(m+n)}</button>`).join('')).join('')}</div>
 <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:12px">${Object.keys(ukeShapes).map(k=>`<button class=outline style="min-width:44px;min-height:44px" onclick="playShape('${k}')">${k}</button>`).join('')}</div>`
}
let chordVoices=[]
function playShape(key){
 stop()
 const shape=ukeShapes[key]
 const cells=$('#pitchGrid').querySelectorAll('button')
 cells.forEach((b,i)=>b.className=i%5===Number(shape[Math.floor(i/5)])?'primary':'outline')
 chordVoices=ukeOpen.map((n,i)=>instrumentTone(9,n+Number(shape[i]),1.2))
 $('#playedPitch').textContent=key+' · Frets from G to A · '+[...shape].join(' – ')
}
// Written C4 sounds as Eb3 on alto sax. Soprano recorder sounds an octave higher.
const concertPitch=(c,m)=>m+(c===10?-9:12)
const recorderHoles={60:'T1234567',62:'T123456',64:'T12345',65:'T123467',67:'T123',69:'T12',71:'T1',72:'T2',74:'2'}
function windTools(c){
 const sax=c===10
 return `<h2>${sax?'Alto saxophone · E♭':'Soprano recorder'}</h2>
 <p>${sax?'Choose a written pitch to hear its concert sound, nine semitones lower.':'Tap a written note to hear it one octave higher. The chart uses Baroque fingering. Check your instrument’s chart if you use German fingering.'}</p>
 <div id=pitchGrid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(56px,1fr));gap:4px">
 ${seq(15).map(n=>60+n).map(m=>`<button class=outline style="padding:4px;min-height:44px;margin:0" onclick="windPitch(${c},${m},this)">${sax&&m===70?'B♭4':nameOf(m)}</button>`).join('')}</div>
 <div id=fingering style="margin-top:12px"></div>`
}
function windPitch(c,m,b){
 stop()
 const sounding=concertPitch(c,m)
 voice=instrumentTone(c,sounding,1.5)
 for(const key of $('#pitchGrid').children)key.className=key===b?'primary':'outline'
 const label=c===10&&sounding%12===3?'E♭'+(Math.floor(sounding/12)-1):nameOf(sounding)
 $('#playedPitch').textContent='Written '+b.textContent+' · Sounds '+label
 const holes=recorderHoles[m]
 const box=$('#fingering')
 if(c===10||!holes)box.innerHTML=mainStudio.diagram(c,m)

 else box.innerHTML='<div style="display:flex;justify-content:space-between;text-align:center">'+[...'T1234567'].map(h=>`<div>${h}<br><span style="font-size:24px" aria-label="${holes.includes(h)?'covered':'open'}">${holes.includes(h)?'●':'○'}</span></div>`).join('')+'</div>T = thumb · ● covered · ○ open'
}
