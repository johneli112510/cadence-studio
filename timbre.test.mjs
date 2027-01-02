import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

function makeParam(initial=0){
 const events=[]
 return {
  value:initial,
  events,
  setValueAtTime(v,t){events.push(['set',v,t]);this.value=v},
  linearRampToValueAtTime(v,t){events.push(['lin',v,t]);this.value=v},
  exponentialRampToValueAtTime(v,t){events.push(['exp',v,t]);this.value=v},
  setTargetAtTime(v,t,tc){events.push(['target',v,t,tc]);this.value=v}
 }
}

function makeCtx(sampleRate=44100){
 const oscs=[],filters=[],gains=[],buffers=[],waves=[]
 const ctx={
  sampleRate,
  currentTime:0,
  oscs,filters,gains,buffers,waves,
  createOscillator(){
   const o={
    frequency:makeParam(440),
    detune:makeParam(0),
    wave:null,
    started:null,
    stopped:null,
    onended:null,
    connect(){},
    setPeriodicWave(w){this.wave=w},
    start(t){this.started=t},
    stop(t){this.stopped=t}
   }
   oscs.push(o)
   return o
  },
  createBiquadFilter(){
   const f={type:'',frequency:makeParam(350),Q:makeParam(1),connect(){}}
   filters.push(f)
   return f
  },
  createGain(){
   const g={gain:makeParam(1),disconnected:false,connect(){},disconnect(){this.disconnected=true}}
   gains.push(g)
   return g
  },
  createPeriodicWave(real,imag){
   const w={real:Array.from(real),imag:Array.from(imag)}
   waves.push(w)
   return w
  },
  createBuffer(channels,length,sr){
   const data=new Float32Array(length)
   const b={channels,length,sampleRate:sr,getChannelData:()=>data}
   buffers.push(b)
   return b
  },
  createBufferSource(){
   const s={buffer:null,loop:false,started:null,stopped:null,connect(){},start(t){this.started=t},stop(t){this.stopped=t}}
   oscs.push(s)
   return s
  }
 }
 return ctx
}

function loadTimbre(){
 let activeCtx=makeCtx()
 const bus={id:'bus'}
 const fallbackCalls=[]
 const pianoCalls=[]
 const grandEngine=(vol)=>({
  vol,
  strike(m){
   const rec={midi:m,muted:false}
   pianoCalls.push(rec)
   return {mute(){rec.muted=true}}
  }
 })
 const tone=(m,d)=>{
  const rec={midi:m,duration:d,stopped:false}
  fallbackCalls.push(rec)
  return {stop(){rec.stopped=true}}
 }
 const audio=()=>{}
 const src=readFileSync('public/timbre.js','utf8')
 const getFn=Function('getCtx','setCtx','bus','audio','tone','grandEngine',
  `let ctx=getCtx();const sync=()=>{ctx=getCtx()};${src};return {instrumentTone,setLocalCtx(c){ctx=c;setCtx(c)}}`)
 const mod=getFn(()=>activeCtx,c=>{activeCtx=c},bus,audio,tone,grandEngine)
 return {
  instrumentTone:mod.instrumentTone,
  fallbackCalls,
  pianoCalls,
  getCtx:()=>activeCtx,
  swapCtx(c){mod.setLocalCtx(c)}
 }
}

const pitchedNonPiano=[1,2,3,4,7,8,9,10,11]

test('all pitched non-piano courses render valid frequency, filter and envelope across octaves',()=>{
 const {instrumentTone,getCtx}=loadTimbre()
 const ctx=getCtx()
 for(const c of pitchedNonPiano){
  for(const m of [48,60,69,81]){
   const beforeOsc=ctx.oscs.length
   const beforeGain=ctx.gains.length
   const d=0.8
   const handle=instrumentTone(c,m,d)
   const expectedHz=440*2**((m-69)/12)
   const osc=ctx.oscs[beforeOsc]
   assert.ok(Math.abs(osc.frequency.value-expectedHz)<1e-6,`course ${c} midi ${m} frequency`)
   assert.ok(osc.wave&&osc.wave.imag.length>=6,`course ${c} wave harmonics`)
   const env=ctx.gains[beforeGain]
   const endEvent=env.gain.events.at(-1)
   assert.equal(endEvent[0],'lin',`course ${c} closes with linear ramp`)
   assert.equal(endEvent[1],0,`course ${c} ends at silence`)
   assert.ok(Math.abs(endEvent[2]-(ctx.currentTime+d))<1e-6,`course ${c} ends at t+d`)
   for(const [,v,t] of env.gain.events){
    assert.ok(Number.isFinite(v)&&v>=0&&v<=0.25,`course ${c} gain bounds: ${v}`)
    assert.ok(Number.isFinite(t)&&t>=ctx.currentTime&&t<=ctx.currentTime+d+1e-6,`course ${c} event time bounds`)
   }
   assert.equal(typeof handle.stop,'function')
   ctx.currentTime+=1
  }
 }
 // Noise buffer is reused across notes on the same AudioContext
 assert.equal(ctx.buffers.length,1)
})

test('short pluck notes clamp noise ramp within note duration',()=>{
 const {instrumentTone,getCtx}=loadTimbre()
 const ctx=getCtx()
 const d=0.02
 instrumentTone(9,69,d)
 const noiseGain=ctx.gains.at(-1)
 for(const [,v,t] of noiseGain.gain.events){
  assert.ok(Number.isFinite(v))
  assert.ok(t<=ctx.currentTime+d+1e-6,`noise ramp ${t} must not exceed end ${ctx.currentTime+d}`)
 }
})

test('piano delegates to grandEngine and unprofiled courses fall back to tone()',()=>{
 const {instrumentTone,pianoCalls,fallbackCalls}=loadTimbre()
 const p=instrumentTone(0,60,0.5)
 assert.equal(pianoCalls.length,1)
 assert.equal(pianoCalls[0].midi,60)
 assert.equal(pianoCalls[0].muted,false)
 p.stop()
 assert.equal(pianoCalls[0].muted,true)

 const fb=instrumentTone(5,62,0.4)
 assert.equal(fallbackCalls.length,1)
 assert.deepEqual({midi:fallbackCalls[0].midi,duration:fallbackCalls[0].duration},{midi:62,duration:0.4})
 fb.stop()
 assert.equal(fallbackCalls[0].stopped,true)
})

test('stop() fades out safely and AudioContext swap resets caches',()=>{
 const {instrumentTone,getCtx,swapCtx}=loadTimbre()
 const ctx1=getCtx()
 const h1=instrumentTone(8,55,1.0)
 h1.stop()
 h1.stop() // safe no-op
 assert.equal(ctx1.oscs[0].stopped,0.03)

 // Calling stop() after note end does not call src.stop() in the past
 ctx1.currentTime=5
 const h2=instrumentTone(1,69,0.2)
 ctx1.currentTime=6
 h2.stop()
 assert.equal(ctx1.oscs.at(-1).stopped,5.2)

 // New AudioContext resets noise buffer & wave cache
 const ctx2=makeCtx(48000)
 swapCtx(ctx2)
 instrumentTone(1,69,0.5)
 assert.equal(ctx2.buffers.length,1)
 assert.equal(ctx2.waves.length,1)
})
