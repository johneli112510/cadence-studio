import assert from 'node:assert/strict'
import {assignments,practiceAudio} from './assignments.js'
const db=new Map()
const bucket={
 get:(key,opts)=>opts?{body:db.get(key).bytes.slice(opts.range.offset,opts.range.offset+opts.range.length)}:db.get(key),
 put(key,value,{onlyIf}){
  if(db.get(key)?.etag!==onlyIf.etagMatches)return null
  db.set(key,{bytes:value,etag:crypto.randomUUID(),json:()=>JSON.parse(value)})
  return true
 }
}
const student='a'.repeat(32),other='b'.repeat(32)
const run=(id,b)=>assignments(bucket,{id},b,()=>({user:{status:'approved'}}),x=>x,(error,status=400)=>({error,status}))
const teach=b=>run('owner',{student,...b})
const create={op:'create',title:'Piano',note:'Keep a steady beat',due:'2099-02-28'}
assert.ok((await teach({...create,due:'2099-02-29'})).error)
const task=(await teach(create)).items[0].id
assert.equal((await run(other,{op:'list'})).items.length,0)
assert.equal((await run(other,{op:'list',student})).status,403)
assert.equal((await run(student,create)).status,403)
const submission={op:'submit',version:0,task,note:'60 bpm'}
assert.equal((await run(student,submission)).items[0].status,'Submitted')
assert.equal((await run(student,submission)).status,409)
const review={op:'revise',version:1,task,note:'Try 66 bpm'}
assert.equal((await run(student,review)).status,403)
await teach(review)
await run(student,{...submission,version:2})
assert.equal((await teach({...review,version:3,op:'complete'})).items[0].history.length,4)
assert.equal((await run(student,{...submission,version:4})).status,403)

const next=(await teach(create)).items[0].id
const origin='https://practice.test'
const media=(request,id)=>practiceAudio(request,bucket,{id},()=>({user:{status:'approved'}}),x=>x,(error,status=400)=>({error,status}))
const upload=bytes=>{
 const form=new FormData()
 form.append('audio',new Blob([bytes]),'test.wav')
 form.append('task',next)
 form.append('version','0')
 return media(new Request(origin,{method:'POST',body:form,headers:{Origin:origin,'Content-Length':'512'}}),student)
}
assert.equal((await upload('not audio')).status,400)
const take=(await upload('RIFF1234WAVEdata')).items[0].history[0]
const url=origin+'/?student='+student+'&clip='+take.audio.clip
assert.equal((await media(new Request(url),other)).status,403)
const partial=await media(new Request(url,{headers:{Range:'bytes=0-1'}}),'owner')
assert.equal(partial.status,206)
assert.equal(await partial.text(),'RI')
assert.equal((await media(new Request(url,{headers:{Range:'bytes=99-'}}),student)).status,416)
const assess={op:'complete',task:next,note:'Good control',version:1}
assert.equal((await teach({...assess,grades:[0,1,2,6]})).status,400)
const grades=[3,4,5,4]
await teach({...assess,grades})
assert.deepEqual((await run(student,{op:'list'})).items[0].history[1].grades,grades)

const limited=(id,b)=>assignments(bucket,{id,policy:{courses:['1']}},b,()=>({user:{status:'approved',policy:{courses:['1']}}}),x=>x,(error,status=400)=>({error,status}))
assert.deepEqual((await limited(student,{op:'list'})).terms,[4,5,6,7])
assert.equal((await limited('owner',{student,...create,jury:0})).status,403)
const exam=(await limited('owner',{student,...create,jury:4})).items[0]
assert.equal((await teach({...create,jury:4})).status,409)
assert.equal((await run(student,{...submission,task:exam.id})).status,400)
const form=new FormData()
form.append('audio',new Blob(['RIFF1234WAVEdata']),'jury.wav')
form.append('task',exam.id)
form.append('version','0')
const takeRequest=()=>new Request(origin,{method:'POST',body:form,headers:{Origin:origin,'Content-Length':'512'}})
assert.equal((await practiceAudio(takeRequest(),bucket,{id:student,policy:{courses:[]}},null,x=>x,(error,status)=>({error,status}))).status,403)
assert.equal((await media(takeRequest(),student)).items[0].status,'Submitted')
assert.equal((await teach({...assess,task:exam.id})).status,400)
assert.equal((await teach({...assess,task:exam.id,grades})).items[0].status,'Completed')

assert.equal((await teach({...create,jury:48})).status,403)
for(let c=6;c<12;c++){
 const task=(await teach({...create,jury:4*c+3})).items[0].id
 form.set('task',task)
 assert.equal((await media(takeRequest(),student)).items[0].status,'Submitted')
 assert.equal((await limited('owner',{student,...assess,task,grades})).status,403)
 assert.equal((await run(other,{...assess,task,grades})).status,403)
 assert.equal((await teach({...assess,task,grades})).items[0].status,'Completed')
}
