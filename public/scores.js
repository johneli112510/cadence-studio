const picks=[
 ['Petzold · Minuet in G, BWV Anh. 114','Beethoven · Für Elise','Chopin · Nocturne Op. 9 No. 2','Beethoven · Sonata Op. 27 No. 2, III'],
 ['Traditional · Twinkle, Twinkle, Little Star','Wohlfahrt · Op. 45 No. 1','Vivaldi · Concerto in A minor RV 356','Bach · Partita No. 2, Allemande'],
 ['Beethoven · Ode to Joy, easy arrangement','Tárrega · Lágrima','Carcassi · Op. 60 studies','Tárrega · Recuerdos de la Alhambra'],
 ['Traditional · Shenandoah, comfortable key','Giordani · Caro mio ben','Schubert · An die Musik','Mozart · Das Veilchen'],
 ['Traditional · Lightly Row','Traditional · Greensleeves','Fauré · Sicilienne, flute arrangement','Mozart · Concerto in G, K. 313'],
 ['Quarter-note pad study','Eight-bar rock groove','Jazz ride and snare independence study','Contrasting groove and solo étude']
]
const voicePicks=[null,
 ['Traditional · The Water Is Wide','Schubert · Heidenröslein','Handel · Comfort ye','Mozart · Dies Bildnis ist bezaubernd schön'],
 ['Traditional · Shenandoah','Schubert · Der Lindenbaum, low key','Mozart · O Isis und Osiris','Handel · The trumpet shall sound']]
const parts=['Any voice','Tenor','Bass','Tenor & Bass','Other']
const styles=['Classical','Contemporary','Filipino','Liturgical','Choral','Other']
const periods=['Unspecified','Renaissance','Baroque','Classical','Romantic','20th century','21st century','Traditional']
const stages=['New','Learning','Refining','Performance Ready','Mastered']
let scores=[],scoreEpoch=0,take=null,clipURLs=[]
function scorePath(priv){return priv?'/api/private-scores':'/api/scores'}
function scoreLink(c,l){
 const route=c==null?'':l==null?'/c'+c:'/'+(c*4+l)
 return `<button class=primary onclick="go('scores${route}')">Repertoire library →</button>`
}
function leaveScores(){
 scoreEpoch++;finishTake();clipURLs.forEach(u=>URL.revokeObjectURL(u));clipURLs=[]
}
function clearScores(){leaveScores();scores=[]}
function selectScore(id,label,values,selected=-1,all=true){
 return `<label>${label}<select id="${id}" ${all?'onchange="drawScores()"':''}>${all?'<option value="-1">All</option>':''}${values.map((v,i)=>`<option value="${i}" ${i===selected?'selected':''}>${v}</option>`).join('')}</select></label>`
}
function scorePage(v){
 const term=v!==undefined&&/^\d+$/.test(v)&&+v<24?+v:-1
 const c=term>=0?term>>2:/^c[0-5]$/.test(v)?+v[1]:-1,l=term>=0?term%4:-1
 return `<div class="lesson scores"><small>Cadence · Score studio</small><h1>Repertoire library</h1>
 <section class=panel><div class=filters>${selectScore('sc','Instrument',names,c)}${selectScore('sl','Level',levels,l)}${selectScore('sp','Period',periods)}${selectScore('sg','Style',styles)}${selectScore('sv','Voice part',parts)}${selectScore('ss','Status',stages)}</div>
 <label>Title or composer<input type=search id=sq oninput="drawScores()"></label>
 <div class="row wrap"><button class=outline onclick="go('scores');if(location.hash==='#scores')render()">Clear filters</button><button onclick="chooseVoice(1)">Tenor</button><button onclick="chooseVoice(2)">Bass</button></div>
 <details open><summary>Recommended pieces</summary><div id=suggest></div></details></section>
 <section class=panel>${libraryKey?`<button onclick="lockBooks()">End owner session</button>
 <details open><summary>Upload a PDF score</summary><form id=scoreUpload onsubmit="uploadScore(event)">
 <label>PDF · up to 90 MiB<input required type=file id=scoreFile accept="application/pdf,.pdf"></label>
 <label>Title<input required maxlength=100 id=scoreTitle></label><label>Composer or arranger<input maxlength=80 id=scoreComposer></label>
 <div class=filters>${selectScore('uc','Instrument',names,Math.max(c,0),false)}${selectScore('ul','Level',levels,Math.max(l,0),false)}${selectScore('up','Period',periods,0,false)}${selectScore('ug','Style',styles,0,false)}${selectScore('uv','Voice part',parts,0,false)}</div>
 <label><input type=checkbox id=publishScore> Publish for anyone to read and download. I have permission to share this PDF.</label>
 <p>Unchecked scores require the owner key.</p><button class=primary>Upload score</button></form></details>`:
 `<details><summary>Upload or view private scores</summary><form onsubmit="unlockBooks(event)"><label>Owner upload key<input type=password required id=libraryKey autocomplete=off></label><button class=primary>Unlock</button></form></details>`}
 <div id=cloudMessage role=status></div></section>
 <button id=stopRecording hidden class=primary style="position:fixed;bottom:16px;left:16px;z-index:5" onclick="finishTake()">Stop recording</button><h2>My scores</h2><p>Practice notes, semester choices and recordings stay in this browser. Use a trusted device. Clearing site data removes them.</p>
 <div role=status id=scoreInfo></div><div id=scoreList></div></div>`
}
function chooseVoice(v){
 for(const id of ['sp','sg','ss'])$('#'+id).value=-1
 $('#sq').value=''
 if($('#uc')){$('#uc').value=3;$('#uv').value=v}
 $('#sc').value=3;$('#sv').value=v;drawScores()}
async function loadScores(){
 const epoch=scoreEpoch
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
  $('#scoreInfo').textContent=''
 }catch{if(epoch===scoreEpoch)$('#scoreInfo').textContent='Could not load the full library. Check the connection and refresh.'}
}
async function uploadScore(e){
 e.preventDefault()
 const form=e.target,btn=form.querySelector('button'),file=$('#scoreFile').files[0],priv=!$('#publishScore').checked
 const key=libraryKey,epoch=scoreEpoch
 const meta={title:$('#scoreTitle').value.trim(),composer:$('#scoreComposer').value.trim(),course:+$('#uc').value,level:+$('#ul').value,period:+$('#up').value,style:+$('#ug').value,part:+$('#uv').value}
 if(!meta.title||!file||file.size>90*1048576)return message('Choose a title and PDF up to 90 MiB.')
 if(!priv&&!confirm('Make this score publicly downloadable?'))return
 btn.disabled=true;message('Checking PDF…')
 try{
  if(!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error('Choose a PDF.')
  const pdf=await pdfEngine(),task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
  try{meta.pages=(await task.promise).numPages}finally{await task.destroy()}
  if(epoch!==scoreEpoch)return
  message('Uploading…')
  const res=await fetch(scorePath(priv)+'?id='+crypto.randomUUID().replaceAll('-',''),{method:'PUT',redirect:'error',body:file,headers:{Authorization:'Bearer '+key,'Content-Type':'application/pdf','X-Score':encodeURIComponent(JSON.stringify(meta)),'X-Publish':priv?'no':'yes'}})
  if(!res.ok)throw Error((await res.json()).error)
  if(epoch!==scoreEpoch)return
  form.reset();$('#publishScore').checked=false
  for(const sel of document.querySelectorAll('.scores section:first-of-type select'))sel.value=-1
  $('#sq').value='';message(priv?'Private score saved.':'Public score saved.');await loadScores()
 }catch(err){if(epoch===scoreEpoch)message(err.message||'Upload failed. Try again.')}finally{btn.disabled=false}
}
function practice(i){return state.sheetNotes?.[scores[i].id]||{}}
function editScore(i,key,value){
 state.sheetNotes??={}
 const row=state.sheetNotes[scores[i].id]??={}
 row[key]=value;save()
}
function drawScores(){
 const [c,l,p,g,v,s]=['sc','sl','sp','sg','sv','ss'].map(k=>+$('#'+k).value),q=$('#sq').value.trim().toLowerCase()
 const voice=voicePicks[v]&&c===3?v:0
 $('#suggest').innerHTML=names.map((name,j)=>c>=0&&c!==j?'':`<details ${c===j?'open':''}><summary>${voice?parts[voice]+" · Choose a comfortable key":name}</summary>${(voice?voicePicks[voice]:picks[j]).map((x,k)=>l>=0&&k!==l?'':`<p><b>${levels[k]}</b> · ${x}<br><button class=outline onclick="assignPiece(${4*j+k},-1,${voice})">Assign to semester →</button></p>`).join('')}</details>`).join('')
 const list=$('#scoreList')
 for(const card of list.children)card.hidden=true
 let count=0
 scores.forEach((b,i)=>{
  const r=practice(i)
  if(c>=0&&c!==b.course||l>=0&&l!==b.level||p>=0&&p!==b.period||g>=0&&g!==b.style||v>=0&&v!==b.part&&!(b.part===3&&(v===1||v===2))||s>=0&&s!==(r.stage||0)||!String(b.title+' '+b.composer).toLowerCase().includes(q))return
  count++
  if($('#piece'+i)){$('#piece'+i).hidden=false;return}
  list.insertAdjacentHTML('beforeend',`<section class=panel id=piece${i}><small>${b.private?'Owner only':'Public'} · ${names[b.course]} · ${levels[b.level]}</small><h2>${safeName(b.title)}</h2>
  <p>${safeName(b.composer)} · ${periods[b.period]||''} · ${styles[b.style]||''} ${b.course===3?parts[b.part]||'':''}</p>
  ${recordFor(4*b.course+b.level).scoreId===b.id?'<p>✓ Assigned to semester</p>':''}
  <button class=primary onclick="openScore(${i})">Read score</button><button onclick="assignPiece(${4*b.course+b.level},${i})">Assign to semester</button>
  <div class=filters><label>Start page<input data-field=page type=number min=1 max="${Number(b.pages)}"></label><label>End page<input data-field=end type=number min=1 max="${Number(b.pages)}"></label><label>Measures<input data-field=bars placeholder="12–24"></label><label>Target BPM<input data-field=bpm type=number min=40 max=200></label></div>
  <button onclick="setPracticeTempo(Math.min(200,Math.max(40,+practice(${i}).bpm||60)))">Start metronome</button>
  <label>Status<select onchange="editScore(${i},'stage',+this.value);drawScores()">${stages.map((x,j)=>`<option value="${j}" ${r.stage===j?'selected':''}>${x}</option>`).join('')}</select></label>
  <label>Practice notes<textarea data-field=notes></textarea></label>
  <details><summary>Record & review</summary><p>One local take per score · up to 5 minutes. Download to keep a copy.</p>
  <button onclick="recordScore(${i})">Record</button><button onclick="finishTake()">Stop</button><div id=rec${i} role=status></div><div id=clip${i}></div></details></section>`)
  for(const el of document.querySelectorAll('#piece'+i+' [data-field]')){
   const field=el.dataset.field;el.value=r[field]??(field==='page'?1:'')
   el.oninput=()=>editScore(i,field,el.value)
  }
  loadClip(i)
 })
 if(!$('#emptyScores'))list.insertAdjacentHTML('beforeend','<p id=emptyScores>No matching uploads. Choose a recommendation above or upload your own PDF.</p>')
 $('#emptyScores').hidden=!!count
}
function openScore(i){
 const b=scores[i];openPDF(b.id,Math.min(b.pages,Math.max(1,Math.floor(+practice(i).page)||1)),b)
}
function assignPiece(n,i,v=0){
 const title=i<0?(voicePicks[v]||picks[n>>2])[n%4]:scores[i].title
 if(recordFor(n).work&&recordFor(n).work!==title&&!confirm('Replace your semester selection?'))return
 storeTerm(n,{work:title,scoreId:i<0?null:scores[i].id});go('academy/'+n)
}
function clipStore(id,blob){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('cadence-recordings',1)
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
