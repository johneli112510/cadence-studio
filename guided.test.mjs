import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {memberLibrary} from './catalog.js'
import {learningReport} from './workspace.js'
const index=readFileSync(new URL('./public/index.html',import.meta.url),'utf8')
const client=index.slice(index.indexOf('const {courses,study'),index.indexOf('const kit='))
function load(policy){
 const window={}
 Function('window',memberLibrary(policy))(window)
 return Function('window','studioData',client+';return {courses,study,assigned,lessonId,lessonIndex,lessonCourse,available}')(window,window.CONSERVATORY)
}
const full=load({})
const seen=new Set(),titles=new Set()
for(let c=0;c<12;c++){
 assert.equal(full.courses[c].length,48)
 for(let i=0;i<48;i++){
  const id=full.lessonId(c,i)
  if(i<6&&c<6)assert.equal(id,c*6+i)
  assert.equal(full.lessonIndex(id),i)
  assert.equal(full.lessonCourse(id),c)
  if(c<6)assert.ok(full.study[id][0].length)
  else if(c===6)assert.ok(id>=288&&full.courses[c][i].length===5)
  else{
   const [,p,task,check]=full.courses[c][i]
   assert.ok(+p>=1&&+p<=([48,44,50,49,33][c-7])&&task&&check)
   assert.deepEqual(full.study[id][0],[(c+4)+'-'+p])
  }
  seen.add(id);titles.add(full.courses[c][i][0])
 }
}
assert.equal(seen.size,576)
assert.equal(titles.size,576)
assert.equal(full.assigned,576)
for(let id=288;id<336;id++){
 const [a,b=a]=full.courses[6][id-288][1].split('–').map(Number)
 assert.ok(a>0&&b>=a&&b<=87)
 const tech=full.study[id][0].filter(k=>k.startsWith('10-'))
 assert.ok(tech.length&&tech.every(k=>Number(k.slice(3))>=12&&Number(k.slice(3))<=135))
 assert.deepEqual(full.study[id][0].filter(k=>k.startsWith('9-')),Array.from({length:b-a+1},(_,n)=>'9-'+(a+n)))
}
for(const slot of ['9','10']){
 const only=load({courses:['6'],books:[slot]})
 for(const [keys] of only.study.slice(288))assert.ok(keys.length&&keys.every(k=>k.startsWith(slot+'-')))
}
assert.equal(load({courses:['6'],books:[]}).study.flatMap(s=>s[0]).length,0)
assert.equal(load({courses:['6']}).assigned,48)
for(const c of [7,8,9,10,11]){
 const only=load({courses:[String(c)],books:[]})
 assert.equal(only.assigned,48)
 assert.equal(only.study.flatMap(s=>s[0]).length,0)
}
const one=load({courses:['1'],books:[]})
assert.equal(one.assigned,48)
assert.ok(!one.available(0)&&one.available(1))
assert.equal(one.study.flatMap(s=>s[0]).length,0)
assert.equal(load({courses:[]}).assigned,0)
const db={prepare:sql=>({run:async()=>{},bind:()=>({all:async()=>({results:sql.includes('done/')?[...seen].map(id=>({item:'done/'+id,data:'"01/01/2027"'})):[]})})})}
const report=await learningReport(db,'student')
for(const course of report.courses)assert.deepEqual(course.done.map(d=>d.lesson).sort((a,b)=>a-b),Array.from({length:48},(_,i)=>i+1))

const limits=[185,31,49,1,356,34,19,22,50,87,141,48,44,50,49,33]
const slots=[[0,3,4],[3,5,8],[3,6],[0,2,3,4,7],[2],[1],[9,10],[11],[12],[13],[14],[15]]
for(const id of seen){
 const keys=full.study[id][0]
 assert.ok(keys.length)
 for(const key of keys){
  assert.match(key,/^\d+-\d+$/)
  const [slot,page]=key.split('-').map(Number)
  assert.ok(slots[full.lessonCourse(id)].includes(slot),id+' '+key)
  assert.ok(page>0&&page<=limits[slot],key)
 }
}
