const stages=['New','Learning','Refining','Performance Ready','Mastered']
let scores=[],scoreEpoch=0,take=null,clipURLs=[]
function scorePath(priv){return priv?'/api/private-scores':'/api/scores'}
function scoreLink(c,l){
 const route=c==null?'':l==null?'/c'+c:'/'+(c*4+l)
 return `<button class=primary onclick="go('scores${route}')">Repertoire library →</button>`
}
function leaveScores(){
 cancelBatch()
 scoreEpoch++;finishTake();clipURLs.forEach(u=>URL.revokeObjectURL(u));clipURLs=[]
}
function clearScores(){leaveScores();scores=[]}
function scorePage(v){
 return `<div class="lesson scores"><small>Cadence · Score studio</small><h1>Repertoire library</h1>
 <section class=panel><input type=search id=sq placeholder="Search by title or composer" aria-label="Search by title or composer" oninput="drawScores()">
 <details id=uploadIndex style="margin-top:14px"><summary>Repertoire index · 100 entries</summary>${owner&&libraryKey?'<p>Review similar titles before uploading. Link an existing PDF or choose a new one for each entry.</p>':''}<input type=search placeholder="Search 100 entries" aria-label="Search repertoire index"><div>Loading scores…</div></details>
 </section>
 <section class=panel ${owner?"":"hidden"}>${libraryKey?`<button onclick="lockBooks()">End owner session</button>
 <details open><summary>Upload scores</summary><form id=scoreUpload onsubmit="uploadScore(event)">
 <label>PDFs · 90 MiB each<input multiple onchange="prepareBatch(this)" required type=file id=scoreFile accept="application/pdf,.pdf"></label>
 <p class=muted>Name each file Composer – Title.pdf to fill in both fields automatically.</p>
 <label><input type=checkbox id=publishScore> Share with approved members to read and download. I have permission to share this PDF.</label>
 <p>Private unless checked. Keep this page open until finished.</p><div id=batch></div><button class=primary id=sendBatch>Upload scores</button></form></details>`:
 `<details><summary>Upload or view private scores</summary><form onsubmit="unlockBooks(event)"><label>Owner upload key<input type=password required id=libraryKey autocomplete=off></label><button class=primary>Unlock</button></form></details>`}
 <div id=cloudMessage role=status></div></section>
 <button id=stopRecording hidden class=primary style="position:fixed;bottom:16px;left:16px;z-index:5" onclick="finishTake()">Stop recording</button><h2>My scores</h2><p>Practice notes and assignments sync to your account. Recordings stay on this device.</p>
 <div role=status id=scoreInfo></div><div id=scoreList></div></div>`
}
async function loadScores(){
 const epoch=scoreEpoch
 if($('#uploadIndex'))$('#uploadIndex').querySelector('div').inert=true
 scores=[];$('#scoreList').replaceChildren();drawScores();$('#scoreInfo').textContent='Loading scores…'
 try{
  for(const priv of libraryKey?[false,true]:[false]){
   const res=await fetch(scorePath(priv),{cache:'no-store',redirect:'error',headers:priv?{Authorization:'Bearer '+libraryKey}:{}})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(epoch!==scoreEpoch)return
   for(const b of data.books){
    const meta=JSON.parse(decodeURIComponent(b.name))
    scores.push({...meta,...b,private:priv})
   }
   drawScores()
  }
  repertoireIndex.mount()
  if($('#uploadIndex'))$('#uploadIndex').querySelector('div').inert=false
  $('#scoreInfo').textContent=''
 }catch{if(epoch===scoreEpoch)$('#scoreInfo').textContent='Could not load the full library. Check the connection and refresh.'}
}
function practice(i){return state.sheetNotes?.[scores[i].id]||{}}
function editScore(i,key,value){
 state.sheetNotes??={}
 const row=state.sheetNotes[scores[i].id]??={}
 row[key]=value;save()
}
function drawScores(){
 const q=$('#sq').value.trim().toLowerCase()
 const list=$('#scoreList')
 for(const card of list.children)card.hidden=true
 let count=0
 scores.forEach((b,i)=>{
  const r=practice(i)
  if(!String(b.title+' '+b.composer).toLowerCase().includes(q))return
  count++
  if($('#piece'+i)){$('#piece'+i).hidden=false;return}
  list.insertAdjacentHTML('beforeend',`<section class=panel id=piece${i}><small>${b.private?'Owner only':'Members'}</small><h2>${safeName(b.title)}</h2>
  ${b.composer?'<p>'+safeName(b.composer)+'</p>':''}
  ${seq(48).filter(n=>recordFor(n).scoreId===b.id).map(n=>`<p>✓ ${courseNames[n>>2]} · Semester ${n%4+1}</p>`).join('')}
  <button class=primary onclick="openScore(${i})">Read score</button>${readingPosition(b,true)>1&&r.page?`<button onclick="openPDF(scores[${i}].id,0,scores[${i}])">Resume p. ${readingPosition(b,true)}</button>`:''}
  <details><summary>Assign to semester</summary>${courseNames.map((name,c)=>available(c)?`<p><b>${name}</b></p>${levels.map((label,l)=>`<button onclick="assignPiece(${4*c+l},${i})">${l+1} · ${label}</button>`).join('')}`:'').join('')}</details>
  <div class=filters><label>Start page<input data-field=page type=number min=1 max="${Number(b.pages)}"></label><label>End page<input data-field=end type=number min=1 max="${Number(b.pages)}"></label><label>Measures<input data-field=bars placeholder="12–24"></label><label>Target BPM<input data-field=bpm type=number min=40 max=200></label></div>
  <button onclick="setPracticeTempo(Math.min(200,Math.max(40,+practice(${i}).bpm||60)))">Start metronome</button>
  <label>Status<select onchange="editScore(${i},'stage',+this.value);drawScores()">${stages.map((x,j)=>`<option value="${j}" ${r.stage===j?'selected':''}>${x}</option>`).join('')}</select></label>
  <label>Practice notes<textarea data-field=notes></textarea></label>
  ${libraryKey?manager(i,b):''}
  <details><summary>Record & review</summary><p>One local take per score · up to 5 minutes. Download to keep a copy.</p>
  <button onclick="recordScore(${i})">Record</button><button onclick="finishTake()">Stop</button><div id=rec${i} role=status></div><div id=clip${i}></div></details></section>`)
  for(const el of document.querySelectorAll('#piece'+i+' [data-field]')){
   const field=el.dataset.field;el.value=r[field]??(field==='page'?1:'')
   el.oninput=()=>editScore(i,field,el.value)
  }
  loadClip(i)
 })
 if(!$('#emptyScores'))list.insertAdjacentHTML('beforeend','<p id=emptyScores>No matching scores.</p>')
 $('#emptyScores').hidden=!!count
}
function openScore(i){
 const b=scores[i];openPDF(b.id,Math.min(b.pages,Math.max(1,Math.floor(+practice(i).page)||readingPosition(b,true))),b)
}
function assignPiece(n,i){
 const title=scores[i].title
 if(recordFor(n).work&&recordFor(n).work!==title&&!confirm('Replace your semester selection?'))return
 storeTerm(n,{work:title,scoreId:scores[i].id});go('academy/'+n)
}
function clipStore(id,blob){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(storageName('cadence-recordings'),1)
  req.onupgradeneeded=()=>req.result.createObjectStore('takes')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('takes',blob===undefined?'readonly':'readwrite'),store=tx.objectStore('takes')
   const call=blob===undefined?store.get(id):blob===null?store.delete(id):store.put(blob,id)
   tx.oncomplete=()=>{db.close();resolve(call.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
async function loadClip(i){
 const el=$('#clip'+i),id=scores[i].id
 try{
  const blob=await clipStore(id)
  if(!el.isConnected)return
  el.replaceChildren()
  if(!blob)return
  const url=URL.createObjectURL(blob);clipURLs.push(url)
  const audioEl=document.createElement('audio'),link=document.createElement('a')
  audioEl.controls=true;audioEl.src=url;link.href=url
  link.download='Cadence-take.'+(blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm')
  link.textContent='Download take'
  const del=document.createElement('button');del.textContent='Delete take'
  del.onclick=async()=>{
   if(!confirm('Delete this recording from this browser?'))return
   try{await clipStore(id,null);audioEl.pause();URL.revokeObjectURL(url);el.replaceChildren();$('#rec'+i).textContent='Take deleted.'}
   catch{del.textContent='Delete failed. Retry'}
  }
  el.append(audioEl,link,del)
 }catch{el.textContent='Local recording storage unavailable.'}
}
function finishTake(){
 if(!take)return
 const t=take;take=null;clearTimeout(t.timer)
 if(t.rec?.state==='recording')t.rec.stop()
 t.stream?.getTracks().forEach(track=>track.stop())
 sessionMode('playback')
 if($('#stopRecording'))$('#stopRecording').hidden=true
}
async function recordScore(i){
 const status=$('#rec'+i),id=scores[i].id
 if(take)return status.textContent='Stop your current recording first.'
 if(!window.MediaRecorder)return status.textContent='Recording unavailable in this browser.'
 if($('#clip'+i+' audio')&&!confirm('Replace the saved take? Download it first to keep a copy.'))return
 document.querySelectorAll('.scores audio').forEach(a=>a.pause())
 const current={};take=current;sessionMode('play-and-record')
 status.textContent='Allow microphone access…'
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(take!==current){stream.getTracks().forEach(t=>t.stop());return}
  current.stream=stream
  const rec=current.rec=new MediaRecorder(stream),chunks=[]
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  rec.onstop=async()=>{
   if(take===current)finishTake()
   if(!chunks.length){status.textContent='No audio captured.';return}
   try{
    await clipStore(id,new Blob(chunks,{type:rec.mimeType||chunks[0].type}))
    if(status.isConnected){status.textContent='Saved on this device.';loadClip(i)}
   }catch{status.textContent='Could not save. Check browser storage.'}
  }
  rec.start();current.timer=setTimeout(finishTake,300000)
  status.textContent='Recording…';$('#stopRecording').hidden=false
 }catch{if(take===current)finishTake();status.textContent='Could not record. Check microphone permissions.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishTake()})
window.addEventListener('pagehide',finishTake)
function assignmentDetails(id){
 const r=state.sheetNotes?.[id]
 if(!id||!r)return ''
 return '<p>'+safeName(['PDF p. '+(r.page||1)+(r.end?'–'+r.end:''),r.bars?'Measures '+r.bars:'',r.bpm?r.bpm+' BPM':'',stages[r.stage||0]].filter(Boolean).join(' · '))+'</p>'
}
