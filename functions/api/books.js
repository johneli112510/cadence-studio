const base = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}
const json = (value,status=200)=>Response.json(value,{status,headers:base})
const fail = (error,status)=>json({error},status)

const valid=id=>/^(?:[0-8]|[a-f0-9]{32})$/.test(id)

export async function onRequest({request:r,env}) {
 const bucket=env.BOOKS, secret=env.BOOKS_KEY
 if(!bucket)return fail('Book storage is unavailable.',503)
 const u=new URL(r.url),id=u.searchParams.get('id')
 const privateScore=u.pathname==='/api/private-scores'
 const score=privateScore||u.pathname==='/api/scores'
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
    const page=await bucket.list({prefix,cursor,include:['customMetadata']})
    for(const o of page.objects){
     const token=o.key.slice(prefix.length,-4)
     if(valid(token)&&o.key.endsWith('.pdf'))books.push({id:token,size:o.size,name:o.customMetadata?.name||'PDF',etag:o.httpEtag})
    }
    cursor=page.truncated?page.cursor:undefined
   }while(cursor)
   return json({books})
  }
  if(!valid(id||''))return fail('Unknown book.',400)
  const key=prefix+id+'.pdf'
  if(r.method==='PUT'){
   const size=Number(r.headers.get('Content-Length'))
   if(!r.body||!size||size>90*1024*1024)return fail('Select a PDF up to 90 MiB.',413)
   if(r.headers.get('Content-Type')!=='application/pdf')return fail('PDF required.',415)
   let name=(r.headers.get('X-Book-Name')||'Book').slice(0,140)
   if(score){
    name=r.headers.get('X-Score')||''
    if(name.length>1750||!name)return fail('Shorten the title or composer.',400)
    let data
    try{data=JSON.parse(decodeURIComponent(name))}catch{return fail('Invalid score.',400)}
    if(!data||typeof data.title!=='string'||!data.title.trim()||!Number.isInteger(data.course)||data.course<0||data.course>5||!Number.isInteger(data.level)||data.level<0||data.level>3)return fail('Invalid score details.',400)
    if(!privateScore&&r.headers.get('X-Publish')!=='yes')return fail('Confirm publishing rights.',400)
   }
   const previous=r.headers.get('If-Match')
   const condition=previous?{etagMatches:previous.replaceAll('"','')}:{etagDoesNotMatch:'*'}
   const obj=await bucket.put(key,r.body,{onlyIf:condition,customMetadata:{name},httpMetadata:{contentType:'application/pdf'}})
   return obj?json({saved:true}):fail('Book changed. Refresh the list before replacing.',409)
  }
  if(r.method!=='GET')return fail('Method not allowed.',405)
  const range=r.headers.get('Range')
  if(range&&!/^bytes=\d+-\d*$/.test(range))return fail('Invalid byte range.',416)
  const obj=await bucket.get(key,range?{range:r.headers}:{})
  if(!obj)return fail('Book not found.',404)
  const version=u.searchParams.get('v')
  if(version && version!==obj.etag){
   await obj.body.cancel()
   return fail('Book updated. Refresh your library.',409)
  }
  const h={...base,'Cache-Control':privateScore?'private, no-store':version?'public, max-age=86400, immutable, no-transform':'no-cache, no-transform','Content-Type':'application/pdf','Content-Disposition':'attachment; filename="book.pdf"','Accept-Ranges':'bytes','ETag':obj.httpEtag,'Content-Length':String(obj.size)}
  if(range&&obj.range){
   const {offset,length}=obj.range
   h['Content-Range']='bytes '+offset+'-'+(offset+length-1)+'/'+obj.size
   h['Content-Length']=String(length)
   return new Response(obj.body,{status:206,headers:h})
  }
  return new Response(obj.body,{headers:h})
 }catch(e){return String(e).includes('10039')?fail('Invalid byte range.',416):fail('R2 operation failed. Check the binding and try again.',502)}
}

