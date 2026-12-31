// Stable identifiers follow the original upload checklist order.
const repertoireIndex=(()=>{
const groups=['Piano','Violin','Flute','Guitar','Singing']
const kinds=['Classical','Contemporary','Filipino','Liturgical']
const rows=`Minuet in G Major, BWV Anh. 114|Christian Petzold / attr. Bach|0|Hand independence and crisp articulation
Für Elise (simplified/original)|Ludwig van Beethoven|0|Phrasing, pedaling and left-hand arpeggios
Prelude in C Major, BWV 846|Johann Sebastian Bach|0|Evenness and voice control in broken chords
Nocturne in E-flat Major, Op. 9 No. 2|Frédéric Chopin|0|Rubato, cantabile melody and wide left-hand leaps
Sonata No. 14 (“Moonlight”), 1st mvt|Ludwig van Beethoven|0|Balance melody and accompaniment
River Flows in You|Yiruma|1|Patterned accompaniment and dynamic swells
Clocks|Coldplay|1|Steady rhythmic ostinatos and chord inversions
A Thousand Years|Christina Perri|1|Ballad voicing and rubato timing
Kay Ganda ng Ating Musika|Ryan Cayabyab|2|Syncopation, lush chords and vocal-style phrasing
Anak|Freddie Aguilar|2|Folk-ballad accompaniment and melodic clarity
Bituing Walang Ningning|Willy Cruz|2|Expressive dynamic arcs and rubato
Tahanan|Munimuni / arrangement|2|Modern indie chords and gentle texture changes
Anima Christi|Eduardo Hontiveros, SJ|3|Hymn voicing and smooth voice leading
Panalangin sa Pagiging Bukas-Palad|Jandi Arboleda / Manoling Francisco, SJ|3|Expressive accompaniment and key-center shifts
How Great Thou Art|Traditional|3|Chorale textures and congregational support
Be Thou My Vision|Slane|3|Modal melody and pedal control
Hallelujah (piano arrangement)|Leonard Cohen|1|Arpeggio pacing and verse-to-chorus build
Gymnopédie No. 1|Erik Satie|0|Minimalist touch and silence
Sa 'Yo Lamang|Daniel Isidro|3|Cantabile right-hand lines over gentle chords
Dahil Sa'yo|Mike Velarde Jr.|2|Waltz feel and romantic rubato
Twinkle, Twinkle, Little Star Variations|Shinichi Suzuki / Traditional|0|Bow distribution and string crossings
Minuet No. 2, BWV Anh. 116|Bach Notebook|0|Slurs, détaché and style contrast
Concerto in A minor, RV 356 (1st mvt)|Antonio Vivaldi|0|Bariolage, spiccato readiness and Baroque rhythm
Partita No. 2 in D minor, Allemande|J.S. Bach|0|Polyphonic implication and bow speed control
Meditation from Thaïs (excerpt/adapted)|Jules Massenet|0|High-position shifting and vibrato
Viva La Vida (string arrangement)|Coldplay|1|Groove, double stops and ensemble cueing
Comptine d'un autre été|Yann Tiersen|1|Crisp rhythmic bowing and clean intonation
Perfect (violin cover/arr.)|Ed Sheeran|1|Portamento and songful vibrato
Maalaala Mo Kaya|Constancio de Guzmán|2|Kundiman phrasing and expressive slides
Rosas Pandan|Traditional / arrangement|2|Lively folk articulation and off-beats
Harana|Parokya ni Edgar / arrangement|2|Warm middle-register tone
Pilipinas Kong Mahal|Francisco Santiago|2|Noble dotted rhythms and bow authority
Panis Angelicus|César Franck|3|Long bows and seamless string crossings
Ave Maria|Franz Schubert|3|Breath-like phrasing and pitch center
Amazing Grace|Traditional|3|Simple double stops and hymn cadence
On Eagle's Wings|Michael Joncas|3|Cantabile legato across registers
Autumn Leaves (jazz-inflected violin)|Joseph Kosma|1|Swing feel and improvised double stops
Salut d'Amour|Edward Elgar|0|Salon phrasing and dynamic nuance
Bayan Ko|Constancio de Guzmán|2|Dramatic restraint and vibrato shaping
Joyful, Joyful (Ode to Joy arr.)|Beethoven|3|Clean détaché and bright projection
Étude in E minor, Op. 45 No. 1|Franz Wohlfahrt|0|Finger agility and even tone
Syrinx|Claude Debussy|0|Color shifts, breath control and floating low notes
Madrigal (flute/piano)|Philippe Gaubert|0|Lyricism and articulation contrast
Sonata in F Major (movements)|George Frideric Handel|0|Ornamentation and Baroque phrasing
Badinerie (from Suite No. 2, BWV 1067)|J.S. Bach|0|Staccato endurance and light fingers
My Heart Will Go On (flute arr.)|James Horner|1|Sustained high register and vibrato
Thinking Out Loud (flute arr.)|Ed Sheeran|1|Smooth syncopation and breath planning
Shallow (flute arr.)|Lady Gaga & Bradley Cooper|1|Dynamic builds without forcing air
Kalesay|Traditional / arrangement|2|Playful tonguing and folk character
Nasaan Ka Irog|Nicanor Abelardo|2|Kundiman breath arcs and expressive low register
Ikaw|George Canseco|2|Warm middle-register singing tone
Ugoy ng Duyan|Lucio San Pedro|2|Lullaby air support and gentle tapering
Gabriel's Oboe (flute transcription)|Ennio Morricone|1|Pure intonation and phrasing
Pie Jesu|Andrew Lloyd Webber|3|Legato control and angelic timbre
Nearer, My God, to Thee|Lowell Mason|3|Chorale blend and phrase endings
Lift Thine Eyes (from Elijah)|Felix Mendelssohn|3|Light articulation and buoyant rhythm
Song of Mary (adapted)|Dan Schutte|3|Expressive intervals and calm pacing
Sicilienne, Op. 78|Gabriel Fauré|0|Compound meter and delicate dynamics
Simbang Gabi / Pasko na Naman (medley)|Felipe Padilla de León|2|Festive staccato and bright projection
Morning Has Broken|Bunessan|3|Clear entrance on soft attacks
Lágrima|Francisco Tárrega|0|Right-hand rest and free strokes, melodic voice separation
Study in C Major, Op. 60 No. 1|Matteo Carcassi|0|Left-hand economy and clean shifts
Recuerdos de la Alhambra (intro/study prep)|Francisco Tárrega|0|Tremolo consistency and relaxation
Romanza / Romance Anónimo|Traditional|0|Arpeggio endurance and barré basics
Bourée in E minor, BWV 996|J.S. Bach|0|Counterpoint and crisp alternation
Blackbird|The Beatles|1|Fingerpicking independence and moving bass lines
Tears in Heaven|Eric Clapton|1|Fingerstyle groove and clean hammer-ons and pull-offs
Landslide|Fleetwood Mac|1|Travis-style picking and chord transitions
Buwan (acoustic arr.)|Juan Karlos|2|Strumming dynamics and rhythmic muting
Wag Ka Nang Umiyak|Sugarfree|2|Open-chord voicing and vocal support
Huling El Bimbo (fingerstyle/chord-melody)|Eraserheads|2|Bass-note anchor and phrasing
Pandanggo sa Ilaw (guitar arr.)|Traditional|2|Triple-meter articulation and accenting
Lord, I Lift Your Name on High|Rick Founds|3|Driving worship strumming and chord shifts
In Christ Alone|Keith Getty & Stuart Townend|3|Arpeggiated accompaniment and dynamic arcs
Here I Am, Lord|Dan Schutte|3|Simple folk-liturgy chords and capo work
O Sanctissima|Sicilian Mariners|3|Chord-melody basics in 3/4
Let It Be|The Beatles|1|Steady rhythm and clean transitions
Capricho Árabe (selected themes)|Francisco Tárrega|0|Expressive rubato and percussion or rasgueado intro
Hindi Kita Malilimutan|Manoling Francisco, SJ|3|Warm fingerpicked accompaniment
Sana'y Wala Nang Wakas|Willy Cruz|2|Expressive slides and ballad voicing
Caro mio ben|Giuseppe Giordani|0|Legato line, pure vowels and breath support
Sebbene crudele|Antonio Caldara|0|Agility, diction and Baroque poise
Nina|attr. Giovanni Battista Pergolesi|0|Covered tone and controlled dynamics
Ave Maria|Giulio Caccini / Vavilov|0|Sustained phrases and intonation
Lascia ch'io pianga|George Frideric Handel|0|Emotional restraint and phrasing
Someone Like You|Adele|1|Chest-to-head transition and dynamic control
Fix You|Coldplay|1|Gradual build and steady pitch on sustained notes
Shallow|Lady Gaga & Bradley Cooper|1|Belt placement without throat tension
Nasaan Ka Irog|Nicanor Abelardo|2|Kundiman legato and consonant clarity
Tuwing Umuulan at Kapiling Ka|Ryan Cayabyab|2|Jazz-inflected phrasing and breath pacing
Araw-Gabi|Ryan Cayabyab|2|Wide intervals and intimate dynamics
Upuan / Halaga or Kahit Maputi Na Ang Buhok Ko|Rey Valera|2|Select clean ballad phrasing. Storytelling and warm timbre
Panis Angelicus|César Franck|3|Blended choral tone and smooth register shifts
Ave Verum Corpus, K. 618|Wolfgang Amadeus Mozart|3|Pure tuning and reverence
On Eagle's Wings|Michael Joncas|3|Verse-refrain contrast and clear diction
Hangad|Charlie Cenzon, SJ|3|Lyrical phrasing and expressive restraint
Hallelujah|Leonard Cohen|1|Text painting and controlled vibrato
The Rose|Amanda McBroom|1|Folk-pop phrasing and clean vowels
Awit ng Paghahangad|Charlie Cenzon, SJ|3|Sustained upper-middle phrases
Bituing Walang Ningning|Willy Cruz|2|Controlled climax and vocal stamina`.split('\n').map((line,i)=>{
 const [title,composer,k,focus]=line.split('|'),group=groups[Math.floor(i/20)]
 return {title,composer,group,focus,kind:kinds[k],id:group+' '+String(i%20+1).padStart(2,'0')}
})
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
function likely(row,b){
 const a=clean(row.title.split(' (')[0]),t=clean(b.title)
 return t.length>=4&&(a.includes(t)||t.includes(a))
}
function mount(){
 const host=$('#uploadIndex')
 if(!host)return
 const manage=owner&&!!libraryKey
 const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n}
 const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b}
 const linked=(r,b)=>(manage||!b.private)&&Array.isArray(b.indexIds)&&b.indexIds.includes(r.id)
 const count=rs=>rs.filter(r=>scores.some(b=>linked(r,b))).length
 host.querySelector('summary').textContent='Repertoire index · '+count(rows)+' / 100 '+(manage?'linked':'available')
 const content=host.querySelector('div'),search=host.querySelector('input')
 const expanded=new Set([...content.querySelectorAll('details[open]')].map(n=>n.dataset.group))
 function draw(){
  content.replaceChildren()
  const q=clean(search.value)
  for(const group of groups){
   const all=rows.filter(r=>r.group===group)
   const matches=all.filter(r=>clean(Object.values(r).join(' ')).includes(q))
   if(!matches.length)continue
   const section=el('details')
   section.dataset.group=group
   section.open=!!q||expanded.has(group)
   section.append(el('summary',group+' · '+count(all)+' / 20 '+(manage?'linked':'available')))
   content.append(section)
   for(const row of matches){
    const found=scores.find(b=>linked(row,b))
    const possible=manage?scores.filter(b=>likely(row,b)):[]
    const item=el('details')
    item.style.cssText='padding:12px 0;border-top:1px solid #deded5;overflow-wrap:anywhere'
    item.append(el('summary',row.id.slice(-2)+' · '+row.title+' — '+(found?(manage?'Linked':'Available'):!manage?'No PDF':possible.length?'Review match':'Pending')),
     el('p',row.composer+' · '+row.kind),el('small',row.focus))
    section.append(item)
    if(!manage){
     if(found)item.append(button('Read score',()=>openScore(scores.indexOf(found))))
     continue
    }
    const status=el('p');status.setAttribute('role','status')
    async function change(b,remove){
     if(busy||batch.length){status.textContent='Finish the current upload first.';return}
     if(!confirm((remove?'Unlink ':'Link ')+b.title+' · '+row.id+'? The PDF and sharing settings stay unchanged.'))return
     const epoch=scoreEpoch
     busy=true;status.textContent='Saving…'
     try{
      const meta=JSON.parse(decodeURIComponent(b.name))
      const ids=new Set(meta.indexIds||[])
      if(remove)ids.delete(row.id);else ids.add(row.id)
      meta.indexIds=[...ids]
      await transfer(b.id,b.private,meta,null,b)
      if(epoch===scoreEpoch)await loadScores()
     }catch(e){status.textContent=e.message}
     finally{if(epoch===scoreEpoch)busy=false}
    }
    if(found){
     item.append(el('p',found.title+' · '+(found.private?'Private':'Members')),button('Read score',()=>openScore(scores.indexOf(found))),button('Unlink',()=>change(found,true)))
    }else{
     if(scores.length){
      const existing=el('select')
      existing.style.cssText='width:100%;margin:10px 0'
      existing.setAttribute('aria-label','Existing PDF for '+row.id)
      existing.add(new Option(possible.length?'Review possible matches':'Choose an existing PDF',''))
      item.ontoggle=()=>{
       if(!item.open||existing.options.length>1)return
      for(const b of [...possible,...scores.filter(x=>!possible.includes(x))]){
       existing.add(new Option([possible.includes(b)?'Possible match':'',b.title,b.composer,b.private?'Private':'Members',b.indexIds?.join?.(', ')].filter(Boolean).join(' · '),scores.indexOf(b)))
      }
      }
      function chosen(fn){if(existing.value==='')status.textContent='Choose a PDF first.';else fn(+existing.value)}
      item.append(existing,button('Preview',()=>chosen(i=>openScore(i))),button('Link existing',()=>chosen(i=>change(scores[i],false))))
     }
     item.append(button('Choose new PDF',()=>{
      if(busy||batch.length){status.textContent='Finish the current upload first.';return}
      if(possible.length&&!confirm('A similar title already exists. Upload a separate PDF?'))return
      const file=el('input');file.type='file';file.accept='application/pdf,.pdf'
      file.onchange=()=>{
       if(!file.files.length||busy||batch.length||!item.isConnected)return
       $('#scoreFile').files=file.files
       prepareBatch(file)
       const queued=batch[0],fields=queued.el.querySelectorAll('input')
       queued.indexId=row.id
       fields[0].value=row.title;fields[1].value=row.composer
       queued.el.querySelector('small').textContent=row.id+' · '+queued.file.name
       $('#scoreUpload').closest('details').open=true
       $('#scoreUpload').scrollIntoView({block:'start'})
      }
      file.click()
     }))
    }
    item.append(status)
   }
  }
  if(!content.children.length)content.append(el('p','No matching entries.'))
 }
 search.oninput=draw
 draw()
}
return {mount,rows,likely}
})()
