import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const skills=Function(readFileSync(new URL('./public/skills.js',import.meta.url),'utf8')+';return musicianship')()
test('Each staff spans four beats and has the correct answer key',()=>{
 for(let n=0;n<500;n++){
  const q=skills.read(n%10)
  assert.equal(q.beats.reduce((a,b)=>a+b),4)
  assert.equal(skills.staff(q).match(/<ellipse/g).length,q.steps.length)
  assert.equal(q.answer,(n%10<6?q.steps.map(s=>(q.bass?'GABCDEFGA':'EFGABCDEF')[s]):q.beats.map(b=>({1:'Quarter',2:'Half',4:'Whole'})[b])).join(' '))
 }
})
test('Audio items have a selectable answer and expected voicing',()=>{
 for(let n=0;n<500;n++){
  const i=n%10,q=skills.ear(i)
  assert.ok(q.opts.includes(q.answer))
  const pitches=q.groups.flat()
  assert.equal(pitches.length,i<4?2:i<7?4:3)
  if(i<4)assert.equal(Math.sign(pitches[1]-pitches[0]),i%2?-1:1)
  if(i>=7)assert.equal(pitches[2]-pitches[0]===7,q.answer==='Root position')
 }
})
