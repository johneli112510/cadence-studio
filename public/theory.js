const theoryLinks=[
 ['Virtual piano','piano'],['Piano chords','piano-chords'],['Circle of fifths','circle-of-fifths'],
 ['Intervals by ear','intervals'],['Note identification','note-identification'],['Guitar chords','basic-guitar-chords'],
 ['Guitar tuning','guitar-tuning-chart'],['Clefs and staff notes','clefs'],['Drum patterns','drum-patterns'],
 ['Paradiddle','paradiddle'],['Voice tuner','voice-tuner'],['Vocal ranges','vocal-ranges'],
 ['Rhythm challenge','rhythm-challenge'],['Chromatic tuner','chromatic-tuner'],['Scale finder','scale-finder'],
 ['Solfège','solfege'],['Key signatures','key-signatures'],['All muted.io tools','tools']
]
const theoryGroups=[[0,1,2,4],[13,4,16,3],[5,6,14,2],[10,11,15,3],[13,7,14,16],[8,9,12]]
function theoryPanel(c){
 return `${theoryEntry()}<details class="panel theory"><summary>Music theory · muted.io</summary>
 <h3>Practice with muted.io</h3>
 <label>Show tools for <select id=theoryCourse onchange="relatedTheory(+this.value)">${names.map((x,i)=>`<option value="${i}" ${c===i?'selected':''}>${x}</option>`).join('')}<option value="6">All instruments</option></select></label>
 <p class=muted>Opens in a new tab. Return here to continue your lesson.</p>
 <div id=theoryLinks>${resourceLinks(c)}</div>
 <hr><h3>Cadence · Explore a key</h3>
 <div class="row wrap"><select aria-label="Tonic" id=keyRoot onchange="showKey()">${'C Db D Eb E F F# G Ab A Bb B'.split(' ').map((x,i)=>`<option value="${i}" ${i===[0,2,4,0,7,0][c]?'selected':''}>${x}</option>`).join('')}</select>
 <select id=keyMode aria-label="Scale" onchange="showKey()"><option>Major</option><option>Natural minor</option></select>
 <button class=primary id=keyPlay onclick="playKey()">Play scale</button></div>
 <p>Tap a note to hear its pitch. Tap a Roman numeral to hear the triad built on that note.</p>
 <div id=keyGrid></div><p id=keyRead role=status></p>
 </details>`
}
function resourceLinks(c){
 const ids=c===6?theoryLinks.map((_,i)=>i):[...theoryGroups[c],17]
 return ids.map(i=>`<a href="https://muted.io/${theoryLinks[i][1]}/" target="_blank" rel="noopener noreferrer" onclick="endTheory();stop();endDrone();resetEar()">${theoryLinks[i][0]} ↗</a>`).join('')
}
function relatedTheory(c){$('#theoryLinks').innerHTML=resourceLinks(c)}
let theoryTimer,theorySounds=[],keyNotes=[]
function endTheory(){
 clearTimeout(theoryTimer);theoryTimer=null
 theorySounds.forEach(o=>o.stop());theorySounds=[]
 if($('#keyPlay'))$('#keyPlay').textContent='Play scale'
 document.querySelectorAll('#keyGrid .playing').forEach(el=>el.classList.remove('playing'))
}
function keyData(root,minor,spelling){
 const name=spelling||(minor?'C C# D Eb E F F# G G# A Bb B':'C Db D Eb E F F# G Ab A Bb B').split(' ')[root]
 const steps=minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]
 const letters='CDEFGAB'
 return Array.from({length:12},(_,i)=>{
  const j=(letters.indexOf(name[0])+i)%7,midi=60+root+steps[i%7]+12*Math.floor(i/7)
  const delta=(midi-[0,2,4,5,7,9,11][j]+6)%12-6
  return {midi,name:letters[j]+(delta<0?'♭':'♯').repeat(Math.abs(delta))}
 })
}
function showKey(){
 endTheory()
 const minor=$('#keyMode').selectedIndex
 keyNotes=keyData(+$('#keyRoot').value,minor)
 const root=$('#keyRoot')
 Array.from(root.options).forEach((o,i)=>o.textContent=keyData(i,minor)[0].name)
 const roman=(minor?'i ii° III iv v VI VII i':'I ii iii IV V vi vii° I').split(' ')
 $('#keyGrid').innerHTML=[0,1].map(chord=>roman.map((x,i)=>`<button onclick="hearDegree(${i},${chord})" aria-label="${chord?'Triad '+x:'Note '+keyNotes[i].name}">${chord?x:keyNotes[i].name}</button>`).join('')).join('')
 $('#keyRead').textContent='Try '+(minor?'i · iv · v · i':'I · IV · V · I')+'. Listen for the return home.'
}
function hearDegree(i,chord){
 endTheory();stop();resetEar();endDrone()
 const notes=(chord?[i,i+2,i+4]:[i]).map(k=>keyNotes[k])
 theorySounds=notes.map(n=>tone(n.midi,1.2))
 $('#keyRead').textContent=notes.map(n=>n.name).join(' · ')
}
function playKey(){
 if(theoryTimer)return endTheory()
 endTheory();stop();resetEar();endDrone()
 $('#keyPlay').textContent='Stop'
 let i=0
 function next(){
  if(i===8)return endTheory()
  const keys=$('#keyGrid').children
  if(i)keys[i-1].classList.remove('playing')
  keys[i].classList.add('playing')
  theorySounds=[tone(keyNotes[i++].midi,.55)]
  theoryTimer=setTimeout(next,560)
 }
 next()
}
function setupTheory(){
 const el=$('.theory')
 if(!el)return
 showKey()
 el.ontoggle=()=>{if(!el.open)endTheory()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)endTheory()})
