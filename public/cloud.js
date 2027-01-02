// Private library key lives in memory only.
let libraryKey='',catalog=[],currentTask,viewerEpoch=0
let catalogError='',pendingCatalog=null,loaded=false
function publicBooks(){
 if(!loaded)return catalogError?'Books could not load. <button class=outline onclick="refreshBooks()">Retry</button>':'Loading books…'
 if(!catalog.length)return 'No books have been uploaded yet.'
 return catalog.map(b=>`<button class=ref onclick="openPDF('${b.id}',0)"><div>${titles[b.id]||safeName(b.name)}<br><small>${(b.size/1048576).toFixed(1)} MiB · Read PDF</small></div>›</button>`).join('')
}
function refreshBooks(){
 if(pendingCatalog)return pendingCatalog
 if(location.protocol==='file:')return Promise.resolve()
 pendingCatalog=booksAPI('').then(result=>{
  if(!libraryKey)catalog=result.books
  loaded=true;catalogError=''
 }).catch(()=>{catalogError='Unavailable'}).finally(()=>{
  pendingCatalog=null
  if($('#publicBooks'))$('#publicBooks').innerHTML=publicBooks()
  const note=$('#setupBooks')
  if(note&&study[state.last][0].every(k=>scans?.[k]||hasBook(k.split('-')[0])))note.remove()
 })
 return pendingCatalog
}
function cloudPanel(){
 if(location.protocol==='file:')return ''
 return `<section class=panel id=cloud><small>Member library</small><div class=row><h3>Read books</h3><button onclick="refreshBooks()">Refresh</button></div>
 <div id=publicBooks>${publicBooks()}</div>
 ${libraryKey?`<div class="row wrap"><p>All book uploads are visible to approved members.</p><button class=outline onclick="lockBooks()">End admin session</button></div>
  <details style="margin-bottom:20px"><summary><b>Import course PDFs</b></summary><p>Choose original filenames. Existing references are skipped.</p><form onsubmit="importSet(event)"><input type=file id=setFiles multiple required accept=".pdf" style="max-width:100%"><button class=primary>Import selected</button></form><ul style="overflow-wrap:anywhere" id=setLog></ul><button class=outline onclick="render()">Refresh list</button></details>
 <form onsubmit="uploadBook(event)">
 <label>Lesson reference<select id=slot style="display:block;max-width:100%">${titles.map((t,i)=>`<option value="${i}">${hasBook(i)?'✓ ':''}${t}</option>`).join('')}<option value=new>Additional book · reading only</option></select></label>
 <input id=pdfFile onchange="matchGuide(this)" type=file accept=".pdf,application/pdf" required style="max-width:100%" aria-label="PDF book">
 <button class=primary>Upload PDF</button></form><p class=muted>Up to 90 MiB per PDF. Use the same edition for the lesson page numbers.</p>
`:
 `<details ${owner?"":"hidden"} style="margin-top:20px"><summary>Manage uploads</summary><p>Only the owner needs a key. Approved members can read and download uploaded PDFs.</p>
 <form onsubmit="unlockBooks(event)"><input id=libraryKey type=password required placeholder="Upload key" aria-label="Upload key" autocomplete=off style="max-width:100%"><button class=primary>Unlock uploads</button></form></details>`}
 <div role=status id=cloudMessage></div></section>`
}
function safeName(s){const el=document.createElement('span');el.textContent=s;return el.innerHTML}
function hasBook(i){return catalog.find(b=>b.id===String(i))}
function message(s){if($('#cloudMessage'))$('#cloudMessage').textContent=s}
async function booksAPI(key,url='',options={}){
 const response=await fetch('/api/books'+url,{...options,redirect:'error',cache:'no-store',headers:{...options.headers,...(key?{Authorization:'Bearer '+key}:{})}})
 const result=await response.json().catch(()=>null)
 if(!response.ok||!result)throw Error(result?.error||'Cloud library unavailable. Check the Worker deployment and R2 setup.')
 return result
}
async function unlockBooks(e){
 e.preventDefault()
 const key=$('#libraryKey').value.trim()
 message('Checking library…')
 try{
  const result=await booksAPI(key,'?manage=1')
  if(!$('#libraryKey'))return
  catalog=result.books;loaded=true;libraryKey=key;render()
 }catch(err){message(err.message)}
}
function lockBooks(){clearScores();releasePDF();libraryKey='';closePDF();render()}
async function pdfEngine(){
 const pdf=await import('/pdfjs/pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='/pdfjs/pdf.worker.min.mjs?v=142'
 return pdf
}
const editionPages=[185,31,49,1,356,34,19,22,50,87,141,48,44,50,49,33]
function courseBookSlot(name){
 const key=name.toLowerCase().replace(/[^a-z0-9]/g,'')
 if(/^essentiall?elementsuk[ue]lelepdf$/.test(key))return 13
 if(key==='essentialelementsaltosaxophonepdf')return 14
 if(key==='essentialelementsrecorderpdf')return 15
 if(key==='essentialelementsviolapdf')return 11
 if(/^oconn?ormethodcellobook1pdf$/.test(key))return 12
}
function matchGuide(input){
 const file=input.files[0]
 if(file&&courseBookSlot(file.name)){
  const id=courseBookSlot(file.name)
  $('#slot').value=String(id)
  message('Matched to '+titles[id]+'. Check the selection before uploading.')
 }else if(file&&techniqueName(file.name)){
  $('#slot').value='10'
  message('Matched to Conducting Technique · 141 PDF pages. Check the selection before uploading.')
 }else if(file&&guideName(file.name)){
  $('#slot').value='9'
  message('Matched to Conducting · 87 PDF pages. Check the selection before uploading.')
 }
}
function techniqueName(name){
 return /^conducting[ _-]+technique\.pdf$/i.test(name.trim())
}
function guideName(name){
 return /^(?:your )?(?:basic guide to conducting|guide to basic conducting)\.pdf$/i.test(name.replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim())
}
async function uploadBook(e){
 e.preventDefault()
 const file=$('#pdfFile').files[0],slot=$('#slot').value,btn=e.target.querySelector('button'),key=libraryKey
 if(!file||file.size>90*1048576)return message('Choose a PDF up to 90 MiB.')
 const old=hasBook(slot)
 if(old&&!confirm('Replace '+titles[slot]+' in R2? The previous PDF will be overwritten.'))return
 btn.disabled=true
 try{
  message('Checking PDF…')
  if(!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error('Select a valid PDF.')
  const pdf=await pdfEngine()
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
  try{
   const doc=await task.promise
   if(Number(slot)>=13&&doc.numPages!==editionPages[slot])throw Error('Choose the '+editionPages[slot]+'-page PDF for '+titles[slot]+'.')
   if(slot==='11'&&doc.numPages!==48)throw Error('Choose the 48-page Essential Elements Viola PDF.')
   if(slot==='12'&&doc.numPages!==44)throw Error('Choose the 44-page O’Connor Method Cello Book 1 PDF.')
   if(slot==='10'&&doc.numPages!==141)throw Error('Choose the 141-page Conducting Technique edition by Brock McElheran.')
   if(slot==='9'&&doc.numPages!==87)throw Error('Choose the 87-page Conducting guide including the cover.')
   if(slot==="8" &&doc.numPages!==50)throw Error("Choose the 50-page Essential Violin edition.")
   const min=Math.max(1,...allRefs.filter(k=>k.startsWith(slot+'-')).map(k=>+k.split('-')[1]))
   if(doc.numPages<min)throw Error('This lesson reference needs at least '+min+' PDF pages. Check the edition or choose Additional book.')
  }finally{await task.destroy()}
  if(libraryKey!==key)return
  const id=slot==='new'?crypto.randomUUID().replaceAll('-',''):slot
  message('Uploading '+(file.size/1048576).toFixed(1)+' MiB…')
  await booksAPI(key,'?id='+id,{method:'PUT',body:file,headers:{'Content-Type':'application/pdf','X-Book-Name':file.name.replace(/[^a-zA-Z0-9 ._()-]/g,'_').slice(0,140),...(old?{'If-Match':old.etag}:{})}})
  const result=await booksAPI(key)
  if(libraryKey!==key)return
  catalog=result.books
  if($('#cloud')){render();message('Saved to R2.');$('#slot').value=String(titles.findIndex((_,i)=>!hasBook(i))<0?'new':titles.findIndex((_,i)=>!hasBook(i)))}
 }catch(err){message(err.message||'Upload failed. Check the PDF and connection.')}
 finally{btn.disabled=false}
}
let openVersion='',idleRelease,activeRender,ready=false
function releasePDF(){
 clearTimeout(idleRelease)
 currentTask?.destroy().catch(()=>{})
 currentTask=null;openVersion='';ready=false
}
function closePDF(){
 viewerEpoch++
 activeRender?.cancel();activeRender=null
 clearTimeout(idleRelease)
 if(!ready)releasePDF()
 else idleRelease=setTimeout(releasePDF,120000)
}

async function openPDF(id,page,score=null,waiting=null){
 const display=score?score.title:titles[id]||hasBook(id).name
 closePDF();clearTimeout(idleRelease)
 const epoch=viewerEpoch
 const docKey=documentKey(score||hasBook(id),!!score)
 page=page||readingPosition(score||hasBook(id),!!score)
 const inkKey=n=>[score?'score':'book',id,(score||hasBook(id)).etag,n].join(':')
 const mobile=waiting||(useBookView()?bookView(display,inkKey,docKey):null)
 if(waiting)waiting.attach(docKey)
 if(!mobile){
 modal.className='reader'
 modal.innerHTML=`<div class=row><b>${safeName(display)}</b><button aria-label=Close onclick="modal.close()">✕</button></div>
 <div class="row wrap"><button id=prevPage>‹</button><label>Page <input id=pageNo type=number min=1 style="width:78px" value="${page}"> <span id=pageCount></span></label><button id=nextPage>›</button><button id=smaller>−</button><button id=bigger>+</button></div><div id=loading role=status>Opening PDF…</div><div class=paper><canvas style="width:100%"></canvas></div>`
 if(!modal.open)modal.showModal()
 }
 try{
  const pdf=await pdfEngine()
  if(epoch!==viewerEpoch)return
  const book=score||hasBook(id)
  const url=(score?scorePath(score.private):'/api/books')+'?id='+id+'&v='+encodeURIComponent(book.etag.replaceAll('"',''))
  if(!currentTask||openVersion!==url){
   releasePDF();openVersion=url
   currentTask=pdf.getDocument({url,...(score?.private?{httpHeaders:{Authorization:"Bearer "+libraryKey}}:{}),disableStream:true,disableAutoFetch:true,rangeChunkSize:book.size<20971520?131072:262144,isEvalSupported:false,wasmUrl:'/pdfjs/wasm/',standardFontDataUrl:'/pdfjs/standard_fonts/',cMapUrl:'/pdfjs/cmaps/',cMapPacked:true})
  }
  const doc=await currentTask.promise
  if(epoch!==viewerEpoch)return
  ready=true
  if(mobile)return await mobilePDF(mobile,doc,page)
  const canvas=$('.paper canvas'),input=$('#pageNo'),label=$('#loading')
  const remember=bookmarkTools(docKey,false)
  const wrap=inkWrap(canvas),tools=inkTools($('.paper'),false)
  wrap.style.width='100%'
  $('#pageCount').textContent='/ '+doc.numPages;input.max=doc.numPages
  let busy=false,zoom=100
  async function show(n){
   if(busy)return
   busy=true;wrap.style.visibility='hidden'
   page=Math.max(1,Math.min(Math.round(n)||1,doc.numPages));input.value=page
   label.textContent='Rendering…'
   try{
    const p=await doc.getPage(page),base=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(Math.min(1700,Math.max(950,innerWidth*devicePixelRatio*1.2))/base.width,2400/base.height)})
    if(epoch!==viewerEpoch)return
    canvas.width=viewport.width;canvas.height=viewport.height
    activeRender=p.render({canvasContext:canvas.getContext('2d'),viewport});await activeRender.promise
    if(epoch!==viewerEpoch)return
    activeRender=null
    wrap.width=canvas.width;wrap.height=canvas.height;tools.mount(wrap,inkKey(page));remember(page);wrap.style.visibility='visible';wrap.parentElement.scrollTo(0,0);label.textContent=''
   }catch{label.textContent='Page unavailable. Reopen the PDF or check the connection.'}
   finally{busy=false;input.value=page}
  }
  $('#prevPage').onclick=()=>show(page-1);$('#nextPage').onclick=()=>show(page+1);input.onchange=()=>show(+input.value)
  function resize(d){zoom=Math.min(400,Math.max(100,zoom+d));wrap.style.width=zoom+'%'}
  $('#smaller').onclick=()=>resize(-50);$('#bigger').onclick=()=>resize(50)
  await show(page)
 }catch{if(mobile)return mobile.fail();if(epoch===viewerEpoch&&$('#loading'))$('#loading').textContent='Could not open this book. Refresh Books and try again.'}
}

window.addEventListener('DOMContentLoaded',()=>{
 if(location.protocol==='file:')return
 refreshBooks()
 const warm=()=>{
  if(['#books','#lesson','#scores','#academy'].includes(location.hash.split('/')[0]))pdfEngine().catch(()=>{})
 }
 warm();window.addEventListener('hashchange',warm)
})
const originalFilenames=["adult-piano-adventures-book-1-by-nancy-f-240113-020222.pdf", "drum book.pdf", "flute essential elements book 1.pdf", "key signature chart.pdf", "piano-course-for-adultlearn.pdf", "string builder violin book 1.pdf", "guitar-scales-complete-fretboard-diagrams-pdf.pdf", "voice lessons handbook.pdf", "essential violin.pdf"]
async function importSet(e){
 e.preventDefault()
 const files=[...$('#setFiles').files],log=$('#setLog'),key=libraryKey
 const ids=new Set(),button=e.target.querySelector('button')
 button.disabled=true;log.textContent=''
 for(const file of files){
  if(!key||key!==libraryKey||!log.isConnected)break
  const slot=courseBookSlot(file.name)??(techniqueName(file.name)?10:guideName(file.name)?9:originalFilenames.indexOf(file.name.toLowerCase()))
  const entry=document.createElement('li')
  log.append(entry)
  if(slot<0){entry.textContent=file.name+' — unmatched, use single upload.';continue}
  if(hasBook(slot)||ids.has(slot)){entry.textContent=titles[slot]+' — already present, skipped.';continue}
  entry.textContent=titles[slot]+' — checking…'
  try{
   if(file.size>90*1048576||!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error('Invalid PDF or file too large.')
   const pdf=await pdfEngine(),task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
   try{if((await task.promise).numPages!==editionPages[slot])throw Error('Page count differs. Check the edition.')}
   finally{await task.destroy()}
   if(key!==libraryKey||!log.isConnected)break
   entry.textContent=titles[slot]+' — uploading…'
   const result=await booksAPI(key,'?id='+slot,{method:'PUT',body:file,headers:{'Content-Type':'application/pdf','X-Book-Name':file.name}})
   if(key!==libraryKey)break
   ids.add(slot);entry.textContent=titles[slot]+' — saved.'
   const fresh=await booksAPI(key);if(libraryKey===key)catalog=fresh.books
  }catch(err){entry.textContent=titles[slot]+' — '+err.message}
 }
 button.disabled=false
 if(log.isConnected)message('Batch finished. Select Refresh list to see your books.')
}
