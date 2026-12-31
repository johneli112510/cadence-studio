// Page coordinates use a 612-unit reference width, independent of screen size.
let inkDB
function inkStore(key,rows){
 if(!inkDB)inkDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open(storageName('cadence-page-marks'),1)
  req.onupgradeneeded=()=>req.result.createObjectStore('pages')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
 })
 return inkDB.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('pages',rows?'readwrite':'readonly'),store=tx.objectStore('pages')
  const request=key===null?store.getAllKeys():rows?store.put(rows,key):store.get(key)
  tx.oncomplete=()=>resolve(request.result)
  tx.onabort=()=>reject(tx.error)
 }))
}
function inkWrap(sheet){
 const wrap=document.createElement('div')
 wrap.className='inkPaper'
 wrap.width=sheet.naturalWidth||sheet.width;wrap.height=sheet.naturalHeight||sheet.height
 sheet.before(wrap);wrap.append(sheet)
 return wrap
}
function inkTools(surface,mobile,reveal=()=>{}){
 const bar=document.createElement('div')
 bar.className='inkTools'
 bar.innerHTML='<button data-ink="pen" title="Red pen · 1 pt">Pen</button><button data-ink="highlight" title="Yellow highlighter · 35 pt">Highlight</button><button data-ink="erase" title="Eraser · 20 pt">Erase</button><button data-ink="undo">Undo</button><button data-ink="redo">Redo</button><button data-ink="done">Done</button>'
 bar.hidden=true
 const toggle=document.createElement('button')
 toggle.textContent='Annotate';toggle.className='inkToggle'
 const note=document.createElement('small');note.className='inkStatus';note.setAttribute('role','status')
 if(mobile){
  $('.bookTop strong').after(toggle)
  surface.parentElement.append(bar,note)
 }else{
  modal.querySelector('.row b').after(toggle)
  surface.before(bar,note)
 }
 let mode='',key,canvas,g,rows=[],redo=[],stroke,ready=false,revision=0,saveNo=0
 function buttons(){
  for(const b of bar.children)b.setAttribute('aria-pressed',b.dataset.ink===mode)
  bar.children[3].disabled=!ready||!rows.length
  bar.children[4].disabled=!ready||!redo.length
 }
 function choose(tool){
  mode=tool;bar.hidden=!mode;toggle.hidden=!!mode
  modal.classList.toggle('inking',!!mode)
  buttons();reveal()
 }
 toggle.onclick=()=>choose('pen')
 function paint(s){
  const p=s.p
  g.globalCompositeOperation=s.tool==='erase'?'destination-out':'source-over'
  g.lineCap=g.lineJoin='round'
  g.lineWidth={pen:1,highlight:35,erase:20}[s.tool]
  g.strokeStyle=s.tool==='highlight'?'rgba(255,218,0,.40)':'#df192b'
  g.beginPath();g.moveTo(p[0],p[1])
  if(p.length===2)g.lineTo(p[0]+.01,p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.stroke()
 }
 function redraw(){
  g.clearRect(0,0,canvas.width,canvas.height);rows.forEach(paint)
 }
 function persist(){
  const id=++saveNo
  buttons();note.textContent='Saving…'
  const changedKey=key;inkStore(key,rows.slice()).then(()=>{workspaceSync.mark(changedKey);if(id===saveNo)note.textContent='Saved locally'}).catch(()=>{if(id===saveNo)note.textContent='Not saved · Check browser storage'})
 }
 bar.onclick=e=>{
  const t=e.target.dataset.ink
  if(!t||stroke)return
  if(t==='undo'||t==='redo'){
   const [from,to]=t==='undo'?[rows,redo]:[redo,rows]
   if(ready&&from.length){to.push(from.pop());redraw();persist()}
  }else choose(t==='done'?'':t)
 }
 function cancel(){
  if(!stroke)return
  stroke=null;redraw()
 }
 async function mount(wrap,pageKey){
  cancel();ready=false;rows=[];redo=[];key=pageKey;buttons()
  const rev=++revision;saveNo++
  canvas=document.createElement('canvas')
  canvas.className='inkLayer';canvas.width=1836;canvas.height=Math.min(3600,Math.round(1836*wrap.height/wrap.width))
  g=canvas.getContext('2d');g.setTransform(3,0,0,canvas.height*wrap.width/(612*wrap.height),0,0)
  wrap.querySelector('.inkLayer')?.remove();wrap.append(canvas)
  note.textContent='Loading marks…'
  try{
   const data=await inkStore(key)
   if(rev!==revision)return
   rows=data||[];redraw();ready=true;buttons();note.textContent='Saved locally'
  }catch{if(rev===revision)note.textContent='Marks unavailable · Check browser storage'}
 }
 function point(e){
  const r=canvas.getBoundingClientRect(),k=612/r.width
  return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]
 }
 function start(e){
  if(!mode||!ready||stroke||e.button!==0||!canvas.isConnected)return false
  const r=canvas.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return false
  surface.setPointerCapture(e.pointerId)
  stroke={id:e.pointerId,tool:mode,p:point(e)}
  paint(stroke);return true
 }
 let frame
 surface.addEventListener('pointermove',e=>{
  if(stroke?.id!==e.pointerId)return
  const events=e.getCoalescedEvents?.()
  for(const sample of events?.length?events:[e])stroke.p.push(...point(sample))
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(stroke){redraw();paint(stroke)}})
 })
 surface.addEventListener('pointerup',e=>{
  if(stroke?.id!==e.pointerId)return
  stroke.p.push(...point(e));rows.push(stroke);stroke=null;redo=[];redraw();persist()
 })
 surface.addEventListener('lostpointercapture',e=>{if(stroke?.id===e.pointerId)cancel()})
 if(!mobile)surface.addEventListener('pointerdown',start)
 return {mount,start,cancel,get drawing(){return !!stroke},get active(){return !!mode}}
}
