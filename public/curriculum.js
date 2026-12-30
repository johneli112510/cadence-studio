// Conservatory Studio Pedagogy — Juilliard-style teaching notes, 4-stage practice arcs,
// faculty margin cues, solfège mappings, ear-training bank, and musical lexicon.
// Indexed to preserve all 36 existing Cadence lesson IDs (0–35).

window.CONSERVATORY = {
  rubricDimensions: [
    { key: 'tone', label: 'Tone & Ease', hint: 'Resonant sound with released shoulders, jaw, and wrist.' },
    { key: 'pulse', label: 'Pulse & Time', hint: 'Steady internal subdivision with no rushing into resolutions.' },
    { key: 'pitch', label: 'Intonation / Voicing', hint: 'Pure pitch against the tonic, or balanced chord voicing.' },
    { key: 'line', label: 'Phrasing & Continuity', hint: 'A sung line with dynamic direction and zero stops.' }
  ],

  rubricLevels: ['Developing', 'Secure', 'Artistic'],

  faculty: [
    {
      name: 'Piano',
      subtitle: 'Weight, Voicing & Cantabile',
      studio: 'Piano Studio',
      lineage: 'Conservatory Tradition · Arm Weight & Bel Canto Touch',
      droneNote: 'C3',
      pillars: ['Drop dead arm weight into the keybed — never strike from stiff fingers.', 'Voice the top melodic line like a singer above a whisper-soft accompaniment.', 'Practice slow and deep first; let every wrist circle release residual tension.'],
      philosophy: 'At the piano, sound is not pressed — it is transferred. Treat every phrase as vocal chamber music: breathe before the attack, listen past the hammer strike into the bloom of the string, and connect notes through the ear as much as the hand.',
      juryPrompt: 'Perform your chosen pattern twice: first legato cantabile at a flowing tempo, then immediately transpose the physical listening awareness to the opposite dynamic (pp). End only after hearing the final resonance fade into silence.'
    },
    {
      name: 'Violin',
      subtitle: 'Sounding Point & Pure Intonation',
      studio: 'String Studio',
      lineage: 'Conservatory Tradition · Bow Distribution & Drone Intonation',
      droneNote: 'D3',
      pillars: ['Master the three variables of tone: bow speed, arm weight, and sounding point.', 'Prepare every string crossing silently with the right elbow before the hair speaks.', 'Tune stopped pitches against open strings and a sustained tonic drone until they ring.'],
      philosophy: 'Great violin playing lives in the marriage of a buoyant right hand and a fearless, relaxed left-hand frame. Never chase a note after it sounds — hear the resonant ring in your inner ear before the fingertip touches the string.',
      juryPrompt: 'Play the D-major sequence once slowly against the D drone, listening for sympathetically ringing Gs, Ds, and As, then perform one uninterrupted take with parallel bow tracks and unhurried string crossings.'
    },
    {
      name: 'Guitar',
      subtitle: 'Tone, Balance & Economy',
      studio: 'Classical Guitar Studio',
      lineage: 'Conservatory Tradition · Rest Stroke, Voicing & Finger Independence',
      droneNote: 'E2',
      pillars: ['Let the fingertip meet the fret cleanly with the minimum pressure needed for pure tone.', 'Plant the right hand with balanced economy — free your fingers from pulling upward.', 'Always hear the bass line and melody as two distinct voices in conversation.'],
      philosophy: 'The guitar is a miniature orchestra held close to the heart. Clarity beats speed every time: cultivate clean left-hand lifts, quiet sympathetic strings, and intentional right-hand tone color between sul tasto and ponticello.',
      juryPrompt: 'Deliver a poised performance run with steady counting through every shift. Listen for zero buzz, ring out your bass resolutions, and keep the transition between chords silent and unhurried.'
    },
    {
      name: 'Singing',
      subtitle: 'Appoggio, Vowels & Solfège',
      studio: 'Vocal Arts Studio',
      lineage: 'Conservatory Tradition · Bel Canto Line & Literature/Materials Ear Training',
      droneNote: 'C4',
      pillars: ['Inhalation is silent and expansive — never lift the chest or gasp for air.', 'Shape pure Italian vowels in the resonance mask while keeping jaw and tongue buoyant.', 'Audiate every pitch before the onset; let the ear initiate the vocal fold closure.'],
      philosophy: 'Your body is the instrument, so efficiency is artistry. Sing on the breath, never with force. In true conservatory vocal work, inner hearing (audiation) and balanced onset replace pushing and searching for pitches.',
      juryPrompt: 'Step back, take one silent appoggio breath, and sing the complete phrase on a single unified vowel line. No gliding into pitches, no collapsing on the final release — sustain mental energy through the silence after the last note.'
    },
    {
      name: 'Flute',
      subtitle: 'De la Sonorité & Air Column',
      studio: 'Woodwind Studio',
      lineage: 'Conservatory Tradition · Moyse Long Tones & Supported Resonance',
      droneNote: 'G4',
      pillars: ['Tone begins with a warm, steady column of air — never squeeze the embouchure.', 'Move fingers closely and simultaneously as if releasing tiny cushions of air.', 'Release the tongue lightly like “du/tu” without disturbing the jaw or pitch center.'],
      philosophy: 'Think of the flute as a voice spun from silver and moving air. Speed alone impresses no one in a recital hall; purity of center, seamless legato slurs, and gentle tapered phrase endings hold an audience spellbound.',
      juryPrompt: 'Perform your phrase with an unbroken column of air, aiming for a glowing core on every note. Taper the final release like a violinist diminishing at the tip of the bow.'
    },
    {
      name: 'Drums',
      subtitle: 'Rebound, Pulse & Musicality',
      studio: 'Percussion Studio',
      lineage: 'Conservatory Tradition · Natural Rebound, Subdivision & Ensemble Time',
      droneNote: null,
      pillars: ['Let the stick rebound organically — grip tight and you choke both tone and speed.', 'Internalize the eighth-note subdivision verbally before bringing limbs together.', 'Every pattern is music: balance kick warmth, crisp snare crack, and shimmering hat dynamics.'],
      philosophy: 'A great percussionist does not keep time with arms alone — they anchor the room with breath, posture, and an unshakable internal clock. Sing every groove out loud so your hands and feet serve the musical phrase.',
      juryPrompt: 'Count one full bar of steady subdivision aloud, then perform four uninterrupted bars (or three bars of groove plus one phrased fill) landing seamlessly on beat 1 with balanced dynamic contrast.'
    }
  ],

  // 36 lessons indexed 0..35 matching courses in index.html
  lessons: [
    // === PIANO (0–5) ===
    {
      tempo: 56, target: 76,
      marking: 'Andante cantabile · ♩ = 56–76',
      character: 'Warm, even, and sung — each finger inherits the arm’s natural weight.',
      solfege: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'Fa', 'Mi', 'Re', 'Do'],
      tonic: 60,
      warmup: 'Sit tall with forearms nearly level with the keyboard. Drop your entire right arm gently into middle C using finger 1, letting the wrist exhale downward slightly before floating back to neutral. Repeat on G with finger 5 so the outer edge of your hand feels grounded.',
      etude: 'Play C–D–E–F–G–F–E–D–C (1–2–3–4–5–4–3–2–1) slowly at 56 BPM. Think of transferring weight from finger to finger like walking calmly across marble. Stop on finger 4 for two beats on the way down to check that fingers 3 and 5 stay soft and uncurled.',
      artistry: 'Shape a subtle arch: gently bloom (crescendo) from Do up to Sol, then taper (diminuendo) smoothly back to Do. Hum the melody aloud once on “la” before playing — match that vocal smoothness on the keys.',
      jury: 'Play three continuous round trips without pausing between repetitions. Keep the final C soft and sustained while your shoulders stay completely dropped.',
      variations: [
        'Dotted rhythm: hold C long, snap D short, hold E long, snap F short — reverse the dotted pattern on the second pass.',
        'Dynamic contrast: ascend forte (deep arm weight) and descend pianissimo (close to the key surface, feather-light).',
        'Eyes closed: locate middle C from the black-key pair purely by touch, then play the five-finger arch trusting your ear.'
      ],
      facultyNote: 'Do not judge the tone by how loudly you press. Listen for the moment after the attack: did you leave a tight wrist sitting on the key, or can your forearm swing freely like a pendulum?'
    },
    {
      tempo: 54, target: 72,
      marking: 'Moderato sostenuto · ♩ = 54–72',
      character: 'Grounded, velvety bass resonance — the left hand is the cello section.',
      solfege: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'Fa', 'Mi', 'Re', 'Do'],
      tonic: 48,
      warmup: 'Rest the left hand an octave below middle C (C3–G3). Shake out the shoulder, breathe low, and gently drop into C3 with finger 5 tilted slightly toward its sturdy outer pad so it never collapses.',
      etude: 'Play 5–4–3–2–1–2–3–4–5 at 54 BPM. Give special attention to the bridge between fingers 4 and 3 (D–E and E–D): isolate just D–E–D–E four times slowly, releasing D at the exact instant E sounds.',
      artistry: 'Imagine a warm cello bow drawing one continuous stroke across all nine notes. Avoid letting the thumb (G) bark louder than the rest of the hand — cushion the thumb attack slightly on its outer corner.',
      jury: 'One poised round trip pianissimo, followed immediately by a richer mezzoforte pass. Your left wrist should breathe gently without jerking vertically.',
      variations: [
        'Staccato-Legato: play ascending notes crisp and buoyant (staccato), descending notes velvety and seamless (legato).',
        'Ghost melody: silently press down C–G and hold only D–E–F while listening closely to the ring of the fourth finger.',
        'Metronome displacement: hear each click as the offbeat (“&”) between notes to sharpen rhythmic poise.'
      ],
      facultyNote: 'The fourth finger is not weak — it is simply tied to the tendons of its neighbors. Don’t force it higher; support it with a tiny rotation of the forearm toward the pinky side.'
    },
    {
      tempo: 52, target: 72,
      marking: 'Allegretto grazioso · ♩ = 52–72',
      character: 'Seamless horizontal line — hide the thumb crossing completely from the ear.',
      solfege: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do'],
      tonic: 60,
      warmup: 'Glide your right palm sideways across the surface of the white keys without pressing down. Feel your upper arm carry the hand smoothly rightward and leftward so the elbow stays heavy and calm.',
      etude: 'Play C–D–E (1–2–3). On E, begin tucking the thumb gently underneath toward F while keeping the elbow down. Pause lightly on F before completing G–A–B–C. On the descent, bring finger 3 cleanly over to E without twisting the wrist sharply.',
      artistry: 'A listener sitting with their eyes closed should hear zero bump on F ascending or E descending. Notice how Ti (B) magnetically pulls upward into high Do (C) — lean slightly into that harmonic shimmer.',
      jury: 'Two complete ascending and descending octaves at a steady pulse. No accent on the thumb, no pause at the top C, and a relaxed breath after the final tonic.',
      variations: [
        'Block clusters: play C–D–E together as a silent cluster, then immediately snap thumb to F; then block G–A–B–C.',
        'Two-note slurs: play (C–D) (E–F) (G–A) (B–C) with a graceful wrist lift on the second note of each pair.',
        'Slow forte: practice each note heavy and deliberate to prove the thumb arrives early, not late.'
      ],
      facultyNote: 'The secret to a velvety thumb crossing isn’t speed at the moment of the pass — it’s starting the thumb traveling rightward as soon as finger 2 plays D.'
    },
    {
      tempo: 58, target: 76,
      marking: 'Maestoso & dolce · ♩ = 58–76',
      character: 'Orchestral chord balance — hear three distinct colors fusing into one ring.',
      solfege: ['Do', 'Mi', 'Sol', 'Mi', 'Do'],
      tonic: 60,
      warmup: 'Rest fingers 1–3–5 softly on the surface of C–E–G without pressing down. Breathe, drop the arm weight directly straight down so all three hammers speak as a single bell chime, then release upward softly.',
      etude: 'Play C major broken (C–E–G–E–C), then solid for four clicks. Move smoothly to F major (F–A–C) and G major (G–B–D). Before pressing each chord, name the root aloud and picture the hand shape in the air.',
      artistry: 'Practice voicing: press C–E–G together, but let the top note (G) sing slightly louder like a soprano while C and E form a warm cushion underneath. That single skill separates conservatory pianists from amateurs.',
      jury: 'Move I → IV → V → I (C → F → G → C) solid for four beats each, maintaining crisp simultaneous attacks and listening to the upper voice glide.',
      variations: [
        'Voice isolation: hold C and G down quietly while repeating the middle third (E) four times softly.',
        'Sustain pedal experiment: clear and catch each chord smoothly on the exact moment of change — no muddy overlap.',
        'Inner ear check: before touching F major, hum its lowest note (F) and top note (C).'
      ],
      facultyNote: 'Chords are never hammered from above. Place the fingertips on the ivory first, feel the keys resist you, and then invite the chord open with arm weight.'
    },
    {
      tempo: 48, target: 68,
      marking: 'Andante con moto · ♩ = 48–68',
      character: 'Two independent musicians sharing one bench — melody sings over calm bass.',
      solfege: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'Fa', 'Mi', 'Re'],
      tonic: 60,
      warmup: 'Tap beats 1 and 5 softly on your left thigh while conducting a smooth melodic arc in the air with your right hand. Feel the steady vertical pillar of beat 1 and beat 5 grounding the horizontal melody.',
      etude: 'At 48 BPM, play the right-hand eighth-note melody against left-hand low C (held beats 1–4) and low G (held beats 5–8). Freeze right before beat 5 on your first pass so you visually confirm both hands are ready to land together.',
      artistry: 'Listen horizontally (the right-hand singing arch) AND vertically (the open fifth C–G turning into G–G tension and release). Keep the left hand 30% softer than the right hand so the texture breathes.',
      jury: 'Four unbroken cycles with no hesitation crossing beat 5. Keep your face relaxed — tension in the jaw always mirrors tension in hand independence.',
      variations: [
        'Reverse balance: briefly bring the left-hand bass forward (forte) and whisper the right hand (pianissimo) to memorize the bass.',
        'Sing the bass: play only the right hand while humming the left-hand roots C and G on beats 1 and 5.',
        'Syncopated bass check: pause and tap the left hand right on the “&” of 4 mentally to anticipate beat 5 smoothly.'
      ],
      facultyNote: 'Coordination fails when the brain tries to watch two things separately. Group beat 1 (both hands) and beat 5 (both hands) as single composite events.'
    },
    {
      tempo: 54, target: 76,
      marking: 'Andante espressivo · ♩ = 54–76',
      character: 'Harmonic storytelling — feel the quiet pivot of common tones through cadence.',
      solfege: ['Do', 'Mi', 'Sol', 'Do', 'Fa', 'La', 'Ti', 'Re', 'Sol', 'Do', 'Mi', 'Sol'],
      tonic: 60,
      warmup: 'Play the common-tone anchor C silently between C–E–G (I) and C–F–A (IV6/4). Notice how the thumb acts like a hinge while fingers 3 and 5 simply bloom outward one white key.',
      etude: 'Loop the harmonic cadence I (C–E–G) → IV (C–F–A) → V (B–D–G) → I (C–E–G) at four beats per chord. Hold through each beat counting internally for the exact release-and-breathe before the next harmony arrives.',
      artistry: 'Trace the soprano top line: G → A → G → G. Hear how the subdominant A leans gently upward, creating warmth, before settling back down via the leading-tone B in the V chord. Add left-hand roots C–F–G–C once the right hand floats effortlessly.',
      jury: 'One poised harmonic progression with left-hand roots, four beats per chord, legato common tones, and a luminous resolution on the final I chord.',
      variations: [
        'Arpeggiated voicing: roll each chord gently from bottom to top like a harp to verify every interval rings clearly.',
        'Outer-voice duet: play ONLY the left-hand bass and the highest right-hand soprano note to hear the counterpoint.',
        'Tendency resolution: linger on the B–D–G dominant chord for two extra beats, feeling its magnetic pull toward C.'
      ],
      facultyNote: 'Cadences are the punctuation marks of Western music. Don’t play I–IV–V–I as four flashcards — breathe through them like a sentence moving toward home.'
    },

    // === VIOLIN (6–11) ===
    {
      tempo: 54, target: 72,
      marking: 'Lento & semplice · ♩ = 54–72',
      character: 'Balanced posture and resonant open rings — let the instrument rest effortlessly.',
      solfege: ['Sol', 'Re', 'La', 'Mi', 'La', 'Re', 'Sol'],
      tonic: 62,
      warmup: 'Set the violin on your collarbone without squeezing the chin downward — check that you can breathe freely and slowly rotate your head. Let your left thumb stay soft along the side of the neck with no gripping.',
      etude: 'Pluck (pizzicato) G–D–A–E–A–D–G with a rounded right index fingertip arching over the fingerboard. Count four steady beats per bar; on your second pass, observe the silent rest on beat 4 with total rhythmic stillness.',
      artistry: 'Pluck toward yourself with a generous horizontal motion so the string swings sideways freely and blooms with overtones, rather than snapping vertically off the fingerboard.',
      jury: 'Perform the full round trip eyes closed, naming each string silently before plucking it and letting the final low G ring until its overtones vanish.',
      variations: [
        'Harmonic touch: lightly touch each open string halfway up the neck to feel how minimal left-hand weight produces bell tones.',
        'Pulse silence: clap four beats, rest two beats mentally, then pluck the next string squarely on beat 1.',
        'Drone tuning: start the D3 drone and compare your open D and open A (pure beatless 5th!) carefully.'
      ],
      facultyNote: 'Every left-hand tension begins with squeezing the chinrest. Rest the jaw lightly by gravity — never clamp down like you are holding the violin against a gale.'
    },
    {
      tempo: 56, target: 72,
      marking: 'Sostenuto · ♩ = 56–72',
      character: 'Straight, singing bow tracks — sound lives right halfway between bridge and board.',
      solfege: ['Re', 'Re', 'La', 'La'],
      tonic: 62,
      warmup: 'Practice the relaxed pencil hold: curved thumb tucked opposite the middle finger, soft pinky balanced gently on top as a counterweight. Tap each finger lightly like raindrops to prove nothing is locked.',
      etude: 'Set the middle of the bow on open D. Draw one straight down-bow (Π) parallel to the bridge, then up-bow (V). Move from one beat per stroke to long, luxurious four-beat strokes using the full sounding lane.',
      artistry: 'Listen closely to the contact point (the “sounding lane”). Too close to the fingerboard produces a whispered airy tone; too close to the bridge sounds scratchy. Find the glowing velvet center where the string sings immediately.',
      jury: 'Two four-beat strokes on D and two on A watching in a mirror (or feeling your forearm open like a hinge at the elbow). Zero wavering between strings.',
      variations: [
        'Slow-mo whisper: draw an 8-beat bow on D pianissimo with a perfectly glassy, steady tone.',
        'Bow-change silence: stop cleanly at the frog and tip, breathe, and reverse without a crunch.',
        'Rhythmic bow division: spend half the bow on beat 1 and divide the remaining half smoothly across beats 2–3–4.'
      ],
      facultyNote: 'The upper arm stays calm on open D; your forearm swings open at the elbow like a gate hinge. Keep the pinky buoyant so it doesn’t push the frog sideways.'
    },
    {
      tempo: 54, target: 72,
      marking: 'Andante puro · ♩ = 54–72',
      character: 'Crystalline first-finger tuning — check every E and B against open resonance.',
      solfege: ['Re', 'Mi', 'Re', 'La', 'Ti', 'La'],
      tonic: 62,
      warmup: 'With left wrist flat and straight (never collapsed against the neck!), tap finger 1 lightly on the D string four times in rhythm. Lift cleanly straight up like a tiny spring.',
      etude: 'Play D–E–D then A–B–A against the tonic D drone. Compare your E carefully: E should feel like a glowing major second above D. Compare B carefully: B resonates warmly against open D as a sweet major sixth.',
      artistry: 'If a note sounds dull or slightly flat, glide it a hair toward the bridge; if sharp, toward the scroll. Notice how when you hit the exact pure pitch, the body of the violin physically rings slightly louder under your ear.',
      jury: 'Land cleanly on E and B three consecutive times with zero sliding or hunting, then immediately match them with the reference pitches.',
      variations: [
        'Double-stop check: lightly bow open A alongside stopped E on the D string (a pure fourth) — adjust E until the resonance locks in smoothly.',
        'Silent drop: hover finger 1 squarely above its spot for two full beats, drop silently, then pluck to test your muscle memory.',
        'Dynamic bowing: repeat E and B piano while keeping the left fingertip centered right on its firm meaty pad.'
      ],
      facultyNote: 'Do not slide around looking for a note like a searchlight. Hear it first, place the finger boldly, evaluate honestly, lift, and adjust on the next attempt.'
    },
    {
      tempo: 52, target: 68,
      marking: 'Moderato preciso · ♩ = 52–68',
      character: 'Sculpted hand frame — whole step wide, half step close and glowing.',
      solfege: ['Re', 'Mi', 'Fi', 'Sol', 'La', 'Ti', 'Di', 'Re'],
      tonic: 62,
      warmup: 'Spread fingers 1–2–3 silently over the D string: leave a generous window (whole step) between 1 and 2, and snuggle fingertips 2 and 3 warmly together (half step). This exact geometry is the core violin major tetrachord.',
      etude: 'Play D–E–F♯–G slowly, then transfer the identical spacing over to A–B–C♯–D. Listen to the upper D ring sympathetically against your open D string an octave below — adjust finger 3 until the resonance locks in!',
      artistry: 'Pay exquisite attention to C♯ (the leading tone!): conservatory string players tune leading tones slightly bright and eager to resolve upward into the open-ringing octave D.',
      jury: 'Ascending and descending tetrachords on both D and A strings against the D drone, keeping all fingers lightly hovering near the string rather than flying backward.',
      variations: [
        'Backward descent first: start on high G (3) or D (3) and peel fingers off cleanly to calibrate pitch downward.',
        'Sympathetic check: stop high D (finger 3 on A) and gently tap open D — if pure, they fuse into one voice.',
        'Slurred pairs: bow (D–E) (F♯–G) (A–B) (C♯–D) keeping left-hand finger drops crisp and percussive.'
      ],
      facultyNote: 'Think of the half step between 2 and 3 as two friends standing shoulder to shoulder — never squash the pitch down with excess pressure; clarity lives in fingertip placement.'
    },
    {
      tempo: 56, target: 76,
      marking: 'Moderato legato · ♩ = 56–76',
      character: 'Silent elbow geometry — the right arm leads the bow before the note arrives.',
      solfege: ['Re', 'La', 'Re', 'La', 'Re', 'La', 'Re'],
      tonic: 62,
      warmup: 'Rest the bow hair silently at the balance point on open D. Lower your right elbow smoothly until the hair hugs A without making a sound; float it back up to D. Do six slow silent seesaws.',
      etude: 'Play D–A–D–A–D–A–D with crisp short strokes in the middle of the bow. At first, freeze the bow on each note while you silently pivot the elbow to the new string level — then gradually shrink the pause until changes land squarely on the click.',
      artistry: 'Keep your angle minimal and graceful: your shoulder stays heavy and quiet while the upper arm hangs neatly like a counterweight. No accidental double-stops or grazing neighbors!',
      jury: 'Six seamless alternating changes culminating on a sustained open D, bow track straight and parallel to the bridge from start to finish.',
      variations: [
        'Dotted pivot: hold D long, cross cleanly to A on a quick snappy up-bow; then flip the rhythm.',
        'Double-stop preview: gently kiss BOTH D and A together briefly so your arm feels the exact midpoint between planes.',
        'String-crossing crescendo: start pianissimo near the tip and crescendo smoothly toward the middle.'
      ],
      facultyNote: 'Your bow should travel as quietly between planes as a glider catching a breeze. Never slap or drop vertically onto the new string — anticipate the level.'
    },
    {
      tempo: 58, target: 80,
      marking: 'Allegro moderato · ♩ = 58–80',
      character: 'First full recital scale — poised intonation, clean crossings, joyous direction.',
      solfege: ['Re', 'Mi', 'Fi', 'Sol', 'La', 'Ti', 'Di', 'Re', 'Di', 'Ti', 'La', 'Sol', 'Fi', 'Mi', 'Re'],
      tonic: 62,
      warmup: 'Say every note name aloud in strict tempo while tracing finger positions softly on the neck without bowing. Notice where the two string crossings fall and where the high D crowns the arch.',
      etude: 'Play the complete D-major scale up and back against the D drone. Descending from high D to open A to G (finger 3 on D): hover finger 3 directly above the D string *while* still playing open A so the crossing is instantaneous.',
      artistry: 'Shape the entire octave like one glorious ascending sigh up to high D (do NOT repeat the top D — pivot smoothly!) and a confident, singing return home to open D.',
      jury: 'One uninterrupted performance run with separate bows, then a bonus conservatory pass slurring two notes per bow (D–E, F♯–G, A–B, C♯–D) with unbroken tone.',
      variations: [
        'Two-note slurs descending: listen to how smoothly the tone connects across the A→D string drop.',
        'Drone lock: hold every F♯, A, and high D for three extra beats against the D drone to sculpt luminous intonation.',
        'Martelé bowings: crisp bite and quick release on each scale note for energetic articulation.'
      ],
      facultyNote: 'This scale is your first true piece of music. Treat every note like a line of poetry — ascending with wonder, crowning on D, and coming home with calm authority.'
    },

    // === GUITAR (12–17) ===
    {
      tempo: 56, target: 76,
      marking: 'Moderato · ♩ = 56–76',
      character: 'Six orchestral registers — let every open string blossom into the room.',
      solfege: ['Mi', 'La', 'Re', 'Sol', 'Ti', 'Mi'],
      tonic: 52,
      warmup: 'Set the guitar securely against your torso with shoulders level and left hand completely relaxed off the neck. Rest your right thumb (p) lightly against string 6 and let the weight of your thumb release downward through the string.',
      etude: 'Pluck strings 6→1 ascending (E2–A2–D3–G3–B3–E4), letting each ring for two full beats while comparing your ear directly to the reference pitch. Reverse 1→6 keeping the tone equally rich.',
      artistry: 'Notice the dramatic color shift between the warm wound bass strings (6–4) and the crystalline trebles (3–1). Aim for balanced volume across all six strings — don’t let thin string 1 sound shrill.',
      jury: 'Find and pluck strings 6, 3, and 1 with your eyes closed in strict tempo, naming each pitch before it sounds.',
      variations: [
        'Rest stroke (apoyando) vs free stroke (tirando): compare the rounder depth of resting the thumb against string 5 vs swinging free.',
        'Tone color tour: pluck string 3 gently over the soundhole (dolce), then closer to the bridge (brillante).',
        'Rhythmic mute: pluck each string for beat 1, then gently stop its ring with your palm on beat 2.'
      ],
      facultyNote: 'Before you fret a single note, fall in love with how an open string breathes. Listening to the decay teaches your ear what true relaxation feels like.'
    },
    {
      tempo: 56, target: 76,
      marking: 'Andante chiaro · ♩ = 56–76',
      character: 'Zero buzz, feather-light touch — minimum effort yields maximum resonance.',
      solfege: ['Mi', 'Fa', 'Sol', 'Fa', 'Mi'],
      tonic: 64,
      warmup: 'Position your left thumb casually centered behind the neck around fret 2 — never hooked over the top edge. Curve fingertips so they arrive squarely behind the fret wire (closer to the body of the guitar, never centered in the wood).',
      etude: 'On string 1 (high E), play open E, fret 1 F (index), fret 3 G (ring). Perform the “buzz threshold” drill: gradually lighten your finger pressure on F until a buzz appears, then add only the tiny extra gram needed to restore a singing bell tone.',
      artistry: 'Keep your middle finger soft and ready above fret 2 even though it isn’t playing — conservatory left hands conserve every millimeter of motion.',
      jury: 'Play E–F–G–F–E three clean loops with zero buzzing, zero squeaks, and even ringing tone between open and fretted notes.',
      variations: [
        'Two-octave transfer: play the exact same three-note shape (E–F–G) on string 4 (fret 2–3–5) and notice the darker timbre.',
        'Legato release: hold F down until G sounds, then lift only finger 3 back down to F — keep finger 1 anchored!',
        'Piano touch: pluck gently enough to hear every tiny left-hand lift click, then polish the lifts into total silence.'
      ],
      facultyNote: '90% of beginners press four times too hard with the left hand. Your fingertip does not fight the fretboard — it simply closes the gap right behind the silver fret.'
    },
    {
      tempo: 54, target: 72,
      marking: 'Grave & sonoroso · ♩ = 54–72',
      character: 'Full cathedral resonance — every single string rings clearly inside E minor.',
      solfege: ['Mi', 'Ti', 'Mi', 'Sol', 'Ti', 'Mi'],
      tonic: 52,
      warmup: 'Read the shape 0–2–2–0–0–0 mentally. Place fingers 2 (middle) and 3 (ring) directly behind fret 2 on strings 5 and 4, curled high like arched bridges so the open G string below escapes completely untouched.',
      etude: 'Arpeggiate strings 6 through 1 one by one (like checking six organ pipes). If string 3 (G) sounds muted or dead, arch your ring finger knuckle cleanly away from it. Once pristine, strum gently across all six strings once every four clicks.',
      artistry: 'Listen closely to the open minor third (G) ringing inside the chord — that gentle note gives Em its dark poetic warmth. Keep your right-hand strum fluid from wrist rotation, never stiff from the elbow.',
      jury: 'Lift both fingers completely off the fretboard, pause one beat, drop them silently into Em, and strum cleanly four times in a row on beat 1.',
      variations: [
        'Bass-chord duet: pluck string 6 alone on beat 1, then gently brush strings 3–2–1 together on beats 2, 3, and 4.',
        'Silent landing: practice hovering fingers 2 and 3 half an inch above strings 5 and 4, lowering them simultaneously like a stamp.',
        'Color swell: strum pp on beat 1, p on beat 2, mp on beat 3, mf on beat 4.'
      ],
      facultyNote: 'A chord is only as noble as its weakest inner string. Always inspect the open string sitting right underneath a fretted finger.'
    },
    {
      tempo: 50, target: 72,
      marking: 'Andante regolare · ♩ = 50–72',
      character: 'Effortless choreography — move the middle-ring pair together as one unit.',
      solfege: ['La', 'Mi', 'La', 'Do', 'Mi'],
      tonic: 57,
      warmup: 'Notice the secret geometric gift between Em and Am: fingers 2 and 3 keep the EXACT same two-finger bond — they simply glide one string closer to the floor together, while index lands softly on string 2 fret 1.',
      etude: 'Practice switching only the bass-and-inner-pair (strings 5/4 → 4/3) in slow motion while keeping your shoulder completely relaxed. Once paired cleanly, add the index finger and mute string 6 carefully for Am.',
      artistry: 'Hear the poetic shift from E minor’s grounding shadow into A minor’s yearning brightness. Keep your pulse steady across the barline — a slow chord arriving on time is infinitely more musical than a fast chord arriving late.',
      jury: 'Eight unbroken Em ↔ Am switches (four beats per chord) at 50 BPM with zero dropped counts and pure open basses (E2 vs A2).',
      variations: [
        'Bass-only walk: play only string 6 (E) for 4 beats, then string 5 (A) for 4 beats while singing the chord roots.',
        'Air change: switch cleanly from Em to Am completely on beat 4’s exhale so you always arrive ahead of beat 1.',
        'Arpeggio test: play 6–3–2–1 on Em and 5–3–2–1 on Am to verify every fretted note speaks.'
      ],
      facultyNote: 'The best chord changes happen *between* the strings, not on top of them. Move your eyes and fingers as a single choreographed gesture during the quiet beat before the downbeat.'
    },
    {
      tempo: 58, target: 80,
      marking: 'Moderato ritmico · ♩ = 58–80',
      character: 'Pendulum groove — the right arm keeps a silent metronome in the air.',
      solfege: ['1', '&', '2', '&', '3', '&', '4', '&'],
      tonic: 52,
      warmup: 'Lightly mute all six strings with your left fingers resting softly across them. Practice continuous pendulum motion: Down on every number (1, 2, 3, 4), Up on every “&” without skipping a single swing.',
      etude: 'Layer the pattern slowly over Em: Down (1), silent-up (&), Down (2), Up (&), Down (3), silent-up (&), Down (4), Up (&). Accent beats 2 and 4 subtly like a gentle snare pocket while keeping silent upstrokes silky.',
      artistry: 'Avoid hacking across all six strings on upstrokes — brush mainly the top three or four shimmering treble strings coming back up so the bass stays warm and clear underneath.',
      jury: 'Four uninterrupted bars at 65 BPM with an unbroken pendulum arm and steady vocal counting of “1 and 2 and 3 and 4 and.”',
      variations: [
        'Silent downstroke: flip the groove briefly so ONLY the “&” upstrokes sound while your hand glides silently down.',
        'Em to Am switch: hold two bars of Em then two bars of Am without ever breaking the pendulum swing.',
        'Whisper dynamic: play the entire four-bar groove pianissimo while keeping crisp rhythmic definition.'
      ],
      facultyNote: 'Rhythm lives in the physical space between attacks. The moment your right hand freezes during a silent upstroke, the groove loses its heartbeat.'
    },
    {
      tempo: 52, target: 76,
      marking: 'Andante fluidamente · ♩ = 52–76',
      character: 'Classical arpeggio balance — thumb anchors the bass while treble pearls float.',
      solfege: ['La', 'Sol', 'Ti', 'Mi', 'Ti', 'Sol'],
      tonic: 57,
      warmup: 'Assign p (thumb) to string 5, i (index) to 3, m (middle) to 2, a (ring) to 1. Plant all four fingertips gently on their strings at once like a resting chord, feeling balanced poise in the right wrist.',
      etude: 'Pick p–i–m–a–m–i (5–3–2–1–2–3) in two graceful groups of three (ONE-two-three, FOUR-five-six). Let every bass note ring warmly over the entire three-note wave above it.',
      artistry: 'Think of the treble notes (3–2–1–2–3) as shimmering water rippling beneath a serene moonlit bass line (5 on Am, 6 on Em). Gently bring out the top high E (string 1) on beat 4 so the arpeggio has a lyrical crown.',
      jury: 'Alternate Am and Em for eight unbroken six-note groups with zero pauses at the bass switch and balanced, singing treble clarity.',
      variations: [
        'Planting drill: play p–i–m–a, immediately re-plant all four fingertips silently on the strings to eliminate flying fingers.',
        'Reversal: pick 5–1–2–3–2–1 to test finger independence descending back toward the thumb.',
        'Dynamic waves: swell slightly toward the high E (string 1), then settle peacefully back down into the next bass.'
      ],
      facultyNote: 'In classical fingerstyle, the right hand should look eerily calm — all the artistry comes from flexing from the big knuckle into the palm, never pulling the forearm off the guitar.'
    },

    // === SINGING (18–23) ===
    {
      tempo: 54, target: 72,
      marking: 'Lento dolce · ♩ = 54–72',
      character: 'Effortless appoggio — let the breath leave smoothly on a silk ribbon of resonance.',
      solfege: ['Do', 'Re', 'Mi', 'Re', 'Do'],
      tonic: 60,
      warmup: 'Stand balanced with knees unlocked and sternum buoyant. Take a completely silent nose-and-mouth breath letting the lower ribs expand gently outward — release on a whisper-steady “ssss” for four beats, ending with breath still left inside.',
      etude: 'Choose a comfortable starting key with the Shift selector. Hum the five-note arch softly on “mm” as if savoring a delicious aroma — lips barely touching, molars slightly parted inside, tiny buzz dancing lightly across the lips and cheekbones.',
      artistry: 'Notice how the air moves smoothly forward even as the pitch rises from Do to Mi. Keep the jaw unhinged and avoid tilting the chin up toward the ceiling on the top note.',
      jury: 'Sing two continuous round trips on “mm” with calm shoulder posture, finishing with a generous reserve of breath and an open, unhurried silence.',
      variations: [
        'Lip trill warmup: sing the exact phrase gently on a relaxed “brrr” lip trill to confirm steady air flow.',
        'Ng hum: replace “mm” with the back-tongue “ng” sound (as in “sing”) to feel ringing nasal clarity.',
        'Silent reset: breathe completely quietly on beat 4 before launching the next phrase.'
      ],
      facultyNote: 'A singing phrase succeeds or fails during the silent inhale before you utter a sound. Never gasp — invite the breath in smoothly as if smelling warm lavender.'
    },
    {
      tempo: 52, target: 68,
      marking: 'Andante puro · ♩ = 52–68',
      character: 'Inner hearing first — hear the pitch illuminate in your mind before opening the throat.',
      solfege: ['Do', 'Mi', 'Sol', 'Mi', 'Do'],
      tonic: 60,
      warmup: 'Release the jaw lightly and sigh softly downward like a quiet yawn. Tap the tonic reference pitch once, let the sound fade to complete silence, and mentally hold its exact ring for two full beats.',
      etude: 'For every single button in the arpeggio (C–E–G–E–C): Tap → Silence → Audiate internally → Hum cleanly on the very first millisecond of sound → Replay the button to compare honestly.',
      artistry: 'Banish the habit of scooping up from beneath a pitch! Think of landing *on top* of the center of the note lightly, like setting a feather cleanly on a calm lake.',
      jury: 'Match all three chord tones (Do, Mi, Sol) completely cleanly without searching glides or hesitation, verified immediately against the reference.',
      variations: [
        'Delayed check: hum the target pitch first, hold it steady, and tap the reference button *mid-note* to hear zero beating.',
        'Vowel onset: compare a clean balanced “oo” onset against a soft “mm” onset — notice which avoids breathiness and hard glottal clicks.',
        'Drone listening: turn on the tonic drone and sing Mi and Sol slowly, listening for the pure resonant lock of the major third and fifth.'
      ],
      facultyNote: 'Your ear is the conductor of your vocal folds. If you guess first and adjust afterward, you train your voice to wobble. Hear it clear, then release it.'
    },
    {
      tempo: 54, target: 72,
      marking: 'Andante uniforme · ♩ = 54–72',
      character: 'Italian vowel unity — every color lives in the same resonant golden space.',
      solfege: ['Do', 'Re', 'Mi', 'Re', 'Do'],
      tonic: 62,
      warmup: 'Speak softly “noo — nee — nah” in one continuous spoken note, keeping the tip of your tongue gently resting behind the lower front teeth. Notice how little your jaw actually needs to move.',
      etude: 'Choose a comfortable key and sing the five-note pattern on “noo” (deep warm circle), then “nee” (bright focused ring), then “nah” (spacious golden core). Avoid pulling the lips sharply wide into a grin on “ee.”',
      artistry: 'Think of Bel Canto “chiaroscuro” (bright-dark balance): keep the vertical tallness of “oo” tucked secretly inside “ee,” and keep the focused shimmer of “ee” alive inside “ah.”',
      jury: 'Sustain the highest note (F♯) cleanly while morphing slowly “oo → ee → ah” on a single breath without the pitch sagging or brightening harshly.',
      variations: [
        'Mirror vowel check: verify your jaw stays calm and your eyebrows stay serene — no straining forward on the top pitch.',
        'Soft “mm” launch: start each vowel with a brief resonant hum (m-oo, m-ee, m-ah) to carry forward placement.',
        'Key shift: transpose down or up two semitones and listen to how the top pitch demands a slightly taller space.'
      ],
      facultyNote: 'When singers struggle on a high pitch, they usually widen their smile laterally. Think *taller and gentler*, never wider and louder.'
    },
    {
      tempo: 54, target: 76,
      marking: 'Andante legato · ♩ = 54–76',
      character: 'Unbroken ribbon of sound — imagine spinning silver thread across all eight notes.',
      solfege: ['Do', 'Re', 'Mi', 'Sol', 'Fa', 'Mi', 'Re', 'Do'],
      tonic: 60,
      warmup: 'Speak the numbers 1 through 8 slowly on one continuous calm tone with zero gaps between syllables. Let the breath support stay buoyantly steady until after 8.',
      etude: 'Take one quiet appoggio breath and sing C–D–E–G–F–E–D–C on pure “oo.” Move cleanly through the leap from Mi up to Sol without pushing extra volume — let the breath simply flow faster through the space.',
      artistry: 'Create a delicate dynamic arch: breathe into mp on Do, bloom gently toward mf on the peak Sol, and spin downward into a hushed, resonant piano on the final Do. Keep the last two notes unhurried and centered.',
      jury: 'One unbroken legato phrase on “oo,” then one seamless phrase transitioning cleanly from “oo” to “ah” right at the peak Sol without restarting the breath.',
      variations: [
        'Invisible breath: take a whisper-silent catch breath strictly between note 4 and 5 only if needed, maintaining posture.',
        'Slow swell: hold note 4 (Sol) for four extra beats, blooming softly mp → mf → mp.',
        'Text check: imagine whispering a single loving sentence over the curve of those eight notes.'
      ],
      facultyNote: 'Legato does not mean slurring lazily between pitches. Each note stands crystal clear like pearls on a single unbroken silk string.'
    },
    {
      tempo: 50, target: 68,
      marking: 'Moderato studio · ♩ = 50–68',
      character: 'Solfège architecture — learn the emotional personality of every interval.',
      solfege: ['Do', 'Re', 'Do', 'Mi', 'Do', 'Fa', 'Do', 'Sol'],
      tonic: 60,
      warmup: 'Start the tonic C4 drone and settle your ear into “home” (Do). Remind yourself that every interval is not just a mathematical distance — it has a distinct color and gravity.',
      etude: 'Sing each outward pair on solfège: Do–Re (bright gentle step), Do–Mi (warm sunny major third), Do–Fa (open heroic fourth — think “Here Comes the Bride”), Do–Sol (luminous pure fifth — crystalline and vast).',
      artistry: 'Always silently hear the target pitch BEFORE pressing its reference button to verify. Notice how Fa feels suspended and wants to drift softly down to Mi, while Sol feels gloriously wide and anchored.',
      jury: 'Perform all four intervals backward (Do–Sol, Do–Fa, Do–Mi, Do–Re) completely a cappella against only the tonic drone, checking every landing.',
      variations: [
        'Ear-training quiz: open the Ear Training tool in the Practice Toolkit and drill seconds, thirds, fourths, and fifths.',
        'Hand signs: add simple vertical height gestures in the air reflecting each pitch’s exact emotional gravity.',
        'Silent return: sing only the upper notes (Re, Mi, Fa, Sol) while hearing the silent Do pulsing inside your head.'
      ],
      facultyNote: 'When you recognize intervals by *feeling* rather than counting frets or keys, sight-singing stops feeling like math and becomes reading music straight off the page.'
    },
    {
      tempo: 54, target: 72,
      marking: 'Andante in duo · ♩ = 54–72',
      character: 'Chamber music listening — hold your own luminous voice inside a glowing third.',
      solfege: ['Mi', 'Fa', 'Sol', 'Fa', 'Mi'],
      tonic: 60,
      warmup: 'Sing the upper line (Mi–Fa–Sol–Fa–Mi) smoothly once. Then reset your inner ear by locking firmly onto the tonic C drone and singing the harmonious lower third line (Do–Re–Mi–Re–Do).',
      etude: 'With the app set to its original key (Shift = 0), press Play Sequence so Cadence sings the upper E–F–G–F–E voice. Hold your lower C–D–E–D–C harmony serenely alongside it — listen to the velvety warmth of those parallel major thirds.',
      artistry: 'True ensemble singing requires dual awareness: hear your own vowel clearly AND embrace the other part blending softly beside you without chasing its pitch.',
      jury: 'Complete two full unbroken duet repetitions holding your independent C–D–E–D–C line while the reference plays E–F–G–F–E, ending squarely on the pure blended third C + E.',
      variations: [
        'Role reversal: play a C drone or lower line softly while singing the upper Mi–Fa–Sol–Fa–Mi melody freely above it.',
        'Triad tune-up: sound a C–E–G triad mentally, let it fade, and pull out ONLY the sweet middle note E with your voice.',
        'Hum vs Open: sing the harmony softly on “mm” first to feel the acoustic shimmer (beats disappearing) of pure thirds.'
      ],
      facultyNote: 'The magic of harmony happens when two voices stop competing for volume and start tuning together so closely that a subtle shimmering third phantom tone emerges.'
    },

    // === FLUTE (24–29) ===
    {
      tempo: 50, target: 68,
      marking: 'Lento & sereno · ♩ = 50–68',
      character: 'Spin silver air — relax the jaw and let the embouchure edge catch a pure core.',
      solfege: ['Ti', 'Ti', 'Ti'],
      tonic: 71,
      warmup: 'Practice on the headjoint alone first! Rest the lip plate gently in the hollow beneath your lower lip, form a small soft cushion as if saying “poo,” and direct a calm warm stream across the far blowing edge until a velvety ring blooms.',
      etude: 'Assemble the flute with effortless poise. Set your left thumb, left index, and right pinky (E♭ stabilizer). Play B4 for two serene counts, rest two counts (quiet nose/mouth inhale), checking your tone center against the reference.',
      artistry: 'Notice how dropping your jaw very slightly and warming the breath turns a thin airy whistle into a lush, glowing flute voice. Pause calmly if you ever feel lightheaded.',
      jury: 'Three poised, glowing B4 tones separated by two-beat silent breaths, ending each tone with a soft round release rather than a pinched snap.',
      variations: [
        'Harmonic air angle: roll the headjoint gently millimeter by millimeter while playing to discover the absolute sweetest resonant spot.',
        'Piano start: begin the B4 from complete silence as softly as possible with a gentle focused breath.',
        'Pitch check: test your B4 against the reference pitch (A4 = 440/442 Hz) — steady air keeps the intonation true.'
      ],
      facultyNote: 'Never blow *harder* to make a flute louder — blow *deeper and warmer* with lower abdominal support while keeping the opening relaxed and centered.'
    },
    {
      tempo: 54, target: 72,
      marking: 'Andante calmo · ♩ = 54–72',
      character: 'Effortless finger choreography — whisper-quiet keys close to the silver rods.',
      solfege: ['Ti', 'La', 'Sol', 'La', 'Ti'],
      tonic: 67,
      warmup: 'Hold B4 balanced comfortably without squeezing the right pinky down violently. Practice lowering and raising ONLY left middle (A) and left ring (G) silently five times, keeping fingertips lightly curved directly over the keys.',
      etude: 'Play B–A–G–A–B holding each tone two serene beats with a light “too” tongue release. Listen carefully for the exact instant every key seals cleanly — no fuzzy grace notes or sloppy gaps between pitches.',
      artistry: 'Imagine all three pitches ringing out of the exact same warm column of breath. Don’t pinch tighter when moving upward from G to B — simply let the steady air stream guide the register cleanly.',
      jury: 'Two continuous legato-voiced cycles at 54 BPM, keeping unused fingers hovering just 1 cm above their cups.',
      variations: [
        'Dynamic match: play B pp, A mp, G mf — then flip it so G whispers quietly while staying in pure tune.',
        'Silent finger rhythm: tap out B–A–G–A–B strictly against a steady metronome with zero air first.',
        'Drone resonance: start the G4 drone and hold your G4 note steady until the beats disappear.'
      ],
      facultyNote: 'The fingers are only half the story: keep the right pinky poised gently on the E♭ key like a steady balancing keel, so the flute never rolls inward when left fingers lift.'
    },
    {
      tempo: 52, target: 76,
      marking: 'Andante legato · ♩ = 52–76',
      character: 'Unbroken air river — fingers dance effortlessly through one continuous stream.',
      solfege: ['Sol', 'La', 'Ti', 'La', 'Sol'],
      tonic: 67,
      warmup: 'Blow one calm continuous stream of air across the back of your hand for six beats without fluttering. Feel that exact seamless steadiness inside your ribs before bringing the flute up.',
      etude: 'Start on warm G4 using one light tongue attack ONLY on the very first note. Keep the air flowing smoothly forward as fingers lift and fall cleanly to A–B–A–G. Slow down if any key sounds hesitant.',
      artistry: 'Think like Marcel Moyse: paint the entire five-note line as a single crescendo up to the sunny peak B, followed by a gentle silver taper back home to G.',
      jury: 'One unbroken silky breath carrying all five notes cleanly with pure tone through the very end of the final G.',
      variations: [
        'Speed test: start very slow (44 BPM) to expose tiny air dips, then gently glide up toward 76 BPM.',
        'Air-only hiss: whistle or blow the exact dynamic shape silently with the flute resting in your lap.',
        'Reverse slur: start on B4 and slur down B–A–G–A–B to balance downward ease.'
      ],
      facultyNote: 'When you stop blowing for a microsecond during a finger change, the flute speaks late. Let the air lead — it is the bow of the flute!'
    },
    {
      tempo: 56, target: 80,
      marking: 'Allegretto leggiero · ♩ = 56–80',
      character: 'Sparkling pearled articulation — light agile tongue with an utterly still jaw.',
      solfege: ['La', 'La', 'Sol', 'Sol', 'Ti', 'Ti', 'La', 'La'],
      tonic: 67,
      warmup: 'Whisper “doo-doo-doo” silently right behind the upper front teeth while resting one fingertip softly on your chin. Notice that the jaw should stay completely motionless — ONLY the feather-light tongue tip taps.',
      etude: 'Play each repeated pair (A–A, G–G, B–B, A–A) with two crisp, gentle starts. Rest briefly between pairs at first to check posture, then smoothly join all four pairs in strict 60 BPM rhythm.',
      artistry: 'Ensure the second note of every pair matches the first note’s glowing tone core and pitch center — don’t swallow or clip the second attack short.',
      jury: 'Two crisp uninterrupted cycles at 60+ BPM with buoyant, playful energy and steady intonation across B, A, and G.',
      variations: [
        'Syllable contrast: try a silky “du” (legato tonguing) vs a crisp sparkling “tu” (lighter staccato).',
        'Pair reversal: slur the two notes in each pair first, then re-introduce the whisper-light tongue without losing air continuity.',
        'Subdivision drill: switch the metronome to eighth notes (2x) and hear every pair ring right inside the beat.'
      ],
      facultyNote: 'Heavy articulation comes from stopping the air with the throat. Keep a warm air stream pressing gently forward behind the tongue — the tongue simply kisses and releases it.'
    },
    {
      tempo: 50, target: 68,
      marking: 'Adagio & profondo · ♩ = 50–68',
      character: 'Golden low register — open the throat and warm the stream for resonant E and F.',
      solfege: ['Sol', 'Fa', 'Mi', 'Fa', 'Sol'],
      tonic: 64,
      warmup: 'Set left fingers gently on G4. Add right index (F) and right middle (E) smoothly without pressing down tightly. Keep right fingers softly rounded and relaxed like holding a ripe peach.',
      etude: 'Play long glowing tones: G → F → E → F → G. If low E jumps nervously up an octave, relax the lower lip aperture slightly wider and direct your air a touch *lower* toward the bottom edge of the embouchure hole.',
      artistry: 'Low flute notes are pure velvet chamber magic. Give each note a warm dark oval vowel space inside your mouth (“oh/ah”) so E4 blooms softly across the room.',
      jury: 'Two calm uninterrupted passes with zero octave cracks, pure centered pitch on E4, and effortless right-hand softness.',
      variations: [
        'Slurred pairs: link G–F and F–E on one silky breath without tonguing the second note.',
        'Low-note bloom: sustain E4 for four beats starting whisper-soft and gradually warming the air without raising pitch.',
        'Blind finger test: look away and check you can drop straight onto E4 cleanly without glancing at your hands.'
      ],
      facultyNote: 'When the low register cracks upward, resist blowing *harder* or squeezing your lips. Just drop the jaw gently and aim your warm sigh slightly lower into the flute.'
    },
    {
      tempo: 52, target: 76,
      marking: 'Andante cantabile · ♩ = 52–76',
      character: 'A complete flute song — poised ascent, sunlit climax, and a poetic taper.',
      solfege: ['Mi', 'Fa', 'Sol', 'La', 'Ti', 'La', 'Sol', 'Fa', 'Mi'],
      tonic: 64,
      warmup: 'Rehearse only the ascending five-note arch (E–F–G–A–B) with a gentle crescendo toward B4. Rest silently for two beats, then play only the calm descent (B–A–G–F–E) tapering softly home.',
      etude: 'Join both halves smoothly around a single shimmering B4 peak (no repeated note!). Count one poised beat per note, then hold the resolving low E4 for four generous beats.',
      artistry: 'Sculpt the phrase like a miniature Debussy melody: warm low mystery on E, curious climb through G–A, radiant calm on B, and a silvery dying-away taper back down to the final low E.',
      jury: 'Play the entire phrase twice consecutively with pure tonal transitions across both hands and an effortless diminishing release on the final E4.',
      variations: [
        'Single breath challenge: breathe low and calm before E4 and glide all the way up and back without a mid-phrase breath.',
        'Slur vs tongued: perform once completely slurred (legato), then once with gentle singing “du” articulations.',
        'Drone glow: activate the E4 drone and listen to the luminous stability of your opening and closing E.'
      ],
      facultyNote: 'A performance phrase isn’t finished when the notes run out — hold your embouchure poised in complete silence for two beats after the final taper vanishes.'
    },

    // === DRUMS (30–35) ===
    {
      tempo: 54, target: 76,
      marking: 'Moderato marziale · ♩ = 54–76',
      character: 'Relaxed rebound and commanding pulse — let gravity throw the stick, not muscle.',
      solfege: ['1', '&', '2', '&', '3', '&', '4', '&'],
      tonic: null,
      warmup: 'Find the fulcrum point (about one-third up the stick). Wrap back fingers gently like a soft cage so the stick can pivot and rebound cleanly upward after every single hit — never squeeze the wrist.',
      etude: 'Count aloud “1 and 2 and 3 and 4 and” continuously. Play only beats 1, 2, 3, and 4 (R–L–R–L) keeping both sticks at identical starting heights (about 6 inches). Let the silent “&” beats glow inside your posture.',
      artistry: 'Listen to the true tone of your pad or drumhead: relaxed strikes pull warm resonant body out of the drum, while tight grips choke it into a thin smack.',
      jury: 'Four uninterrupted bars counting aloud smoothly with zero rushing coming out of beat 4 back into beat 1.',
      variations: [
        'Left-hand lead: start on L–R–L–R for four bars to awaken identical tone from the non-dominant hand.',
        'Dynamic stair-step: play Bar 1 pp, Bar 2 mp, Bar 3 mf, Bar 4 f — keeping identical relaxed grip throughout.',
        'Silent subdivisions: turn the metronome to quarter notes and verify every internal “&” stays exact.'
      ],
      facultyNote: 'The best drummers look like they are barely working. The drumhead wants to bounce the stick back into your hand — get out of its way and receive the rebound.'
    },
    {
      tempo: 50, target: 80,
      marking: 'Moderato uguale · ♩ = 50–80',
      character: 'Pearl-even eighth notes — match tone, height, and timing across both hands.',
      solfege: ['1', '&', '2', '&', '3', '&', '4', '&'],
      tonic: null,
      warmup: 'Drop your right stick alone four times on the center of the head listening carefully to its exact pitch. Match that exact pitch with your left stick four times so both hands sound like twins.',
      etude: 'Start gently at 50 BPM. Play R on numbers (1, 2, 3, 4) and L on every “&” across the full eight-step bar. Keep both stick tips finishing squarely at matching height after every single stroke.',
      artistry: 'Avoid automatically accenting the right hand on downbeats — for this study, sculpt eight silky-smooth pearls of equal dynamic weight and shimmering symmetry.',
      jury: 'Four seamless bars right-hand lead, immediately transitioning to four bars left-hand lead without dropping the count or shifting tempo.',
      variations: [
        'Ghost & accent: keep all “&” notes whisper-soft (ghosted 1 inch high) while playing 1–2–3–4 at a rich mezzo-forte.',
        'Reverse accents: whisper beats 1–2–3–4 and pop crisp musical accents on every “&” offbeat.',
        'Slow precision: try 42 BPM — playing ultra-slow reveals tiny imbalances instantly.'
      ],
      facultyNote: 'If two sticks sound different, watch *where* they strike the head. A half-inch closer to the rim completely changes both overtone and volume.'
    },
    {
      tempo: 56, target: 84,
      marking: 'Moderato con forza · ♩ = 56–84',
      character: 'The backbone of groove — warm anchored kick meeting crisp confident backbeat.',
      solfege: ['1', '—', '2', '—', '3', '—', '4', '—'],
      tonic: null,
      warmup: 'Sit tall with weight balanced on your sit-bones so your right foot floats smoothly above the pedal. Tap 1 and 3 steadily with your heel relaxed while saying “2” and “4” crisply out loud.',
      etude: 'Add the snare (left hand) strictly on 2 and 4. If your right foot twitches on 2 or 4, strip the hands back off for two bars and lock the voice + foot pocket cleanly first.',
      artistry: 'Think like a great studio player: place beats 1 and 3 deep and round in the chest, and let beats 2 and 4 snap with joyful pocket clarity right halfway between them.',
      jury: 'Six poised bars locked tightly to the pulse with equal distance between every kick and snare attack.',
      variations: [
        'Voice flip: whisper “1, 3” and shout confident energy on “2, 4” to physically feel the backbeat swing.',
        'Brush vs crack: alternate a soft snare rim/center tap on bar 1 with a bright open stroke on bar 2.',
        'Slow tempo pocket: lock into 48 BPM and resist speeding up between beat 2 and beat 3.'
      ],
      facultyNote: 'A great backbeat does not just hit beat 2 — it leans comfortably into the exact mathematical center between kicks, making everyone in the room nod effortlessly.'
    },
    {
      tempo: 50, target: 88,
      marking: 'Groove moderato · ♩ = 50–88',
      character: 'Your first ensemble pocket — three independent voices woven into one living band.',
      solfege: ['1', '&', '2', '&', '3', '&', '4', '&'],
      tonic: null,
      warmup: 'Sing the groove aloud before touching a surface: “boom-chick, boom-chick” under a shimmering “tss-tss-tss-tss-tss-tss-tss-tss.” Your ear should hear all three parts blended as a single record.',
      etude: 'Lock the steady right-hand hi-hat across all eight columns first. Layer kick on 1 and 3 (check column 1 lands simultaneously with zero “flam” gap!), then bring in crisp snare on 2 and 4.',
      artistry: 'Balance your internal mixer like a recording engineer: warm kick + confident snare form the foreground pocket, while hi-hat whispers smoothly at ~50% volume to bind the groove.',
      jury: 'Eight unbroken bars holding a balanced hi-hat pulse, clean unisons on every stacked strike, and zero tempo drift.',
      variations: [
        'Hi-hat pulse accents: slightly lean into quarter notes (1, 2, 3, 4) while whispering offbeat “&” taps for instant momentum.',
        'Zero flams: play ultra-slow (42 BPM) verifying kick+hat and snare+hat strike as single unified acoustic attacks.',
        'Bar 4 silence: play 3 bars groove, mute everything silently on beat 4 of bar 4 while counting, then land boldly on beat 1.'
      ],
      facultyNote: 'If two limbs land a split-second apart (a flam), slow down until your brain visualizes them falling straight through the exact same millisecond.'
    },
    {
      tempo: 54, target: 88,
      marking: 'Groove sincopato · ♩ = 54–88',
      character: 'Forward syncopation — hold the backbeat rock solid while the kick dances.',
      solfege: ['1', '&', '2', '&', '3', '&', '4', '&'],
      tonic: null,
      warmup: 'Tap steady hi-hat eighth notes with your right hand while counting loudly. Notice the kick leaves beat 3 *empty* and strikes the lively syncopated “&” of 2 and “&” of 3.',
      etude: 'Practice ONLY hi-hat + kick until your right foot feels joyfully independent — pause mentally on beat 3 to relish the open breathing room. Once effortless, weave the steady snare back onto beats 2 and 4.',
      artistry: 'Syncopation only sounds thrilling when beats 2 and 4 remain unshakably calm. Think of those offbeat kicks as playful springboards launching straight back into the snare and downbeat 1.',
      jury: 'Four unbroken bars at 60+ BPM with confident, crisp offbeat kicks and rock-solid snare alignment.',
      variations: [
        'Sing the bass drum: play hi-hat and snare while vocalizing the kick (“boom … boom-boom … boom”) out loud.',
        'Check beat 3: freeze briefly if needed on beat 3 to prove your foot doesn’t accidentally drop early.',
        'Dynamic contrast: play the double kick soft-to-strong leading naturally into beat 4.'
      ],
      facultyNote: 'What you *don’t* play creates the pocket. Leaving beat 3 empty of bass drum gives the entire groove elastic bounce and forward momentum.'
    },
    {
      tempo: 56, target: 90,
      marking: 'Allegro con brio · ♩ = 56–90',
      character: 'Musical phrasing — a fill is a sentence bridge, never an anxious rush.',
      solfege: ['1', '&', '2', '&', '3', '&', '4', '&'],
      tonic: null,
      warmup: 'Practice the transition silently in the air: two relaxed beats of groove (1–&–2–&), then seamlessly move both hands across snare (3–&) to warm low tom (4–&), springing straight back to kick + hi-hat on 1.',
      etude: 'Loop this single bar slowly, listening closely to the melodic pitch drop from bright snare down into singing low tom. Keep every single eighth note spaced with identical mathematical calm.',
      artistry: 'Great fills crescendo organically across beats 3 and 4 to build exhilarating anticipation before resolving cleanly onto beat 1 of the next bar — think of an upbeat before a symphony’s downbeat!',
      jury: 'Play the classic conservatory four-bar phrase: THREE full bars of locked groove followed seamlessly by ONE phrased fill bar, landing squarely on beat 1 with zero hiccup.',
      variations: [
        'Dynamic build: play the snare notes mp and open the tom notes mf to surge joyfully into the next downbeat.',
        'Air return: freeze beat 4’s final “&” momentarily if you ever feel rushed returning to beat 1’s kick + hat.',
        'Reverse voice: flip the fill melody — start on tom (3–&) and finish on crisp snare (4–&) for contrast.'
      ],
      facultyNote: 'Never treat a fill like escaping a burning building! Breathe smoothly through beat 3 and beat 4, listen to the drums sing, and arrive on beat 1 like you own the room.'
    }
  ],

  // Ear Training / Solfège Studio bank (intervals & triads)
  earIntervals: [
    { name: 'Major 2nd', semitones: 2, solfege: 'Do → Re', cue: 'A bright whole step — opening of “Happy Birthday”.' },
    { name: 'Minor 3rd', semitones: 3, solfege: 'Do → Me', cue: 'Warm, wistful color — opening of “Greensleeves” or Brahms Lullaby.' },
    { name: 'Major 3rd', semitones: 4, solfege: 'Do → Mi', cue: 'Radiant sunny third — “When the Saints” / classic doorbell.' },
    { name: 'Perfect 4th', semitones: 5, solfege: 'Do → Fa', cue: 'Open, noble stride — “Here Comes the Bride” / “Amazing Grace”.' },
    { name: 'Perfect 5th', semitones: 7, solfege: 'Do → Sol', cue: 'Pure crystalline ring — “Twinkle, Twinkle” / Star Wars fanfare.' },
    { name: 'Major 6th', semitones: 9, solfege: 'Do → La', cue: 'Lyrical romantic sweep — “My Bonnie Lies Over the Ocean”.' },
    { name: 'Octave', semitones: 12, solfege: 'Do → Do′', cue: 'Identical voice soaring higher — “Somewhere Over the Rainbow”.' }
  ],

  earChords: [
    { name: 'Major Triad', intervals: [0, 4, 7], solfege: 'Do · Mi · Sol', cue: 'Open, bright, and stable harmonic rest.' },
    { name: 'Minor Triad', intervals: [0, 3, 7], solfege: 'Do · Me · Sol', cue: 'Reflective, warm, and deeply expressive.' },
    { name: 'Diminished Triad', intervals: [0, 3, 6], solfege: 'Do · Me · Fi', cue: 'Restless, dramatic tension longing to resolve.' }
  ],

  // Core conservatory vocabulary for instant musical literacy
  glossary: [
    { term: 'Appoggio', def: 'Italian vocal breath support: balanced, buoyant expansion of the lower ribs allowing steady air flow without throat tension.' },
    { term: 'Apoyando / Tirando', def: 'Classical guitar rest stroke (finger rests on the adjacent string for warm fullness) vs. free stroke (finger swings clear for transparent texture).' },
    { term: 'Audiation', def: 'Hearing music clearly inside your mind before producing a single sound — the heart of ear training and accurate intonation.' },
    { term: 'Cantabile', def: 'Literally “singable.” Playing any instrument with the lyrical line, dynamic contour, and breath of a great vocalist.' },
    { term: 'Chiaroscuro', def: 'Italian “bright-dark” balance in resonant tone — shimmering clarity cushioned by warm depth.' },
    { term: 'Legato', def: 'Smoothly connected notes with zero silent gaps between attacks, like pearls strung on one continuous thread.' },
    { term: 'Rubato', def: 'Subtle expressive flexibility of tempo (“stolen time”) that bends a phrase organically while keeping the overall pulse alive.' },
    { term: 'Sounding Point', def: 'On bowed strings, the exact lane between the bridge and fingerboard where the bow hair draws the fullest, cleanest core.' },
    { term: 'Subdivision', def: 'Hearing the smaller equal pulses inside each main beat (e.g., “1 & 2 &” or triplets) to anchor unshakable rhythm.' },
    { term: 'Tendency Tone', def: 'A pitch with strong harmonic gravity — such as the leading tone Ti longing to resolve upward into Do.' },
    { term: 'Voicing', def: 'Bringing out one chosen line (usually the top melody or bass) slightly above the accompanying notes of a chord.' }
  ],

  tempoName(bpm) {
    if (bpm < 48) return 'Grave';
    if (bpm < 60) return 'Largo';
    if (bpm < 68) return 'Adagio';
    if (bpm < 80) return 'Andante';
    if (bpm < 104) return 'Moderato';
    if (bpm < 120) return 'Allegretto';
    if (bpm < 144) return 'Allegro';
    if (bpm < 168) return 'Vivace';
    return 'Presto';
  }
};
