// Course-specific practice sounds. All pitches here are concert MIDI.
const instrumentTone=(()=>{
 const profiles={
  // Harmonics, attack seconds, brightness, breath/bow noise, vibrato cents
  1:[[1,.57,.38,.28,.21,.17,.14,.12,.11,.09,.08,.07],.063,3900,.052,9],
  2:[[1,.55,.29,.08,.02,-.12,-.09,-.035,.01,.035],.004,5200,.028,0],
  3:[[1,.36,.21,.14,.08,.06,.04,.02],.075,3100,.033,6],
  4:[[1,.21,.085,.03,.009],.045,6000,.13,0],
  7:[[1,.73,.44,.34,.23,.19,.1,.12,.09,.06,.04,.03],.079,2750,.064,8],
  8:[[1,.91,.65,.5,.39,.25,.24,.2,.14,.09,.08,.06,.055,.04,.03,.025],.093,2100,.073,7],
  9:[[1,.44,.16,-.15,-.12,.09,.065,.033],.003,6700,.072,0],
  10:[[1,.64,.49,.21,.16,.12,.06,.035,.025],.032,3750,.093,5],
  11:[[1,.045,.175,.023,.042,.009,.02],.022,6200,.085,0]
 }
 let noiseBuffer,context,piano
 const waves=new Map()
 function wave(c,f){
  if(c!==3&&waves.has(c))return waves.get(c)
  // Shape the sung vowel around fixed resonances as the note moves.
  const harmonics=c===3?Array.from({length:24},(_,i)=>{
   const hz=(i+1)*f
   const peak=(center,width)=>Math.exp(-(((hz-center)/width)**2))
   return (i===0?1:.23/(i+1))+.48*peak(740,140)+.28*peak(1180,170)+.09*peak(2650,300)
  }):profiles[c][0]
  const imag=Float32Array.from([0,...harmonics])
  const result=ctx.createPeriodicWave(new Float32Array(imag.length),imag)
  if(c!==3)waves.set(c,result)
  return result
 }
 return function instrumentTone(c,m,d=.95){
  if(c!==0&&!profiles[c])return tone(m,d)
  audio()
  if(typeof proStudio!=='undefined'){
   const sampled=proStudio.play(c,m,d)
   if(sampled)return sampled
  }
  if(context!==ctx){context=ctx;waves.clear();noiseBuffer=null;piano=null}
  if(c===0){
   piano??=grandEngine(.7)
   const note=piano.strike(m),timer=setTimeout(()=>note.mute(),d*1000)
   return {stop(){clearTimeout(timer);note.mute()}}
  }
  const [,rise,cutoff,texture,depth]=profiles[c],pluck=c===2||c===9
  const t=ctx.currentTime,end=t+d,f=440*2**((m-69)/12)
  const osc=ctx.createOscillator(),filter=ctx.createBiquadFilter(),env=ctx.createGain(),out=ctx.createGain()
  const sources=[osc]
  osc.setPeriodicWave(wave(c,f));osc.frequency.value=f
  filter.type='lowpass';filter.frequency.value=Math.max(cutoff,f*1.4)
  if(pluck)filter.frequency.exponentialRampToValueAtTime(Math.max(f*1.25,c===9?980:680),t+d*.68)
  osc.connect(filter);filter.connect(env);env.connect(out);out.connect(bus)
  const attack=t+Math.min(rise,d*.24)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(pluck?.18:.16,attack)
  if(pluck){
   env.gain.exponentialRampToValueAtTime(.0003,t+d*(c===9?.76:.97))
   env.gain.linearRampToValueAtTime(0,end)
  }
  else{
   env.gain.linearRampToValueAtTime(.125,end-Math.min(.13,d*.22))
   env.gain.linearRampToValueAtTime(0,end)
  }
  if(depth){
   const lfo=ctx.createOscillator(),amount=ctx.createGain()
   lfo.frequency.value=c===8?4.6:5.3
   amount.gain.setValueAtTime(0,t+d*.18)
   amount.gain.linearRampToValueAtTime(depth,t+d*.56)
   lfo.connect(amount);amount.connect(osc.detune);sources.push(lfo)
  }
  if(!noiseBuffer){
   noiseBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.39),ctx.sampleRate)
   const data=noiseBuffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  const noise=ctx.createBufferSource(),band=ctx.createBiquadFilter(),level=ctx.createGain()
  noise.buffer=noiseBuffer;noise.loop=true
  band.type='bandpass';band.frequency.value=Math.min(5900,2*f+(c===8?540:pluck?3200:950));band.Q.value=1.7
  level.gain.setValueAtTime(texture,t)
  if(pluck)level.gain.exponentialRampToValueAtTime(.0001,Math.min(end,t+.045))
  noise.connect(band);band.connect(level);level.connect(env);sources.push(noise)
  for(const src of sources){src.start(t);src.stop(end)}
  let done=false
  osc.onended=()=>{done=true;out.disconnect()}
  return {stop(){
   if(done)return
   done=true
   const now=ctx.currentTime
   out.gain.setTargetAtTime(0,now,.005)
   if(now<end)for(const src of sources)src.stop(Math.min(end,now+.03))
  }}
 }
})()
