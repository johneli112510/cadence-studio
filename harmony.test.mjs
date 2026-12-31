import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(new URL('./public/'+file+'.js',import.meta.url),'utf8')
const theory=read('theory')
const {harmonyData,theoryPath,fifthKeys,fifthMinors}=Function('window',
 theory.slice(theory.indexOf('function keyData'),theory.indexOf('function showKey'))+read('harmony')+
 ';return {harmonyData,theoryPath,fifthKeys,fifthMinors}')({})
test('16 lessons with two distinct quizzes each',()=>{
 assert.equal(theoryPath.length,16)
 for(const lesson of theoryPath){
  assert.equal(lesson.length,8)
  for(const [prompt,...choices] of lesson.slice(6)){
   assert.ok(prompt)
   assert.equal(new Set(choices).size,3)
  }
 }
})
for(const minor of [false,true])for(let i=0;i<12;i++){
 const key=(minor?fifthMinors:fifthKeys)[i]
 test(key+(minor?' minor':' major')+' scale and inversions',()=>{
  const {notes,triad}=harmonyData(i,minor,false)
  assert.equal(notes[0].name,key)
  assert.deepEqual(notes.map(n=>n.midi-notes[0].midi),minor?[0,2,3,5,7,8,10,12]:[0,2,4,5,7,9,11,12])
  for(let d=0;d<7;d++)for(let inv=0;inv<3;inv++){
   const pitches=triad(d,inv).tones.map(n=>n.midi)
   assert.ok(pitches[0]<pitches[1]&&pitches[1]<pitches[2])
   assert.deepEqual(pitches.map(n=>n%12),[0,1,2].map(j=>notes[(d+2*((j+inv)%3))%7].midi%12))
  }
 })
}
