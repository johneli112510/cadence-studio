// Touch reader for full PDFs and offline lesson excerpts.
function useBookView(){
 return matchMedia('(max-width: 760px), (pointer: coarse)').matches ||
   (navigator.maxTouchPoints>1 && (/iPad|iPhone|Android/.test(navigator.userAgent)||navigator.platform==='MacIntel'))
}
let disposeBook=()=>{}
function bookView(title,inkKey,docKey){
 disposeBook()
 const life=new AbortController(), signal=life.signal
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal})
 modal.className='bookView'
 modal.innerHTML=`<div class="bookScreen"><div class="bookStage" aria-label="Page viewer"></div>
 <div class="bookTop bookBar"><strong></strong><button aria-label="Close" autofocus>✕</button></div>
 <div class="bookBottom bookBar">
 <button id=prevPage aria-label="Previous page">‹</button>
 <label><input id=pageNo aria-label="Page number" inputmode=numeric type=number min=1 value=1> <span id=pageCount></span></label>
 <button id=nextPage aria-label="Next page">›</button>
 <button id=smaller aria-label="Zoom out">−</button><button id=fitBook>Fit</button><button id=bigger aria-label="Zoom in">+</button>
 </div><div id=loading role=status>Opening…</div>
 <div class="turnHint bookBar">Swipe to turn · Tap center for controls</div></div>`
 const stage=$('.bookStage'),name=$('.bookTop strong'),input=$('#pageNo'),label=$('#loading')
 const prev=$('#prevPage'),next=$('#nextPage')
 name.textContent=title
 document.documentElement.classList.add('readingBook')
 // Keep the PDF canvas, toolbar and annotations in one fullscreen subtree.
 const root=modal.querySelector('.bookScreen')
 if(!modal.open)modal.showModal()
 const current=()=>document.fullscreenElement||document.webkitFullscreenElement
 const enter=root.requestFullscreen||root.webkitRequestFullscreen
 const exit=document.exitFullscreen||document.webkitExitFullscreen
 let ownFull=false
 const expand=document.createElement('button')
 expand.type='button';expand.textContent='⛶';expand.setAttribute('aria-label','Enter full screen')
 prev.before(expand)
 function refreshFull(){
  expand.hidden=!enter||!!current()||(document.fullscreenEnabled??document.webkitFullscreenEnabled)===false
 }
 function leave(){
  if(ownFull&&current()===root&&exit)Promise.resolve(exit.call(document)).catch(()=>{})
 }
 function request(){
  refreshFull()
  if(expand.hidden)return
  ownFull=true
  try{
   Promise.resolve(enter.call(root)).then(()=>{
    if(signal.aborted)leave()
    else refreshFull()
   }).catch(refreshFull)
  }catch{refreshFull()}
 }
 on(document,'fullscreenchange',refreshFull)
 on(document,'webkitfullscreenchange',refreshFull)
 on(expand,'click',request)
 // Use the tap's activation before any network, PDF engine or catalog wait.
 request()
 let page=0,total=0,wanted=0,source,describe,visible=null,renderSeq=0
 let hideTimer,warmTimer,zoom=1,x=0,y=0,drag=null,pinch=null,ignore=false
 let remember=docKey?bookmarkTools(docKey,true):()=>{}
 const ink=inkTools(stage,true,()=>controls())
 const points=new Map(),sheets=new Map()
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function controls(show=true){
  clearTimeout(hideTimer)
  modal.classList.toggle('quiet',!show&&!ink.active)
  if(show&&page&&!label.textContent&&document.activeElement!==input)
   hideTimer=setTimeout(()=>controls(false),3000)
 }
 function position(){
  if(!visible)return
  const dx=Math.max(0,(visible.offsetWidth*zoom-stage.clientWidth)/2)
  const dy=Math.max(0,(visible.offsetHeight*zoom-stage.clientHeight)/2)
  x=clamp(x,-dx,dx);y=clamp(y,-dy,dy)
  visible.style.transform=`translate3d(${x}px,${y}px,0) scale(${zoom})`
 }
 function fit(){
  if(!visible)return
  const ratio=(visible.naturalWidth||visible.width)/(visible.naturalHeight||visible.height)
  const w=Math.min(stage.clientWidth,stage.clientHeight*ratio)
  visible.style.width=w+'px';visible.style.height=(w/ratio)+'px'
  zoom=1;x=y=0;position()
 }
 const observer=new ResizeObserver(fit)
 observer.observe(stage)
 function changeZoom(z,px=0,py=0){
  const old=zoom
  zoom=clamp(z,1,4)
  x=px-(px-x)*zoom/old;y=py-(py-y)*zoom/old
  position()
 }
 function get(n){
  if(!sheets.has(n)){
   const promise=source(n).then(inkWrap).catch(err=>{if(sheets.get(n)===promise)sheets.delete(n);throw err})
   sheets.set(n,promise)
  }
  return sheets.get(n)
 }
 async function show(n){
  if(!total||signal.aborted)return
  n=clamp(Math.round(n)||page||1,1,total)
  input.value=n
  if(n===wanted)return
  wanted=n
  const seq=++renderSeq
  clearTimeout(warmTimer);clearTimeout(hideTimer)
  const loading=setTimeout(()=>{if(seq===renderSeq&&!signal.aborted)label.textContent='Loading page '+n+'…'},200)
  try{
   const sheet=await get(n)
   if(signal.aborted||seq!==renderSeq)return
   const direction=Math.sign(n-page),old=visible
   page=n;visible=sheet;name.textContent=describe?describe(n):title
   sheet.getAnimations().forEach(a=>a.cancel())
   stage.replaceChildren(sheet);ink.mount(sheet,inkKey(n));remember(n)
   fit()
   if(old&&old!==sheet&&!reduced){
    stage.prepend(old)
    old.animate([{transform:'translateX(0)'},{transform:`translateX(${-direction*24}%)`,opacity:.25}],{duration:215}).finished.then(()=>{if(old!==visible)old.remove()}).catch(()=>{})
    sheet.animate([{transform:`translateX(${direction*99}%)`},{transform:'translateX(0)'}],{duration:215,easing:'ease-out'})
   }
   prev.disabled=n===1;next.disabled=n===total
   label.textContent=''
   if(!old)controls(false)
   else if(!modal.classList.contains('quiet'))controls()
   for(const k of sheets.keys())if(Math.abs(k-page)>1)sheets.delete(k)
   if(n<total&&!navigator.connection?.saveData)
    warmTimer=setTimeout(()=>get(n+1).catch(()=>{}),380)
  }catch{
   if(seq!==renderSeq||signal.aborted)return
   wanted=page;input.value=page||n
   label.textContent='Page unavailable. Tap here to retry.'
   label.onclick=()=>show(n);controls()
  }finally{clearTimeout(loading)}
 }
 // A browser can suppress the first click after a pinch. Handle touch release
 // directly, keeping native clicks for keyboard and mouse users.
 function button(el,action){
  let start,last=-Infinity
  on(el,'pointerdown',e=>{
   start=e.pointerType==='touch'&&e.isPrimary?e:null
  })
  on(el,'pointercancel',()=>{start=null})
  on(el,'pointerup',e=>{
   if(!start||e.pointerId!==start.pointerId||el.disabled)return
   const moved=Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)
   start=null
   if(moved<12){last=performance.now();action()}
  })
  on(el,'click',e=>{if(!e.detail||performance.now()-last>600)action()})
 }
 const turn=d=>show((wanted||page)+d)
 button(prev,()=>turn(-1));button(next,()=>turn(1))
 on(input,'focus',()=>{controls();input.select()})
 on(input,'change',()=>show(+input.value))
 on(input,'keydown',e=>{if(e.key==='Enter')input.blur()})
 on(input,'blur',()=>controls())
 button($('#fitBook'),()=>{fit();controls()})
 button($('#bigger'),()=>{changeZoom(zoom+.5);controls()})
 button($('#smaller'),()=>{changeZoom(zoom-.5);controls()})
 on($('.bookTop [aria-label=Close]'),'click',()=>modal.close())
 on(modal,'keydown',e=>{
  if(e.target===input)return
  if(e.key==='Tab')controls()
  if(['ArrowRight','PageDown','ArrowLeft','PageUp'].includes(e.key)){
   e.preventDefault();turn(['ArrowRight','PageDown'].includes(e.key)?1:-1)
  }
 })
 const distance=()=>{const [a,b]=points.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 on(stage,'pointerdown',e=>{
  if(!page||e.button!==0)return
  if(e.pointerType==='pen'){
   if(!points.size)ink.start(e)
   return
  }
  if(ink.drawing&&!points.size)return
  stage.setPointerCapture(e.pointerId)
  const point={x:e.clientX,y:e.clientY}
  points.set(e.pointerId,point)
  if(points.size===1){ignore=ink.start(e)||ink.active;drag={...point,left:x,top:y}}
  else if(points.size===2){
   ink.cancel();ignore=true
   const [a,b]=points.values()
   pinch={length:distance(),scale:zoom,dx:(a.x+b.x-stage.clientWidth)/2-x,dy:(a.y+b.y-stage.clientHeight)/2-y}
  }
 })
 on(stage,'pointermove',e=>{
  if(!points.has(e.pointerId))return
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pinch&&points.size===2){
   const [a,b]=points.values()
   zoom=clamp(pinch.scale*distance()/pinch.length,1,4)
   x=(a.x+b.x-stage.clientWidth)/2-pinch.dx*zoom/pinch.scale
   y=(a.y+b.y-stage.clientHeight)/2-pinch.dy*zoom/pinch.scale
   position()
  }else if(!ignore&&zoom>1){
   x=drag.left+e.clientX-drag.x;y=drag.top+e.clientY-drag.y;position()
  }
 })
 on(stage,'pointercancel',e=>{ignore=true;points.delete(e.pointerId);pinch=null})
 on(stage,'pointerup',e=>{
  if(!points.delete(e.pointerId))return
  if(points.size<2)pinch=null
  if(ignore||!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)<12){
   const fraction=e.clientX/stage.clientWidth
   if(zoom===1&&(fraction<.22||fraction>.78))turn(fraction<.22?-1:1)
   else controls(modal.classList.contains('quiet'))
  }else if(zoom===1&&Math.max(Math.abs(dx),Math.abs(dy))>42){
   turn((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1)
  }
 })
 let wheelTime=-Infinity
 on(stage,'wheel',e=>{
  if(zoom!==1||e.ctrlKey||Math.abs(e.deltaY)<8||performance.now()-wheelTime<450)return
  wheelTime=performance.now();turn(Math.sign(e.deltaY))
 })
 disposeBook=()=>{
  life.abort();clearTimeout(hideTimer);clearTimeout(warmTimer);observer.disconnect()
  sheets.clear();points.clear();document.documentElement.classList.remove('readingBook')
  leave()
  disposeBook=()=>{}
 }
 return {
  signal,
  attach(key){remember=bookmarkTools(key,true)},
  start(count,first,load,heading){
   if(signal.aborted)return
   total=count;source=load;describe=heading;input.max=count;$('#pageCount').textContent='/ '+count
   return show(first)
  },
  fail(){if(!signal.aborted){label.textContent='Could not open this book. Close and try again.';controls()}}
 }
}
async function mobilePDF(view,doc,first){
 return view.start(doc.numPages,first,async n=>{
  const p=await doc.getPage(n)
  if(view.signal.aborted)throw Error()
  const base=p.getViewport({scale:1})
  const target=Math.min(1800,Math.max(1080,Math.min(screen.width,screen.height)*devicePixelRatio*1.45))
  const viewport=p.getViewport({scale:Math.min(target/base.width,2460/base.height)})
  const canvas=document.createElement('canvas')
  canvas.width=viewport.width;canvas.height=viewport.height
  canvas.setAttribute('aria-label','PDF page '+n)
  const task=p.render({canvasContext:canvas.getContext('2d'),viewport})
  const cancel=()=>task.cancel()
  view.signal.addEventListener('abort',cancel,{once:true})
  try{await task.promise;return canvas}
  finally{view.signal.removeEventListener('abort',cancel);p.cleanup()}
 })
}
