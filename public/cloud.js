// Private library key lives in memory only.
let libraryKey='',catalog=[],currentTask,viewerEpoch=0
function cloudPanel(){
 return `<section class=panel id=cloud><small>Private library · Cloudflare R2</small><h3>Cloud books</h3>
 ${libraryKey?`<div class="row wrap"><p>${catalog.length} PDFs · ${(catalog.reduce((n,b)=>n+b.size,0)/1048576).toFixed(1)} MiB</p><button class=outline onclick="lockBooks()">Lock library</button></div>
 <details style="margin-bottom:20px"><summary><b>Import the eight course PDFs</b></summary><p>Choose original filenames. Existing references are skipped.</p><form onsubmit="importSet(event)"><input type=file id=setFiles multiple required accept=".pdf" style="max-width:100%"><button class=primary>Import selected</button></form><ul style="overflow-wrap:anywhere" id=setLog></ul><button class=outline onclick="render()">Refresh list</button></details>
 <form onsubmit="uploadBook(event)">
 <label>Lesson reference<select id=slot style="display:block;max-width:100%">${titles.map((t,i)=>`<option value="${i}">${hasBook(i)?'✓ ':''}${t}</option>`).join('')}<option value=new>Additional book · reading only</option></select></label>
 <input id=pdfFile type=file accept=".pdf,application/pdf" required style="max-width:100%" aria-label="PDF book">
 <button class=primary>Upload PDF</button></form><p class=muted>Up to 90 MiB per PDF. Use the same edition for the lesson page numbers.</p>
 ${catalog.map(b=>`<button class=ref onclick="openPDF('${b.id}',1)"><div>${titles[b.id]||safeName(b.name)}<br><small>${(b.size/1048576).toFixed(1)} MiB · Read PDF</small></div>›</button>`).join('')}`:
 `<p>Unlock to read or upload your PDFs on this device. Refreshing the site locks the library.</p>
 <form onsubmit="unlockBooks(event)"><input id=libraryKey type=password required placeholder="Private library key" aria-label="Library key" autocomplete=off style="max-width:100%"><button class=primary>Unlock</button></form>`}
 <div role=status id=cloudMessage></div></section>`
}
function safeName(s){const el=document.createElement('span');el.textContent=s;return el.innerHTML}
function hasBook(i){return catalog.find(b=>b.id===String(i))}
function message(s){if($('#cloudMessage'))$('#cloudMessage').textContent=s}
async function booksAPI(key,url='',options={}){
 const response=await fetch('/api/books'+url,{...options,redirect:'error',cache:'no-store',headers:{...options.headers,Authorization:'Bearer '+key}})
 const result=await response.json().catch(()=>null)
 if(!response.ok||!result)throw Error(result?.error||'Cloud library unavailable. Check the Worker deployment and R2 setup.')
 return result
}
async function unlockBooks(e){
 e.preventDefault()
 const key=$('#libraryKey').value.trim()
 message('Checking library…')
 try{
  const result=await booksAPI(key)
  if(!$('#libraryKey'))return
  catalog=result.books;libraryKey=key;render()
 }catch(err){message(err.message)}
}
function lockBooks(){libraryKey='';catalog=[];closePDF();render()}
async function pdfEngine(){
 const pdf=await import('/pdfjs/pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='/pdfjs/pdf.worker.min.mjs'
 return pdf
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
function closePDF(){viewerEpoch++;currentTask?.destroy().catch(()=>{});currentTask=null}
async function openPDF(id,page){
 closePDF()
 const epoch=viewerEpoch
 modal.className='reader'
 modal.innerHTML=`<div class=row><b>${titles[id]||safeName(hasBook(id).name)}</b><button aria-label=Close onclick="modal.close()">✕</button></div>
 <div class="row wrap"><button id=prevPage>‹</button><label>Page <input id=pageNo type=number min=1 style="width:78px" value="${page}"> <span id=pageCount></span></label><button id=nextPage>›</button><button id=smaller>−</button><button id=bigger>+</button></div><div id=loading role=status>Opening PDF…</div><div class=paper><canvas style="width:100%"></canvas></div>`
 if(!modal.open)modal.showModal()
 try{
  const pdf=await pdfEngine()
  if(epoch!==viewerEpoch)return
  currentTask=pdf.getDocument({url:'/api/books?id='+id,httpHeaders:{Authorization:'Bearer '+libraryKey},disableStream:true,disableAutoFetch:true,rangeChunkSize:262144,isEvalSupported:false,wasmUrl:'/pdfjs/wasm/',standardFontDataUrl:'/pdfjs/standard_fonts/',cMapUrl:'/pdfjs/cmaps/',cMapPacked:true})
  const doc=await currentTask.promise
  if(epoch!==viewerEpoch)return
  const canvas=$('.paper canvas'),input=$('#pageNo'),label=$('#loading')
  $('#pageCount').textContent='/ '+doc.numPages;input.max=doc.numPages
  let busy=false,zoom=100
  async function show(n){
   if(busy)return
   busy=true
   page=Math.max(1,Math.min(Math.round(n)||1,doc.numPages));input.value=page
   label.textContent='Rendering…'
   try{
    const p=await doc.getPage(page),base=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(1700/base.width,2400/base.height)})
    if(epoch!==viewerEpoch)return
    canvas.width=viewport.width;canvas.height=viewport.height
    await p.render({canvasContext:canvas.getContext('2d'),viewport}).promise
    canvas.parentElement?.scrollTo(0,0);label.textContent='';p.cleanup()
   }catch{label.textContent='Page unavailable. Reopen the PDF or check the connection.'}
   finally{busy=false;input.value=page}
  }
  $('#prevPage').onclick=()=>show(page-1);$('#nextPage').onclick=()=>show(page+1);input.onchange=()=>show(+input.value)
  function resize(d){zoom=Math.min(400,Math.max(100,zoom+d));canvas.style.width=zoom+'%'}
  $('#smaller').onclick=()=>resize(-50);$('#bigger').onclick=()=>resize(50)
  await show(page)
 }catch{if(epoch===viewerEpoch&&$('#loading'))$('#loading').textContent='Could not open this book. Unlock the library again and check your PDF.'}
}

const originalFilenames=["adult-piano-adventures-book-1-by-nancy-f-240113-020222.pdf", "drum book.pdf", "flute essential elements book 1.pdf", "key signature chart.pdf", "piano-course-for-adultlearn.pdf", "string builder violin book 1.pdf", "guitar-scales-complete-fretboard-diagrams-pdf.pdf", "voice lessons handbook.pdf"]
async function importSet(e){
 e.preventDefault()
 const files=[...$('#setFiles').files],log=$('#setLog'),key=libraryKey
 const ids=new Set(),button=e.target.querySelector('button')
 button.disabled=true;log.textContent=''
 for(const file of files){
  if(!key||key!==libraryKey||!log.isConnected)break
  const slot=originalFilenames.indexOf(file.name.toLowerCase())
  const entry=document.createElement('li')
  log.append(entry)
  if(slot<0){entry.textContent=file.name+' — unmatched, use single upload.';continue}
  if(hasBook(slot)||ids.has(slot)){entry.textContent=titles[slot]+' — already present, skipped.';continue}
  entry.textContent=titles[slot]+' — checking…'
  try{
   if(file.size>90*1048576||!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error('Invalid PDF or file too large.')
   const pdf=await pdfEngine(),task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
   try{if((await task.promise).numPages!==[185,31,49,1,356,34,19,22][slot])throw Error('Page count differs. Check the edition.')}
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
