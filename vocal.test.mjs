import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load=f=>readFileSync(new URL('./public/'+f+'.js',import.meta.url),'utf8')
const academy=load('academy')
const detect=Function(academy.slice(academy.indexOf('function detectPitch'),academy.indexOf('async function listenPitch'))+';return detectPitch')()
const {vocalReading,vocalDrills,vocalLinks}=Function('window',load('vocal')+';return {vocalReading,vocalDrills,vocalLinks}')({})
assert.equal(vocalLinks.length,48)
for(const i of vocalLinks)assert.ok(vocalDrills[i])
assert.equal(vocalReading(0,60),null)
for(const rate of [44100,48000,96000]){
 assert.equal(detect(new Float32Array(4096),rate),0)
 for(const m of [40,48,57,60,69,72,80,84]){
  for(const cents of [-43,0,35]){
   const hz=440*2**((m-69+cents/100)/12)
   const buf=Float32Array.from({length:4096},(_,i)=>{
    const t=2*Math.PI*i*hz/rate
    return .4*Math.sin(t)+.11*Math.sin(t*2)+.04*Math.sin(t*3)
   })
   const r=vocalReading(detect(buf,rate),m)
   assert.equal(r.nearest,m)
   assert.ok(Math.abs(r.cents-cents)<=2)
  }
 }
}

import test from 'node:test'
test('Listen ends once, Loop repeats on the shared tempo and Stop cancels playback',()=>{
 const js=load('vocal')
 const listen=js.slice(js.indexOf(' function listen('),js.indexOf(' async function microphone'))
 const notes=[]
 let tick,delay,finished=0
 const player=Function('instrumentTone','setInterval','clearInterval','done',`
 let step,timer,osc
 const speed={value:'85'},pattern=[60,64,67],large={},detail={}
 function clear(){clearInterval(timer);osc?.stop()}
 function finish(){clear();done()}
 function nameOf(n){return n} function busy(){} function audio(){} function mark(){}
 ${listen}
 return {listen,clear}
 `)((c,n)=>{assert.equal(c,3);notes.push(n);return {stop(){}}},(fn,d)=>{tick=fn;delay=d;return 1},()=>{tick=null},()=>finished++)
 player.listen(false);tick();tick();tick()
 assert.equal(delay,60000/85)
 assert.equal(finished,1)
 assert.equal(tick,null)
 player.listen(true);tick();tick();tick()
 assert.deepEqual(notes,[60,64,67,60,64,67,60])
 assert.equal(finished,1)
 player.clear();assert.equal(tick,null)
})
