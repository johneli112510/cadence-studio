function bowedArt(c){
 return `<svg width="100%" height="100%" viewBox="0 0 240 100" aria-hidden="true"><g transform="translate(${c===7?'63 50) rotate(66) scale(.78':'110 48) rotate(12) scale(.95'})">
 <path d="M0 -18C-14 -26 -23 -11 -14 -5Q-8 3 -21 8C-37 39 -10 41 0 39C10 41 37 39 21 8Q8 3 14 -5C23 -11 14 -26 0 -18" fill="#d88b4c" stroke="#ffd499" stroke-width="2"/>
 <path d="M-3 -46H3L5 6H-5Z M-5 23H5L2 39H-2Z" fill="#34201a"/><circle cy="-46" r="4" fill="#ffd499"/>
 <path d="M-8 15H8 M-2 -44V24 M2 -44V24 M-38 26L45 -23" stroke="#fff0ce" stroke-width="1.6"/>
 <path d="M-11 8q5 -6 2 3t-3 9M11 8q-5 -6 -2 3t3 9" fill="none" stroke="#392315" stroke-width="2"/>
 ${c===8?'<path d="M0 39V58" stroke="white"/>':''}</g></svg>`
}
function bowedPage(c,id){
 const instrument=courseNames[c],slot=c+4,viola=c===7
 if(id===undefined){
  main.innerHTML=`<div class=lesson><button class=back onclick="go('lessons')">← All courses</button><h1>${instrument}</h1><p>${count(c)} of 48 lessons complete · ${viola?'Alto':'Bass'} clef</p>${listing(c)}${scoreLink()}</div>`
  return
 }
 state.last=id;state.started=true;save()
 const i=lessonIndex(id),[title,page,task,check]=courses[c][i]
 const offsets=viola?[0,2,3,4,5,7]:[0,2,3,4,5]
 const fingers=viola?['Open','1','Low 2','High 2','3','4']:['Open','1','2','3','4']
 const tuning=viola?[69,62,55,48]:[57,50,43,36]
 main.innerHTML=`<div class=lesson><button class=back onclick="go('course/${c}')">← ${instrument} lessons</button><br>
 <small>${instrument} · Semester ${1+Math.floor(i/12)} · Lesson ${i+1} of 48</small><h1>${title}</h1>
 <p>${task}</p>
 ${bookAllowed(slot)?`<button id=stringBook class=ref><div>${titles[slot]}<br><small>Open PDF · Page ${page}</small></div>›</button><p role=status id=stringStatus></p>`:''}
 <div class=panel><h2>First position</h2><p>Tap a note to hear it. Each row starts on an open string. Numbers show the left-hand finger.</p>
 <div id=pitchGrid style="display:grid;grid-template-columns:repeat(${offsets.length},minmax(0,1fr));gap:3px;text-align:center">
 ${fingers.map(f=>'<b style="font-size:12px">'+f+'</b>').join('')}
 ${tuning.map(m=>offsets.map((n,j)=>`<button style="min-height:44px;padding:0;font-size:13px;margin:0" class="${j?'outline':'primary'}" aria-label="${nameOf(m)} string, ${fingers[j]}, ${nameOf(m+n)}" onclick="stop();voice=tone(${m+n},1.3);$('#playedPitch').textContent=this.getAttribute('aria-label')">${nameOf(m+n)}</button>`).join('')).join('')}</div>
 <p id=playedPitch aria-live=polite>Reference pitch · A4 = 440 Hz</p><button onclick="tool(0)">Metronome</button></div>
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
  if(!hasBook(slot)&&!scans?.[key])await refreshBooks()
  if(!link.isConnected)return
  if(hasBook(slot)||scans?.[key])return readPage(key)
  $('#stringStatus').textContent=catalogError?'Books could not load. Please retry.':'The book is not available yet. You can still practice below.'
 }
}
