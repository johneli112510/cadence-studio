const base = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}
const json = (value,status=200)=>Response.json(value,{status,headers:base})
const fail = (error,status)=>json({error},status)

const valid=id=>/^(?:[0-9]|1[0-5]|[a-f0-9]{32})$/.test(id)

function restricted(o){
 const access=o.customMetadata?.access
 return access?access!=='public':o.key.startsWith('scores/private/')
}
export async function onRequest({request:r,env,policy={}}) {
 const bucket=env.BOOKS, secret=env.BOOKS_KEY
 if(!bucket)return fail('Book storage is unavailable.',503)
 const u=new URL(r.url),id=u.searchParams.get('id')
 const privateScore=u.pathname==='/api/private-scores'
 const score=privateScore||u.pathname==='/api/scores'
 const assigned=score?policy.scores:policy.books
 if(id!==null&&assigned&&!assigned.includes(id))return fail("Not assigned.",403)
 const prefix=score?(privateScore?'scores/private/':'scores/public/'):'cadence/v1/'
 if(privateScore||r.method!=='GET'||u.searchParams.has('manage')||r.headers.has('Authorization')){
  if(!secret||secret.length<32)return fail('Configure BOOKS_KEY to manage uploads.',503)
  const enc=new TextEncoder(),a=enc.encode(r.headers.get('Authorization')||''),b=enc.encode('Bearer '+secret)
  if(a.length!==b.length||!crypto.subtle.timingSafeEqual(a,b))return fail('Check your upload key.',401)
 }
 if(r.headers.has('Origin')&&r.headers.get('Origin')!==u.origin)return fail('Origin mismatch',403)
 try{
  if(id===null&&r.method==='GET'){
   let books=[],cursor
   do{
    const page=await bucket.list({prefix:score?'scores/':prefix,cursor,include:['customMetadata']})
    for(const o of page.objects){
     if(score&&(!/^scores\/(private|public)\/[a-f0-9]{32}\.pdf$/.test(o.key)||restricted(o)!==privateScore))continue
     const token=o.key.split('/').pop().slice(0,-4)
     if(assigned&&!assigned.includes(token))continue
     if(valid(token)&&o.key.endsWith('.pdf'))books.push({id:token,size:o.size,name:o.customMetadata?.name||'PDF',etag:o.httpEtag,revision:o.version})
    }
    cursor=page.truncated?page.cursor:undefined
   }while(cursor)
   return json({books})
  }
  if(!valid(id||''))return fail('Unknown book.',400)
  if(score&&id.length!==32)return fail('Unknown score.',400)
  let key=prefix+id+'.pdf'
  const other=score?'scores/'+(privateScore?'public':'private')+'/'+id+'.pdf':null
  const match=r.headers.get('If-Match')
  let old
  if(score&&r.method!=='GET'){
   old=await bucket.head(key)||await bucket.head(other)
   if(old)key=old.key
   if(old?(!match||old.httpEtag!==match||old.version!==r.headers.get('X-Revision')):(match||r.method!=='PUT'))return fail('Score changed. Refresh the library.',409)
   if(r.method==='DELETE'){await bucket.delete(key);return json({deleted:true})}
  }
  const edit=score&&r.method==='PATCH'
  if(r.method==='PUT'||edit){
   const size=Number(r.headers.get('Content-Length'))
   if(!edit&&(!r.body||!size||size>90*1024*1024))return fail('Select a PDF up to 90 MiB.',413)
   if(!edit&&r.headers.get('Content-Type')!=='application/pdf')return fail('PDF required.',415)
   let name=(r.headers.get('X-Book-Name')||'Book').slice(0,140)
   if(score){
    name=r.headers.get('X-Score')||''
    if(name.length>1750||!name)return fail('Shorten the title or composer.',400)
    let data
    try{data=JSON.parse(decodeURIComponent(name))}catch{return fail('Invalid score.',400)}
    if(!data||typeof data.title!=='string'||!data.title.trim()||((data.course!==undefined||data.level!==undefined)&&(!Number.isInteger(data.course)||data.course<0||data.course>5||!Number.isInteger(data.level)||data.level<0||data.level>3)))return fail('Invalid score details.',400)
    if(!privateScore&&r.headers.get('X-Publish')!=='yes')return fail('Confirm publishing rights.',400)
   }
   const previous=r.headers.get('If-Match')
   const condition=previous?{etagMatches:previous.replaceAll('"','')}:{etagDoesNotMatch:'*'}
   let body=r.body
   if(edit){
    const source=await bucket.get(key)
    if(!source||source.version!==old.version)return fail('Score changed. Refresh the library.',409)
    body=source.body
   }
   const customMetadata=score?{name,access:privateScore?'private':'public'}:{name}
   const obj=await bucket.put(key,body,{onlyIf:condition,customMetadata,httpMetadata:{contentType:'application/pdf'}})
   return obj?json({saved:true}):fail('Book changed. Refresh the list before replacing.',409)
  }
  if(r.method!=='GET')return fail('Method not allowed.',405)
  const range=r.headers.get('Range')
  if(range&&!/^bytes=\d+-\d*$/.test(range))return fail('Invalid byte range.',416)
  const opts=range?{range:r.headers}:{}
  const obj=await bucket.get(key,opts)||(score?await bucket.get(other,opts):null)
  if(score&&obj&&restricted(obj)!==privateScore){await obj.body.cancel();return fail('Score not found.',404)}
  if(!obj)return fail('Book not found.',404)
  const version=u.searchParams.get('v')
  if(version && version!==obj.etag){
   await obj.body.cancel()
   return fail('Book updated. Refresh your library.',409)
  }
  const h={...base,'Cache-Control':'private, no-store, no-transform','Content-Type':'application/pdf','Content-Disposition':'attachment; filename="book.pdf"','Accept-Ranges':'bytes','ETag':obj.httpEtag,'Content-Length':String(obj.size)}
  if(range&&obj.range){
   const {offset,length}=obj.range
   h['Content-Range']='bytes '+offset+'-'+(offset+length-1)+'/'+obj.size
   h['Content-Length']=String(length)
   return new Response(obj.body,{status:206,headers:h})
  }
  return new Response(obj.body,{headers:h})
 }catch(e){return String(e).includes('10039')?fail('Invalid byte range.',416):fail('R2 operation failed. Check the binding and try again.',502)}
}


