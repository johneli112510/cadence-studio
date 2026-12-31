import assert from 'node:assert/strict'
import {assignments} from './assignments.js'
const db=new Map()
const bucket={
 get:key=>db.get(key),
 put(key,value,{onlyIf}){
  if(db.get(key)?.etag!==onlyIf.etagMatches)return null
  db.set(key,{etag:crypto.randomUUID(),json:()=>JSON.parse(value)})
  return true
 }
}
const student='a'.repeat(32),other='b'.repeat(32)
const run=(id,b)=>assignments(bucket,{id},b,()=>({user:{status:'approved'}}),x=>x,(error,status)=>({error,status}))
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
