import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=s=>readFileSync('public/'+s+'.js','utf8')
const study=Function(source('piano')+';return keyboardStudy')()
const chords=Function(source('chords')+';return studioChords')()
const studio=Function(source('pro')+';return proStudio')()
test('Every root and both hands retain chord tones through inversions',()=>{
 for(let r=0;r<12;r++)for(const hand of [0,1]){
  for(const chord of chords.intervals)for(let i=0;i<chord.length;i++){
   for(const form of [0,1]){
    const {offsets,fingers}=study(r,chord,i,form,hand)
    assert.equal(offsets[0],chord[i])
    assert.equal(offsets.length,fingers.length)
    assert.deepEqual(new Set(offsets.map(n=>n%12)),new Set(chord))
    assert.ok(offsets.every((n,j)=>!j||n>offsets[j-1]))
   }
  }
  for(const form of [2,3]){
   const s=study(r,[0,4,7],0,form,hand)
   assert.match(s.fingers,/^[12345]{8}$/)
   assert.equal(s.offsets.at(-1),12)
   assert.equal(s.offsets[2],form===2?4:3)
  }
 }
})
test('Fingering diagrams cover standard chromatic ranges and selected alternates',()=>{
 const lab=Function(source('lab').replace('return {open,button,diagram}','return {diagram,alternate}')+';return mainStudio')()
 for(const [c,low,high] of [[10,58,90],[11,60,86]])for(let m=low;m<=high;m++){
  assert.doesNotMatch(lab.diagram(c,m),/undefined/)
  if(lab.alternate(c,m))assert.notEqual(lab.diagram(c,m),lab.diagram(c,m,true))
 }
 const flute=source('flute')
 const chart=Function(flute.slice(flute.indexOf('const lower='),flute.indexOf('const names='))+';return chart')()
 assert.equal(chart.length,37)
 for(const keys of chart)assert.match(keys,/^[Tb123456gecsdD]+$/)
})
test('All eleven sound packs have decodable MP3 headers and valid key numbers',()=>{
 let count=0
 for(const c of [0,1,2,3,4,5,7,8,9,10,11]){
  const data=JSON.parse(readFileSync('public/voice'+c+'.json'))
  for(const [key,value] of Object.entries(data)){
   assert.ok(+key>=21&&+key<=108)
   const bytes=Buffer.from(value,'base64')
   assert.ok(bytes.length>3000)
   assert.equal(bytes.subarray(0,3).toString(),'ID3')
   count++
  }
 }
 assert.equal(count,55)
})
test('Automatic tuner estimates sharp and flat notes over the instrument range',()=>{
 const code=source('academy')
 const detect=Function(code.slice(code.indexOf('function detectPitch'),code.indexOf('async function listenPitch'))+';return detectPitch')()
 for(const rate of [44100,48000])for(const midi of [36,40,55,69,84,96])for(const cents of [-28,0,28]){
  const f=440*2**((midi-69+cents/100)/12)
  const values=Float32Array.from({length:4096},(_,i)=>.2*Math.sin(2*Math.PI*i*f/rate))
  const hit=studio.reading(detect(values,rate))
  assert.equal(hit.m,midi)
  assert.ok(Math.abs(hit.cents-cents)<=2)
 }
})
test('SATB starting drills stay within the playable range',()=>{
 const drills=Function('window',source('vocal')+';return vocalDrills')({})
 for(const [i,n] of [65,57,53,45].entries()){
  const [,prompt,steps]=drills[i+24]
  assert.ok(prompt&&steps.length>=5&&steps.every(x=>x+n>=40&&x+n<=84))
 }
})
