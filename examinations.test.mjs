import assert from 'node:assert/strict'
import {examinations} from './examinations.js'
const store=new Map()
const bucket={
 get:k=>store.get(k),
 put(k,v,{onlyIf}){
  if(store.get(k)?.etag!==onlyIf.etagMatches)return null
  store.set(k,{etag:crypto.randomUUID(),json:()=>JSON.parse(v)})
  return true
 }
}
const learner={id:'b'.repeat(32),name:'A Student',status:'approved',policy:{courses:['1']}}
const admin={id:'owner'}
const run=(b,user=learner)=>examinations(bucket,user,{term:4,...b},()=>({user:learner}),x=>x,(error,status=400)=>({error,status}))
assert.equal((await run({op:'list',term:0})).status,403)
assert.equal((await run({op:'list',student:learner.id})).status,403)
assert.equal((await run({op:'start',student:learner.id,kind:0},admin)).status,403)
assert.deepEqual((await run({op:'list'})).terms,[4,5,6,7])
assert.equal((await run({op:'submit',token:'fake',score:100})).status,409)
for(let kind=0;kind<4;kind++){
 const exam=await run({op:'start',kind})
 const {active}=await bucket.get('exams/v2/'+learner.id+'/4').json()
 assert.ok(!exam.questions?.some(q=>q.answer))
 const answers=kind===3?Array.from({length:8},(_,i)=>i*60000/exam.bpm):active.questions.map(q=>q.answer)
 if(kind===0)answers[0]=active.questions[0].choices.find(x=>x!==answers[0])
 const payload={op:'submit',token:exam.token,answers}
 const result=await run(payload)
 assert.equal(result.result.score,kind?100:80)
 assert.equal(result.certificate,undefined)
 assert.equal((await run(payload)).status,409)
}
const key='practice/v1/'+learner.id
store.set(key,{json:()=>[{jury:4,status:'Completed',history:[{at:Date.now()}]}]})
const {certificate}=await run({op:'list'})
assert.equal(certificate.name,learner.name)
assert.equal((await run({op:'list',student:learner.id},admin)).certificate.code,certificate.code)
assert.equal((await run({op:'list',term:5})).certificate,undefined)
const retry=await run({op:'start',kind:3})
const res=await run({op:'submit',answers:[0,1,2,3,4,5,6,7],token:retry.token})
assert.equal(res.result.score,0)
assert.equal(res.best[3],100)
assert.equal(res.history.length,5)
for(let term=0;term<24;term++)for(let kind=0;kind<3;kind++){
 const exam=await run({op:'start',term,kind},admin)
 assert.equal(exam.questions.length,5)
 for(const q of exam.questions)assert.equal(new Set(q.choices).size,4)
}
