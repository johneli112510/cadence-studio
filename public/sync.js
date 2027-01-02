const workspaceSync=(()=>{
 const metaKey=storageName('cadence-sync-v1')
 let meta={versions:{},dirty:{},migrated:false},last={},busy=false,timer,again=false,status='Connecting…',problems=new Map(),serial=0
 function flatten(){
  const out={}
  for(const k of ['last','started','bpm'])if(state[k]!==undefined)out[k]=state[k]
  for(const k of ['done','notes','reviews','activity','bookmarks','positions'])for(const [id,v] of Object.entries(state[k]||{}))out[k+'/'+id]=v
  for(const k of ['terms','sheetNotes','theory','skills'])for(const [id,row] of Object.entries(state[k]||{}))for(const [field,v] of Object.entries(row))out[k+'/'+id+'/'+field]=v
  return JSON.parse(JSON.stringify(out))
 }
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const isInk=k=>k.startsWith('ink/')
 const persist=()=>localStorage.setItem(metaKey,JSON.stringify(meta))
 function update(s){
  status=s
  const label=$('#syncLabel')
  if(label)label.textContent=s
  const box=$('#syncProblems')
  if(!box)return
  box.replaceChildren()
  for(const [key,remote] of problems){
   const d=document.createElement('details'),title=document.createElement('summary')
   const parts=key.split('/'),n=Number(parts[1])
   const name=['notes','reviews','done'].includes(parts[0])?(courses[lessonCourse(n)]?.[lessonIndex(n)]?.[0]||'Lesson '+(n+1)):parts[0]==='terms'?courseNames[n>>2]+' · '+levels[n%4]+' · '+parts[2]:key
   title.textContent='Review two versions · '+name;d.append(title)
   const p=document.createElement('p')
   p.textContent=isInk(key)?'Both devices edited this page. Choosing one replaces the other.':'Here · '+JSON.stringify(last[key]??null)+' | Cloud · '+JSON.stringify(remote.value)
   d.append(p)
   for(const local of [true,false]){
    const b=document.createElement('button');b.textContent=local?'Keep this browser':'Use cloud'
    b.onclick=async()=>{
     if(busy||!confirm('Keep only the selected version?'))return
     if(local)meta.dirty[key]=++serial
     else{await apply(key,remote.value);delete meta.dirty[key]}
     meta.versions[key]=remote.revision;problems.delete(key);persist();render();schedule()
    }
    d.append(b)
   }
   box.append(d)
  }
 }
 function schedule(){
  if(!member)return
  clearTimeout(timer)
  update('Changes waiting')
  timer=setTimeout(sync,1000)
 }
 function changed(){
  if(!member)return
  const now=flatten()
  let edit=false
  for(const k of new Set([...Object.keys(last),...Object.keys(now)])){
   if(!same(last[k],now[k])){meta.dirty[k]=++serial;edit=true}
  }
  last=now
  if(edit){persist();schedule()}
 }
 function mark(key){
  if(!member)return
  meta.dirty['ink/'+key]=++serial;persist();schedule()
 }
 async function apply(key,value){
  if(isInk(key))return inkStore(key.slice(4),value||[])
  const path=key.split('/'),prop=path.pop()
  let obj=state
  for(const k of path)obj=obj[k]??={}
  if(value===null)delete obj[prop];else obj[prop]=value
  last=flatten()
  localStorage.setItem(storageName('cadence1'),JSON.stringify(state))
 }
 async function request(query='',body){
  const res=await fetch('/api/workspace'+query,{method:body?'PUT':'GET',cache:'no-store',headers:{'X-Cadence-Account':member,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
  if(res.status===409)return null
  if(!res.ok)throw Error(res.status===413?'Page too large to sync':res.status===401||res.status===403?'Sign in again':'Cloud unavailable')
  return res.json()
 }
 async function sync(){
  if(!member)return
  if(busy){again=true;return}
  if(!navigator.onLine)return update('Offline · changes stay here until reconnection')
  busy=true;update('Syncing…')
  let refresh=false,deferred=false
  try{
   if(!meta.migrated){
    const keys=await inkStore(null)
    for(const key of keys)if(!meta.versions['ink/'+key])meta.dirty['ink/'+key]=++serial
    meta.migrated=true;persist()
   }
   const versions=new Map()
   let rows,after=''
   do{
    rows=await request('?after='+encodeURIComponent(after))
    for(const row of rows)versions.set(row.item,row.revision)
    after=rows.at(-1)?.item
   }while(rows.length===500)
   for(const key of new Set([...versions.keys(),...Object.keys(meta.dirty)])){
    const remote=versions.get(key),q='?item='+encodeURIComponent(key)
    if(remote&&remote!==meta.versions[key]){
     if(modal.open&&isInk(key)){deferred=true;continue}
     const row=await request(q)
     if(modal.open&&isInk(key)){deferred=true;continue}
     if(meta.dirty[key]){
      const value=isInk(key)?await inkStore(key.slice(4)):last[key]??null
      if(!same(value,row.value)){
       if(key.endsWith('/best')||key.endsWith('/passed')){
        if(+row.value>=+value){await apply(key,row.value);delete meta.dirty[key];refresh=true}
       }else if(!['last','started','bpm'].includes(key)&&!key.startsWith('positions/')){
        problems.set(key,row);continue
       }
      }else delete meta.dirty[key]
     }else{
      if((key==='last'&&location.hash.startsWith('#lesson/'))||document.activeElement?.matches('input,textarea,select')||modal.open){deferred=true;continue}
      await apply(key,row.value);refresh=true
     }
     meta.versions[key]=row.revision;persist()
    }
    const ticket=meta.dirty[key]
    if(!ticket||problems.has(key))continue
    const value=isInk(key)?await inkStore(key.slice(4)):last[key]??null
    if(value===undefined)continue
    const result=await request(q,{base:meta.versions[key]||'',value})
    if(!result){again=true;continue}
    meta.versions[key]=result.revision
    if(meta.dirty[key]===ticket)delete meta.dirty[key]
    persist()
   }
   if(refresh&&location.hash.startsWith('#lesson/')&&!modal.open&&!document.activeElement?.matches('input,textarea,select')){
    const notes=$('.lesson textarea')
    if(notes)notes.value=state.notes[state.last]||''
    if($('#history'))$('#history').innerHTML=takeHistory(state.last)
   }
   if(refresh&&!modal.open&&!document.activeElement?.matches('input,textarea,select')&&['','#studio','#progress','#lessons','#books'].includes(location.hash)){
    const y=scrollY;render();scrollTo(0,y)
   }
   update(problems.size?'Review conflicting changes below':deferred?'Some updates will load after editing':Object.keys(meta.dirty).length?'Changes waiting':'Synced · '+new Date().toLocaleTimeString())
  }catch(e){update((navigator.onLine?e.message:'Offline')+' · retry pending')}
  finally{busy=false;if(again){again=false;setTimeout(sync,1250)}}
 }
 function boot(){
  if(!member)return
  try{
   const stored=localStorage.getItem(metaKey)
   last=flatten()
   if(stored)meta=JSON.parse(stored)
   else{
    for(const key of Object.keys(last))if(!['last','bpm'].includes(key)||state.started||key==='bpm'&&state.bpm!==60)meta.dirty[key]=++serial
   }
   serial=Math.max(0,...Object.values(meta.dirty));persist()
  }catch{return update('Browser storage unavailable')}
  window.addEventListener('online',sync)
  window.addEventListener('offline',()=>update('Offline · changes stay here'))
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
  setInterval(()=>{if(!document.hidden)sync()},60000)
  sync()
 }
 function panel(){
 const events=Object.entries(state.activity||{}).sort(([a],[b])=>b.localeCompare(a)).slice(0,50)
 const history=events.length?'<details><summary>Recent results</summary>'+events.map(([key,value])=>'<p>'+new Date(Number(key.split('-')[0])).toLocaleDateString()+' · '+safeName(value)+'</p>').join('')+'</details>':''
 return '<div class=panel><div class="row wrap"><b>Student workspace</b><button class=outline onclick="workspaceSync.sync()">Sync now</button></div><p id=syncLabel role=status></p><div style="overflow-wrap:anywhere" id=syncProblems></div>'+history+'</div>'}
 return {boot,sync,changed,mark,panel,paint:()=>update(status)}
})()

function documentKey(book,score){
 return (score?'score':'book')+':'+book.id+':'+book.etag
}
function readingPosition(book,score){
 return state.positions?.[documentKey(book,score)]||1
}
function bookmarkTools(docKey,mobile){
 const container=document.createElement('div')
 container.className='pageMarks'
 container.innerHTML='<button aria-label="Bookmark page">☆</button><select aria-label="Jump to bookmark"></select>'
 const [star,menu]=container.children
 if(mobile)$('.bookTop strong').after(container)
 else modal.querySelector('.row b').after(container)
 let current
 function draw(){
  const on=!!state.bookmarks?.[docKey+':'+current]
  star.textContent=on?'★':'☆';star.setAttribute('aria-pressed',on)
  const pages=Object.keys(state.bookmarks||{}).filter(k=>k.startsWith(docKey+':')&&state.bookmarks[k]).map(k=>Number(k.split(':').pop())).sort((a,b)=>a-b)
  menu.replaceChildren(new Option('Pages',''),...pages.map(n=>new Option('p. '+n,n)));menu.hidden=!pages.length
 }
 star.onclick=()=>{
  if(!current)return
  state.bookmarks??={}
  const key=docKey+':'+current
  state.bookmarks[key]=!state.bookmarks[key];save();draw()
 }
 menu.onchange=()=>{
  if(!menu.value)return
  const field=$('#pageNo');field.value=menu.value;field.dispatchEvent(new Event('change'));menu.value=''
 }
 return n=>{
  current=n;state.positions??={};state.positions[docKey]=n;save();draw()
 }
}

function logActivity(text){
 state.activity??={}
 state.activity[Date.now()+'-'+crypto.randomUUID()]=text
}
