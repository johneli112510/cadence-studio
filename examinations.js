const bank=[
 [
 ['Which sign raises a note by a semitone?','Sharp','Flat','Natural','Rest'],
 ['Quarter-note beats in a half note?','2','1','3','4'],
 ['Which marking means soft?','p','f','ff','sfz'],
 ['Which note follows E in the ascending C major scale?','F','G','D','A'],
 ['Which instruction means gradually louder?','Crescendo','Diminuendo','Ritardando','Staccato'],
 ['Which marking asks for connected notes?','Legato','Staccato','Pizzicato','Accent'],
 ['How many quarter notes fill one bar of 3/4?','3','2','4','6']
 ],
 [
 ['Which major key has one sharp?','G','D','F','A'],
 ['Which is the relative minor of C major?','A minor','C minor','E minor','D minor'],
 ['Which notes form a D minor triad?','D F A','D F♯ A','D G A','D F A♭'],
 ['How many eighth notes equal a dotted quarter?','3','2','4','6'],
 ['Which scale degree is the dominant?','5','4','6','7'],
 ['How many semitones form a perfect fifth?','7','5','6','8'],
 ['What is the usual main beat in 6/8?','Dotted quarter','Half','Quarter','Dotted half']
 ],
 [
 ['Which cadence ends V–vi in major?','Deceptive','Plagal','Authentic','Half'],
 ['Which bass note puts a C major triad in first inversion?','E','G','C','B'],
 ['Which note is raised in A harmonic minor compared with natural minor?','G♯','F♯','C♯','D♯'],
 ['Which is the dominant seventh in F major?','C7','G7','F7','B♭7'],
 ['Which interval inverts to a major sixth?','Minor third','Major third','Minor sixth','Perfect fourth'],
 ['Which is a simple triple meter?','3/4','9/8','6/8','2/4'],
 ['What is the leading tone in E major?','D♯','D','F♯','C♯']
 ],
 [
 ['Which chord functions as V/V in C major?','D7','G7','F7','A7'],
 ['Which pitch distinguishes D Dorian from D natural minor?','B natural','B flat','C sharp','F sharp'],
 ['Which interval resolves outward in an augmented sixth chord?','Augmented sixth','Major third','Perfect fifth','Minor second'],
 ['What is the typical bass degree of a cadential six-four?','5','1','4','6'],
 ['Which note completes B–D–F as a fully diminished seventh?','A♭','A','G♭','B♭'],
 ['Which chord is the Neapolitan triad in C minor?','D♭ major','D minor','A♭ major','E♭ major'],
 ['How many dotted-quarter beats normally group a bar of 12/8?','4','3','6','12']
 ]
]
function shuffle(input){
 const a=[...input]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function generate(term,kind){
 const level=term%4,course=term>>2,drums=course===5
 const clef=course===7?'alto':course===8?'bass':'treble'
 if(kind===3)return {bpm:[64,76,88,104][level]}
 const intervals=['Unison','Minor second','Major second','Minor third','Major third','Perfect fourth','Tritone','Perfect fifth','Minor sixth','Major sixth','Minor seventh','Major seventh','Octave']
 const spans=[[0,4,7,12],[2,3,4,5,7,12],[1,2,3,4,5,6,7,8,9], [1,2,3,4,5,6,7,8,9,10,11,12]][level]
 const pitches=clef==='alto'?'D3 E3 F3 G3 A3 B3 C4 D4 E4 F4 G4'.split(' '):clef==='bass'?'E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3'.split(' '):['C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5']
 const durations=['Whole','Half','Quarter','Eighth','Sixteenth']
 const make=(answer,others,extra)=>({answer,choices:shuffle([answer,...shuffle(others.filter(x=>x!==answer)).slice(0,3)]),...extra})
 if(kind===0)return {questions:shuffle(bank[level]).slice(0,5).map(([a,b,...c])=>make(b,c,{prompt:a}))}
 const available=kind===1?spans:Array.from({length:drums?(level<2?4:5):5+2*level},(_,i)=>i)
 const order=shuffle(available)
 return {questions:Array.from({length:5},(_,i)=>{
  const k=order[i%order.length]
  if(kind===1){
   const root=55+Math.floor(Math.random()*10)
   return make(intervals[k],spans.map(n=>intervals[n]),{prompt:'Identify the ascending interval or unison.',pair:[root,root+k]})
  }
  const labels=drums?durations:pitches
  return make(labels[k],available.map(n=>labels[n]),{prompt:drums?'Identify the written duration.':'Identify the written '+clef+'-clef note.',symbol:k,drums,clef})
 })}
}
export async function examinations(bucket,who,b,read,json,error){
 const preview=who.id==='owner'&&b.student===undefined,admin=who.id==='owner'&&!preview,id=admin?b.student:who.id
 if((!preview&&!/^[a-f0-9]{32}$/.test(id))||(!admin&&b.student!==undefined)||(admin&&b.op!=='list'))return error('Student access required.',403)
 const user=admin?(await read(bucket,id))?.user:who
 if(!user||(admin&&user.status!=='approved'))return error('Student unavailable.',403)
 const terms=Array.from({length:48},(_,i)=>i).filter(t=>!user.policy?.courses||user.policy.courses.includes(String(t>>2)))
 const term=b.term??terms[0]
 if(term===undefined&&b.op==='list')return json({terms})
 if(!terms.includes(term))return error('Semester unavailable.',403)
 const key='exams/v2/'+id+'/'+term
 const obj=await bucket.get(key),record=obj?await obj.json():{history:[],best:[null,null,null,null]}
 const save=()=>bucket.put(key,JSON.stringify(record),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}})
 const conflict=()=>error('This exam changed in another tab. Reopen the center.',409)
 const now=Date.now()
 if(b.op==='start'){
  if(![0,1,2,3].includes(b.kind))return error('Unknown exam.')
  const active={...generate(term,b.kind),kind:b.kind,token:crypto.randomUUID(),started:now}
  record.active=active
  if(!await save())return conflict()
  return json({...active,questions:active.questions?.map(({answer,...q})=>q)})
 }
 let result
 if(b.op==='submit'){
  const a=record.active,v=b.answers
  if(!a||a.token!==b.token||now-a.started>3600000)return error('Attempt expired or replaced. Start again.',409)
  if(!Array.isArray(v))return error('Answers required.')
  let score,review
  if(a.kind===3){
   if(v.length!==8||!v.every((x,i)=>Number.isFinite(x)&&x>=0&&x<60000&&(!i||x>v[i-1])))return error('Tap eight beats.')
   const beat=60000/a.bpm
   const errors=v.slice(1).map((x,i)=>Math.round(x-v[i]-beat))
   score=Math.round(100*errors.filter(e=>Math.abs(e)<=beat*.15).length/7)
   review=errors.map((e,i)=>'Gap '+(i+1)+' · '+(e>0?'+':'')+e+' ms')
  }else{
   if(v.length!==5||!a.questions.every((q,i)=>q.choices.includes(v[i])))return error('Answer each question.')
   review=a.questions.flatMap((q,i)=>q.answer===v[i]?[]:['Question '+(i+1)+' · '+v[i]+' → '+q.answer])
   score=100-review.length*20
  }
  const entry={at:now,kind:a.kind,score}
  result={...entry,review}
  record.history.unshift(entry)
  record.best[a.kind]=Math.max(record.best[a.kind]??0,score)
  delete record.active
 }else if(b.op!=='list')return error('Unknown action.')
 const tasks=await (await bucket.get('practice/v1/'+id))?.json()||[]
 const jury=tasks.find(x=>x.jury===term&&x.status==='Completed')
 if(!preview&&!record.certificate&&jury&&record.best.every(n=>n>=80)){
  record.certificate={code:crypto.randomUUID(),name:user.name,issued:now,marks:[...record.best],jury:jury.history.at(-1).at}
  if(!await save())return conflict()
 }else if(result&&!await save())return conflict()
 return json({terms,term,result,history:record.history,best:record.best,certificate:record.certificate,jury:!!jury})
}
