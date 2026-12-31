const studioData=window.CONSERVATORY
const phases=['Warm-up','Étude','Interpretation','Performance']
const phaseKeys=['warmup','etude','artistry','jury']
const focusSteps=[0,1,1,2]
function studioIntro(c){
 const f=studioData.faculty[c]
 return `<details class=panel><summary>${f.subtitle}</summary><p>${f.philosophy}</p><ul>${f.pillars.map(x=>'<li>'+x+'</li>').join('')}</ul><h3>End-of-course performance</h3><p>${f.juryPrompt}</p></details>`
}
function studioPlan(id){
 const l=studioData.lessons[id]
 return `<div class="panel conservatory">
 <small>Studio practice · ${l.marking}</small><p>${l.character}</p>
 <div class=steps>${phases.map((p,i)=>`<button onclick="phase(${i})" aria-pressed="${i===0}">0${i+1}　${p}</button>`).join('')}</div>
 <div id=assignment aria-live=polite>${assignment(l,0)}</div>
 <details><summary>Teacher’s note & variations</summary><p>${l.facultyNote}</p><ol>${l.variations.map(x=>'<li>'+x+'</li>').join('')}</ol></details>
 <p ${l.solfege.length?'':'hidden'}><b>${lessonCourse(id)===5?'Count':'Solfège'}</b>　${l.solfege.join(' · ')}</p>
 <button class=primary onclick="setPracticeTempo(${l.tempo})">Start at ${l.tempo} BPM</button>
 <button onclick="tool(0)">Metronome</button>
 ${lessonCourse(id)!==5?'<button id=drone onclick="drone()">Start drone</button>':""}
 <p class=muted>After two relaxed, even takes, raise the tempo by 2 BPM toward ${l.target}. Slow down if the sound changes.</p>
 <details><summary>Ear training · intervals & chords</summary>
 <p>Sing back the two notes or listen for the quality of the chord. Choose what you heard.</p>
 <button onclick="earQuestion(false)">Play interval</button> <button onclick="earQuestion(true)">Play chord</button>
 <div id=quiz></div></details>
 <details><summary>Music glossary</summary>${studioData.glossary.map(g=>`<p><b>${g.term}</b> · ${g.def}</p>`).join('')}</details></div>`
}
function assignment(l,i){
 return `<p>${l[phaseKeys[i]]}</p>`+(i===3?
 '<p>Choose a short passage from your assigned material. Decide where the phrase peaks, perform without restarting, then score your take below.</p><button onclick="document.getElementById(\'review\').scrollIntoView()">Assess take ↓</button>':
 `<button onclick="phase(${i+1})">Next · ${phases[i+1]} →</button>`)
}
function phase(i){
 document.querySelectorAll('.steps button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 $('#assignment').innerHTML=assignment(studioData.lessons[state.last],i)
}
function setPracticeTempo(bpm){
 state.bpm=bpm;save();tool(0);metro()
}
let earTimer,earSet,answer,rootNote,earVoices=[]
function resetEar(){
 clearTimeout(earTimer)
 earVoices.forEach(v=>v.stop());earVoices=[]
}
function earQuestion(chord){
 earSet=chord?studioData.earChords:studioData.earIntervals
 answer=Math.floor(Math.random()*earSet.length)
 rootNote=52+Math.floor(Math.random()*12)
 $('#quiz').innerHTML='<p><button onclick="replayEar()">↻ Replay</button></p><div id=choices>'+earSet.map((x,i)=>`<button onclick="gradeEar(${i})">${x.name}</button>`).join(' ')+'</div><p role=status id=result></p>'
 replayEar()
}
function replayEar(){
 stop();endDrone();resetEar()
 const a=earSet[answer]
 if(a.intervals)earVoices=a.intervals.map(n=>tone(rootNote+n,1.4))
 else{
  earVoices.push(tone(rootNote,.6))
  earTimer=setTimeout(()=>earVoices.push(tone(rootNote+a.semitones,.85)),650)
 }
}
function gradeEar(i){
 const a=earSet[answer]
 $('#result').textContent=(i===answer?'Correct! ':'You chose '+earSet[i].name+'. Listen again for ')+a.name+' · '+a.solfege+'. '+(a.intervals?a.cue:a.semitones+' semitones.')
 document.querySelectorAll('#choices button').forEach(b=>b.disabled=true)
}
function lastReview(id){
 const row=state.reviews?.[id]?.at(-1)
 return row?row.date+' · '+row.bpm+' BPM · '+row.plan:''
}
function reviewPanel(id){
 const kit=studioData
 return `<form id=review class=panel onsubmit="event.preventDefault();scoreTake(this,${id})">
 <small>Performance review · self-assessment</small>
 <h3>What did you hear?</h3>
 ${kit.rubricDimensions.map((x,i)=>`<label><b>${lessonCourse(id)===5&&i===2?'Balance between limbs':x.label}</b><br>${lessonCourse(id)===5&&i===2?'Can you hear the backbeat clearly over the other parts?':x.hint}<br><select required name="${x.key}"><option value="">Rate this take</option>${kit.rubricLevels.map((v,k)=>`<option value="${k}">${v}</option>`).join('')}</select></label>`).join('')}
 <label>Tempo played <input type=number name=played min=30 max=300 required value="${state.bpm}"> BPM</label>
 <button class=primary>Save take</button><div id=history aria-live=polite>${takeHistory(id)}</div></form>`
}
function takeHistory(id){
 const rows=state.reviews?.[id]||[]
 if(!rows.length)return ''
 const latest=rows.at(-1)
 return `<p><b>Next practice</b> · ${safeName(latest.plan)}</p><button type=button onclick="phase(${latest.step});document.querySelector('.steps').scrollIntoView()">Return to ${phases[latest.step]} ↑</button><details><summary>Recent takes (${rows.length})</summary>${rows.slice().reverse().map(r=>`<p>${safeName(r.date)} · ${r.bpm} BPM<br>${r.scores.map((v,i)=>['Tone','Pulse',lessonCourse(id)===5?'Balance':'Pitch','Line'][i]+' — '+studioData.rubricLevels[v]).join(' · ')}</p>`).join('')}</details>`
}
function scoreTake(form,id){
 const scores=studioData.rubricDimensions.map(x=>+form.elements[x.key].value)
 const weak=scores.indexOf(Math.min(...scores)), bpm=+form.elements.played.value
 const target=studioData.lessons[id].target
 const secure=Math.min(...scores)>0
 const plan=secure?(bpm<target?'Repeat twice with the same sound before trying '+Math.min(bpm+2,target)+' BPM.':'Keep the pulse and try a contrasting dynamic in a new passage.'):[
 'Repeat the opening gesture softly. Pause and release tension between attempts.',
 'Clap the rhythm with the click, then repeat the shortest uneven passage slowly.',
 lessonCourse(id)===5?'Play the snare alone, then add one limb at a time without covering it.':'Isolate the least clear note. Hear it first, then compare with the reference.',
 'Sing or tap the phrase and mark its peak. Repeat without stopping.'
 ][weak]
 state.reviews??={}
 const rows=state.reviews[id]??=[]
 rows.push({date:new Date().toLocaleString('en-GB'),scores,bpm,plan,step:secure?3:focusSteps[weak]})
 if(rows.length>20)rows.shift()
 save();form.reset();form.elements.played.value=state.bpm;$('#history').innerHTML=takeHistory(id)
}
let droneVoice
function endDrone(){
 if(!droneVoice)return
 droneVoice.stop();droneVoice=null
 if($('#drone'))$('#drone').textContent='Start drone'
}
function drone(){
 if(droneVoice)return endDrone()
 audio()
 const midi=studioData.faculty[lessonCourse(state.last)].droneNote
 const note=12*(1+Number(midi.slice(-1)))+chrom.indexOf(midi.slice(0,-1))+shift
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=440*2**((note-69)/12)
 g.gain.value=.045;o.connect(g);g.connect(bus)
 droneVoice=o;o.onended=()=>{if(droneVoice===o)endDrone()}
 o.start();o.stop(ctx.currentTime+60)
 $('#drone').textContent='Stop drone · '+nameOf(note)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrone()})
