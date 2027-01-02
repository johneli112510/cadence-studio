import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const lib=Function(readFileSync('public/chords.js','utf8')+';return studioChords')()
const familiar=Function('return '+readFileSync('public/strings.js','utf8').split('const chordData=')[1].split('const drills=')[0])()
test('All guitar shapes match piano chords and fit their fret window',()=>{
 for(let r=0;r<12;r++)for(let q=0;q<7;q++){
  const [name,pos,,hand,shape]=lib.guitar(r,q,familiar)
  const notes=new Set()
  const start=[1,5,8,4,3][pos]
  Array.from(shape).forEach((n,i)=>{
   if(n==='x'||n==='0')assert.equal(hand[i],n)
   else {assert.ok(+n>=start&&+n<start+5,name);assert.match(hand[i],/[1-4]/)}
   if(n!=='x')notes.add(([40,45,50,55,59,64][i]+Number(n)-r)%12)
  })
  assert.deepEqual(notes,new Set(lib.intervals[q]||[null,null,null,null,null,[0,5,7],[0,3,7,9]][q]),name)
 }
 assert.equal(lib.spelling(0,4),'C · E♭ · G · B♭')
 assert.equal(lib.spelling(7,2),'G · B · D · F')
})
