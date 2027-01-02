const studioChords=(()=>{
 const roots='C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')
 const qualities=['Major','Minor','Dominant 7','Major 7','Minor 7']
 const intervals=[[0,4,7],[0,3,7],[0,4,7,10],[0,4,7,11],[0,3,7,10],[0,5,7],[0,3,7,9]]
 function spelling(r,q){
  const letters='CDEFGAB',natural=[0,2,4,5,7,9,11]
  const first=letters.indexOf(roots[r][0])
  return intervals[q].map((n,i)=>{
   const j=(first+(q===5&&i===1?3:q===6&&i===3?5:2*i))%7
   const accidental=(r+n-natural[j]+18)%12-6
   return letters[j]+(accidental<0?'♭':'♯').repeat(Math.abs(accidental))
  }).join(' · ')
 }
 function guitar(r,q,existing){
  const name=roots[r]+['','m','7','maj7','m7','sus4','m6'][q]
  const familiar=existing.find(x=>x[0]===name)
  if(familiar)return [name,0,'',familiar[2],familiar[1]]
  const e=r>=4&&r<=9,base=e?r-4:(r+3)%12
  const [pattern,hand]=(e?
    ['022100 134211','022000 134111','020100 131211','0x110x 1x231x','020000 131111','022200 123411','022020 123141']:
    ['x02220 x12341','x02210 x13421','x02020 x13141','x02120 x13241','x02010 x13121','x02230 x12341','x02212 x13324'])[q].split(' ')
  const frets=Array.from(pattern,n=>n==='x'?n:String(+n+base)).join('')
  const fingers=Array.from(hand,(n,i)=>frets[i]==='0'?'0':n).join('')
  return [name,base>=5?1:base>=4?3:base===3&&q===5?4:0,'',fingers,frets]
 }
 function picker(row,fields,change){
  function select(label,list){
   const s=document.createElement('select')
   s.setAttribute('aria-label',label)
   list.forEach((item,i)=>s.add(new Option(item,i)))
   s.style.display='none'
   row.append(s)
   return s
  }
  const toggle=document.createElement('button')
  toggle.textContent='Chords'
  toggle.type='button'
  toggle.setAttribute('aria-pressed','false')
  row.prepend(toggle)
  const root=select('Chord root',roots),kind=select('Chord type',fields.length===2?[...qualities,'Suspended 4','Minor 6']:qualities)
  let open=false
  const value=()=>open?[root.selectedIndex,kind.selectedIndex]:null
  root.onchange=kind.onchange=change
  toggle.onclick=()=>{
   open=!open
   toggle.setAttribute('aria-pressed',String(open))
   toggle.textContent=open?'Exercises':'Chords'
   fields.forEach(s=>s.style.display=open?'none':'')
   root.style.display=kind.style.display=open?'':'none'
   change()
  }
  return value
 }
 return {picker,guitar,intervals,spelling}
})()
