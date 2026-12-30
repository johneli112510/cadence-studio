let bus,mediaNode,player,soundTimer,routeId=0
function sessionMode(type){
 try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type}catch{}
}
function soundMessage(text){
 const el=document.getElementById('soundStatus')
 if(!document.getElementById('soundSettings').open)text=''
 el.textContent=text;el.hidden=!text
}
function audio(){
 if(!micStream&&!take)sessionMode('playback')
 if(!ctx||ctx.state==='closed'){
  const AudioEngine=window.AudioContext||window.webkitAudioContext
  if(!AudioEngine){soundMessage('Audio unavailable. Open Cadence in Chrome or Safari.');throw Error('AudioContext unavailable')}
  clearRoute()
  ctx=new AudioEngine()
  bus=ctx.createGain();bus.connect(ctx.destination)
 }
 if(ctx.state!=='running'){
  const current=ctx
  const warn=()=>{if(ctx===current&&ctx.state!=='running')soundMessage('Audio paused. Tap Test sound to restart.')}
  try{ctx.resume().catch(warn)}catch{warn()}
  clearTimeout(soundTimer);soundTimer=setTimeout(warn,1000)
 }
}
function clearRoute(){
 routeId++
 if(player){player.pause();player.srcObject=null;player=null}
 mediaNode?.stream.getTracks().forEach(t=>t.stop());mediaNode=null
}
function directRoute(){
 clearRoute();bus.disconnect();bus.connect(ctx.destination)
}
async function checkSound(alternate=false){
 stop();resetEar();endDrone();stopLab()
 if(!alternate&&ctx){
  const old=ctx;clearRoute();ctx=null
  if(old.state!=='closed')old.close().catch(()=>{})
 }
 soundMessage('Starting audio…')
 try{
  audio()
  const current=ctx
  directRoute()
  const ticket=routeId
  let ready=Promise.resolve()
  if(alternate){
   mediaNode=ctx.createMediaStreamDestination()
   player=new Audio();player.playsInline=true;player.srcObject=mediaNode.stream
   bus.disconnect();bus.connect(mediaNode)
   ready=player.play()
  }
  await Promise.all([current.resume(),ready])
  if(ticket!==routeId||ctx!==current)return
  tone(69,1.6)
  soundMessage(''+(alternate?'Media playback':'Direct playback')+'. No sound? Check volume or Bluetooth.')
 }catch{
  if(bus)directRoute()
  soundMessage('Playback did not start. Check Chrome’s sound permission and tap Test sound again.')
 }
}
function recoverAudio(){
 if(!ctx||document.hidden)return
 if(ctx.state!=='running')audio()
 if(player?.paused)player.play().catch(()=>soundMessage('Tap Media output to resume.'))
}
document.addEventListener('click',recoverAudio,true)
window.addEventListener('pageshow',recoverAudio)
document.addEventListener('visibilitychange',recoverAudio)
