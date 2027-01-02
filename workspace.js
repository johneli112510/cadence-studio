const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'}})
const schema='CREATE TABLE IF NOT EXISTS workspace_items (account TEXT NOT NULL, item TEXT NOT NULL, revision TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY(account,item))'
let initialized
const allowed=/^(?:activity\/\d{13}-[a-f0-9-]{36}|bpm|started|last|skills\/[01]\/best|theory\/(?:[0-9]|1[0-5])\/best|(?:done|notes|reviews)\/(?:[0-9]|[1-9][0-9]|1[0-9]{2}|2[0-7][0-9]|28[0-9]|29[0-9]|3[0-9]{2}|4[0-9]{2}|5[0-6][0-9]|57[0-5])|terms\/(?:[0-9]|[1-3][0-9]|4[0-7])\/(?:work|notes|result|passed|scoreId|best)|sheetNotes\/[a-f0-9]{32}\/(?:bars|page|end|bpm|notes|stage)|(?:bookmarks|positions)\/[a-zA-Z0-9_.:"-]+|ink\/[a-zA-Z0-9_.:"-]+)$/
function valid(k,v){
 if(v===null)return true
 if(k==='last')return Number.isInteger(v)&&v>=0&&v<576
 if(k==='bpm')return Number.isInteger(v)&&v>=40&&v<=200
 if(k==='started'||k.endsWith('/passed')||k.startsWith('bookmarks/'))return typeof v==='boolean'
 if(k.startsWith('positions/'))return Number.isInteger(v)&&v>0
 if(k.endsWith('/stage')||k.endsWith('/best'))return Number.isInteger(v)&&v>=0&&v<=(k.endsWith('/best')?100:4)
 if(k.startsWith('reviews/'))return Array.isArray(v)&&v.length<=20&&v.every(x=>x&&typeof x.plan==='string'&&typeof x.date==='string'&&Number.isInteger(x.step)&&x.step>=0&&x.step<=3&&Number.isFinite(x.bpm)&&Array.isArray(x.scores)&&x.scores.length===4&&x.scores.every(n=>[0,1,2].includes(n)))
 if(k.startsWith('ink/'))return Array.isArray(v)&&v.every(s=>s&&['pen','highlight','erase'].includes(s.tool)&&Array.isArray(s.p)&&s.p.length>=2&&s.p.length%2===0&&s.p.every(Number.isFinite))
 if(k.startsWith('done/'))return typeof v==='string'&&/^[\d/.-]+$/.test(v)
 return typeof v==='string'
}
export async function workspace(r,env,id){
 const url=new URL(r.url),db=env.WORKSPACE
 if(r.headers.get('X-Cadence-Account')!==id)return reply({},403)
 if(!db)return reply({},503)
 if(!initialized)initialized=db.prepare(schema).run().catch(e=>{initialized=null;throw e})
 await initialized
 const item=url.searchParams.get('item')
 if(!item&&r.method==='GET'){
  const after=url.searchParams.get('after')||''
  const {results}=await db.prepare('SELECT item,revision FROM workspace_items WHERE account=? AND item>? ORDER BY item LIMIT 500').bind(id,after).all()
  return reply(results)
 }
 if(!item||item.length>220||!allowed.test(item))return reply({},400)
 const get=()=>db.prepare('SELECT revision,data FROM workspace_items WHERE account=? AND item=?').bind(id,item).first()
 if(r.method==='GET'){
  const row=await get()
  if(!row)return reply({},404)
  if(row.data==='@'){
   const obj=await env.BOOKS.get('workspace/v1/'+id+'/'+row.revision)
   if(!obj)return reply({},503)
   row.data=await obj.text()
  }
  return reply({revision:row.revision,value:JSON.parse(row.data)})
 }
 if(r.method!=='PUT'||r.headers.get('Origin')!==url.origin)return reply({},403)
 if(Number(r.headers.get('content-length')||Infinity)>8000000)return reply({},413)
 const {base,value}=await r.json()
 if(!valid(item,value)||typeof base!=='string'||base.length>36)return reply({},400)
 const revision=crypto.randomUUID(),data=JSON.stringify(value)
 const large=data.length>350000
 const path='workspace/v1/'+id+'/'
 if(large)await env.BOOKS.put(path+revision,data)
 const stmt=base?
  db.prepare('UPDATE workspace_items SET revision=?,data=? WHERE account=? AND item=? AND revision=?').bind(revision,large?'@':data,id,item,base):
  db.prepare('INSERT OR IGNORE INTO workspace_items(account,item,revision,data) VALUES(?,?,?,?)').bind(id,item,revision,large?'@':data)
 const {meta}=await stmt.run()
 if(!meta.changes){if(large)await env.BOOKS.delete(path+revision);return reply({},409)}
 if(base&&/^[0-9a-f-]{36}$/.test(base)&&item.startsWith('ink/'))await env.BOOKS.delete(path+base).catch(()=>{})
 return reply({revision})
}

// Owner reports use an explicit projection, never the general workspace payload.
export async function learningReport(db,id){
 await db.prepare(schema).run()
 const {results}=await db.prepare("SELECT item,data FROM workspace_items WHERE account=? AND data NOT IN ('null','@') AND (item GLOB 'done/*' OR item GLOB 'terms/*/passed' OR item GLOB 'terms/*/best')").bind(id).all()
 const courses=Array.from({length:12},()=>({done:[],passed:[],best:{}}))
 for(const row of results){
  const [group,index,field]=row.item.split('/'),n=Number(index),value=JSON.parse(row.data)
  if(group==='done'&&value&&n>=288){courses[Math.floor(n/48)].done.push({lesson:n%48+1,date:value});continue}
  if(group==='done'&&value)courses[n<36?Math.floor(n/6):Math.floor((n-36)/42)].done.push({lesson:n<36?n%6+1:(n-36)%42+7,date:value})
  if(group==='terms'){
   const course=courses[Math.floor(n/4)]
   if(field==='passed'&&value===true)course.passed.push(n%4+1)
   if(field==='best'&&typeof value==='number')course.best[n%4+1]=value
  }
 }
 const events=await db.prepare("SELECT item,data FROM workspace_items WHERE account=? AND item GLOB 'activity/*' AND data NOT IN ('null','@') AND length(data)<1500 ORDER BY item DESC LIMIT 50").bind(id).all()
 return {courses,activity:events.results.map(r=>({at:Number(r.item.slice(9,22)),text:JSON.parse(r.data)}))}
}
