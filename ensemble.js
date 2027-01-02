// Original guided activities. References use PDF pages, including the covers.
function lessons(text){
 return text.split('\n').map(row=>{
  const [page,title,task,check]=row.split('|')
  return [title,page,task,check]
 })
}
export const ukulele=lessons(`4|Meet your ukulele|Trace a string from its bridge to its tuner. Identify the nut and the first three frets.|Point to string one and string four without looking at a diagram.
5|A stable playing position|Balance the body against your ribs with a relaxed forearm. Lift your fretting fingers clear.|The neck stays in place for two quiet breaths.
47|High G tuning|Compare each open string with the reference below. Sing the target before adjusting one peg at a time.|Identify C as the lowest sounding string in high G tuning.
6|A clear fretted note|Press just behind the third fret of the A string. Release pressure until it buzzes, then restore just enough.|Three clean starts with a relaxed thumb.
7|Read a ukulele chord box|Trace each string in the diagram. Say open or name the fret before forming the shape.|Check four individual strings for muted notes.
7|One finger C major|Fret the first string at three with the ring finger. Brush all four strings and release.|The other three strings ring freely.
8|A quiet chord change|Choose the two shapes on the page. Move between them silently on every fourth click.|Arrive before the next downbeat five times.
9|Balance an F shape|Place the E string at fret one and G at two. Pluck across the shape slowly.|Open C and A both ring.
10|Light upward brushes|Move continuously down and up. Catch only the upper strings lightly on the way back.|The upbeat is lighter than the downbeat.
11|Find the next chord early|Scan a line and name the next shape one beat before moving.|Keep the strumming arm moving through three changes.
12|Strum without watching|Play one familiar pattern on muted strings, then add a chord while looking ahead.|Maintain the pattern for eight bars.
14|Ukulele check · Accompaniment|Select a short chord study. Give yourself two lead-in beats and record one pass.|Count the changes that landed on time and repeat one weak transition.
15|Count before strumming|Tap four steady beats and speak the values on one printed line. Transfer the taps to muted strings.|Every bar has the right number of beats.
16|Staff to fretboard|Find middle C below the treble staff. Pluck open string three and sing the next higher step.|Locate the same note three times on the page.
17|Third-string steps|Play open C and second-fret D separately. Alternate while keeping the fretting finger near the string.|Both notes have matching volume.
18|Second-string landmarks|Find E open and F at fret one. Play across strings three and two slowly.|Avoid an extra attack during the crossing.
19|Follow a melodic contour|Trace the rising and falling shapes of a line. Say each direction before playing.|A partner can follow your contour by ear.
20|Build the G triangle|Place fingers on strings three, two and one at frets two, three and two. Test each contact.|The open fourth string stays clear.
21|Respect the no-chord sign|Mark the silent span. Keep the hand moving without touching the strings and resume on cue.|No ringing sound crosses into the silent span.
22|Rest with intention|Strum one chord and damp it with the side of the hand. Count the printed rest aloud.|The return sounds exactly on the click.
23|First-string anchors|Compare open A and second-fret B. Add the third fret and listen for the smaller final step.|Distinguish the whole step from the half step.
24|Join three melody strings|Isolate each crossing in one printed line. Pluck the boundary notes before restoring the phrase.|No pause at a string change.
25|Three beats of resonance|Sustain a dotted half note through three clicks. Prepare the next placement without shortening the sound.|The third beat remains audible.
26|Ukulele check · Half steps|Find adjacent frets on two different strings. Demonstrate the same small interval in both locations.|Name both pitches and repeat without a buzz.
27|First partial barre|Lay one finger across two neighboring strings close to a fret. Release between short attempts.|Both strings ring without extra thumb pressure.
28|Change out of a barre|Practice leaving a barred shape for an open shape. Keep a common finger near its destination.|Four changes without a delayed downbeat.
29|Read a sharp on frets|Find a natural note and move one fret toward the bridge. Compare each pitch with the grid.|Return to the natural without changing strings.
30|Even eighth-note brushes|Speak the beat and its halfway point. Alternate down and up on a muted chord.|Eight equally spaced brushes over four clicks.
31|Keep the melody forward|Play a short line with equal attacks. Repeat with a gentle emphasis on its destination.|A listener can identify the phrase peak.
32|Accompany a partner|Agree on an opening tempo and a final cutoff. Keep your strokes small while a partner sings.|The words remain clear over the instrument.
33|Recover after a missed beat|Skip one deliberate strum in a familiar passage. Keep counting and rejoin on the next bar.|Resume without restarting the phrase.
34|Recall three chord shapes|Choose three diagrams and cover the page. Form each shape, then inspect it string by string.|All three match the diagrams.
35|Hear a seventh chord|Compare F and F7 using the chart. Pick the string whose pitch changes separately.|Identify the changed note by sound.
36|Decode ukulele tab|Match the four tab lines to strings. Read fret numbers from left to right before playing.|Explain the difference between a zero and a blank.
37|Keep time while reading tab|Clap the rhythm first. Play a short tab line while keeping the same internal count.|Two passes at one tempo.
38|Ukulele check · Dominant color|Compare A major and A7 on the chart. Pluck each string and locate the contrasting pitch.|Identify the seventh shape without seeing its label.
39|Move a closed shape|Choose a shape with no open strings. Move it one fret toward the bridge as a unit.|All four pitches rise together.
40|Plan a position change|Choose two positions from the exercise. Look at the landing fret before moving the hand.|The first attack after the shift rings immediately.
41|Steady chord rhythm|Mark changes above a four-bar passage. Strum only the change points, then fill in the beats.|The change points remain aligned.
42|Shorten the shift|Release pressure while keeping light contact with the strings. Move slowly between two closed shapes.|Compare the amount of slide noise on two takes.
43|Choose efficient fingering|Try two ways to finger the most difficult chord pair. Count how many fingers must move.|Select the version with the clearest sound at tempo.
44|Control the strumming arc|Play a chord passage twice with different stroke widths. Keep the wrist loose.|Produce a clear contrast without accelerating.
45|Make a phrase breathe|Choose a phrase ending. Let the final chord settle before preparing the next entrance.|Silence has a measured length.
46|Stage a ukulele performance|Select a passage with your teacher. Mark a starting cue and a release. Record without restarting.|Write one comment on rhythm and one on chord clarity.
47|Tune again by ear|Listen to the four reference tones in a different order. Compare each with its open string before checking a tuner.|Name the string most in need of adjustment.
48|Major and minor by ear|Pick two shapes with the same root and different quality. Listen to which pitch changes.|Recognize both qualities in three blind trials.
49|Chart to accompaniment|Pick a chord from the second chart page. Locate it in a chosen score and rehearse its approach.|Enter the shape correctly from the preceding bar.
50|Ukulele recital|Choose a strum from the chart that fits your selected piece. Perform once for a listener and repeat with their feedback.|Document your tempo, one successful change and a next goal.`)
export const saxophone=lessons(`3|Alto saxophone posture|Adjust the strap until the mouthpiece comes to you. Let your hands rest on the key pearls.|Your head stays level without lifting the shoulders.
3|Reed and mouthpiece|With your teacher, center a moistened reed on the mouthpiece and secure the ligature. Inspect the tip.|The reed sits evenly and the thin tip is undamaged.
4|Assemble the alto|Support the body away from the keys while attaching the neck. Align the mouthpiece and check the octave mechanism.|The keys move freely and return when released.
4|Silent key placement|Find the left thumb rest and the right thumb hook. Touch and release the main keys slowly.|Curved fingers stay near the pearls.
5|A centered first sound|Use the printed starting fingering. Take a quiet breath and sustain at a comfortable volume for four counts.|The pitch starts promptly and ends without a scoop.
5|Release with the tongue|Start three short tones with a gentle tongue release and continuous air support.|Attacks sound equally clear without a burst of air.
6|Sustain to the double bar|Count one printed line before playing. Plan a breath at its boundary.|Hold the last note through its entire value.
6|A quiet release|Play a comfortable pitch for four beats. End the airflow together with the hand cue from a partner.|No extra tongue sound at the end.
7|Match note and key|Name each written pitch in a review line. Finger the line silently and then play it slowly.|The hands change together at each boundary.
7|Written versus sounding pitch|Select written G in the pitch tool and compare with your alto. Repeat on written A.|Explain why the sounding note differs from the written one.
8|Whole notes and silence|Alternate four beats of sound and four beats of rest. Keep counting during the breath.|Three returns land directly on beat one.
9|Alto check · Watch a hold|Have a partner extend a fermata and signal the release. Repeat with a different duration.|Both releases follow the cue rather than a fixed count.
10|Add one saxophone fingering|Compare the new note diagram with a familiar pitch. Move only the keys that change.|Four transitions without a stray intermediate pitch.
11|Subdivide on one breath|Speak eighth-note subdivisions, then tongue them on one pitch with steady air.|The last attack is as clear as the first.
11|Coordinate tongue and fingers|Play two alternating notes slurred, then lightly articulated. Keep the same hand timing.|Articulation adds no gap between fingers.
12|Read the meter first|Identify the beat unit and beats per bar. Conduct one measure before playing the line.|The barline does not interrupt the air.
13|Build a performance warm-up|Take a short warm-up slowly. Repeat after isolating the least stable interval.|Record whether the second attempt centers sooner.
14|Lead a band entrance|Give two preparatory beats to a partner and enter together. Exchange roles.|The attack is together in both directions.
15|Hold through a tie|Count both note values as one duration. Tap the second printed note silently while sustaining.|No second tongue attack is audible.
16|Group three on alto|Pulse a lighter second and third beat after a clear first beat. Maintain airflow throughout.|The third beat lasts its full value.
17|Cancel an accidental|Mark where a natural changes a previous alteration. Practice both fingerings in isolation.|The correct fingering returns at the next bar.
18|Listen across a duet|Play one part while a partner speaks the other rhythm. Reverse the roles.|Neither player loses the shared downbeat.
19|Alto check · Daily tone|Record the same warm-up at two comfortable volumes. Compare the pitch at each release.|Retain the pitch center at the quieter volume.
19|Alto check · Concert pitch|Choose a written note and predict its concert pitch before tapping the tool. Match the reference on your alto.|Predict three correct concert notes.
20|A sharp in context|Find a sharp and identify how long it applies. Loop the bar on either side of the sign.|The altered pitch occurs only where intended.
21|Prepare a register change|Read the new diagram. Practice the preceding fingering and the new one slowly without blowing, then connect them.|No unintended octave jump.
22|Restore the natural|Compare the altered pitch with its natural partner. Use small finger movements and a steady embouchure.|Pitch changes without a change of volume.
23|Count a dotted quarter|Count six eighth-note subdivisions. Sustain the first three as a group before continuing.|The note following the dot arrives on the correct subdivision.
24|Play with piano|Identify the accompaniment cue before the solo. Have a partner give that cue twice at different tempos.|Enter at the speed of the accompaniment.
25|Connect wide intervals|Finger the widest leap silently. Sustain its upper pitch alone before approaching from below.|No squeezed sound on arrival.
26|Shape an interval study|Break a jumping passage into two-note cells. Overlap the final note of one with the next cell.|Connect the cells without extra breaths.
27|Navigate two endings|Trace the repeat path with a finger. Speak the measure order and play only the boundary bars.|Take each ending once in order.
28|Refine key coordination|Choose a leap that moves several fingers. Close the keys slowly together and repeat with air.|No unwanted note between the two pitches.
29|Name scale degrees|Locate the tonic and fifth in the printed scale. Pause on both while listening for stable tone.|The tonic matches on the return.
30|Match section articulation|Agree on note length with a partner. Compare one passage played separately and together.|The release points line up.
31|Alto check · Tone and technique|Choose one long-tone and one moving exercise. Keep the same sound quality between them.|The moving notes retain the resonance of the long tone.
32|Place an eighth rest|Tap an unbroken subdivision and leave the marked half-beat silent. Keep the tongue ready.|The next attack stays in time.
33|Bring out a dance accent|Select a short printed phrase. Emphasize its pulse with air rather than a heavy tongue.|The accent stays centered.
34|Two spellings on alto|Choose an enharmonic pair from the page. Name both spellings and check the pitch.|Explain how the notation changes while the sound stays the same.
35|Listen for a phrase peak|Mark one destination in the line. Begin below your maximum volume and grow toward it.|A listener hears the intended high point.
36|Plan a longer breath|Mark a breath at a phrase boundary. Play the end of the phrase first, then add the beginning.|The final note keeps its full duration.
37|Balance an ensemble part|Decide where your line supports another voice. Reduce the volume there while keeping a clear core.|The lead remains audible throughout.
38|Rehearse an orchestral entrance|Count from a marked rehearsal point. Begin the first sound after the rest with a prepared breath.|Two accurate entrances without a spoken cue.
39|Perform for a listener|Choose an excerpt and announce the tempo. Play it through, then ask about pulse and tone.|Use one specific observation in a second take.
40|Play in a small group|Assign a leader, agree on the opening breath and watch for releases.|Compare the first and last attacks across the group.
41|Scale into arpeggio|Play a printed scale slowly. Identify the chord tones and play the corresponding arpeggio.|Keep the same pulse through the larger gaps.
43|Read a fresh rhythm|Count a new rhythm with a metronome. Play on a single pitch before restoring any note changes.|Complete the line twice without losing the beat.
45|Alto final practicum|Write a short original rhythm, play it on a comfortable pitch, then perform your chosen score. Review fingerings on pages 47–48.|Record one timing and one tone goal for the next rehearsal.`)
export const recorder=lessons(`3|Assemble the recorder|Align the mouthpiece and finger holes. Check that the little finger can reach the lowest holes comfortably.|The instrument rests steadily without twisting the wrist.
3|Balance on the right thumb|Place the left hand above the right. Balance the recorder on the lower thumb and keep both shoulders loose.|The left fingers lift without tipping the recorder.
4|Seal the finger holes|Cover each hole with a soft finger pad. Inspect the circular impressions after a brief hold.|Each pad covers its hole completely.
4|Left thumb control|Close the thumb hole and hover the left index finger over the first front hole. Repeat without squeezing.|Thumb pressure stays light during each change.
5|First recorder B|Cover the thumb and first front hole. Whisper a gentle too and transfer it to the instrument.|Four clear starts with no squeak.
5|A silent quarter rest|Alternate one beat of B with one silent beat. Keep the fingering in place.|The air ends cleanly and returns on time.
6|Find a gentle air speed|Play B softly. Gradually add air, then return to the clearest stable sound.|Hold three seconds without a pitch surge.
6|Move from B to A|Add the left middle finger while maintaining thumb coverage. Practice the motion silently first.|The note changes once with no whistle.
7|Add G to the hand|Close the left ring finger for G. Alternate A and G using a small lift.|Four changes with a steady pitch center.
7|Read three note names|Point to the familiar notes in a line. Say the names, finger them silently, then play.|Complete one line without looking at your hands.
8|Give a melody direction|Trace a printed phrase in the air. Connect the notes toward one destination with steady air.|A partner can hear the phrase settle.
9|Recorder check · Held note|Watch a partner signal a hold. Keep a gentle tone until their release gesture.|Two releases together without a final chirp.
10|Two sounds per beat|Speak two light syllables per pulse. Play them on A at 60 BPM.|Eight attacks remain evenly spaced.
10|Keep the air moving|Alternate one long tone with two short ones. Let the tongue separate the notes without a new breath.|The second short note is as clear as the first.
11|Feel a two-beat measure|Conduct down and up, then tap the two beats while reading. Play one line without stopping.|The stronger beat returns regularly.
11|Enter after silence|Count one empty measure before starting a line. Repeat with two empty measures.|The first sound arrives exactly on one.
12|Match a recorder phrase|Listen to a partner play a short passage from the page. Match its articulation and breathing.|The two performances have similar note lengths.
13|Low E without force|Cover the thumb and first five front holes. Start with a very gentle air stream.|Low E speaks directly without a high chirp.
13|Move the right hand together|Alternate G and E slowly. Land the right index and middle fingers at the same instant.|No intermediate pitch is audible.
14|Plan a recorder breath|Mark a breath at the end of a short line. Practice the final two beats before playing the full line.|The ending keeps its full duration.
15|Sustain a tied note|Trace the tie and add both note values. Play with one start and a continuous stream of air.|The second printed note has no repeated tongue.
15|Count through the barline|Tap quarter beats through a tied passage. Breathe only after the complete held value.|The next note starts on its written beat.
16|A gentle triple pulse|Tap the strong beat and whisper two lighter beats. Repeat the exercise with a small accent on one.|The last beat never shortens.
16|Recorder check · Three in a bar|Choose a short triple-meter line. Lead a partner in with one empty measure.|Start and finish on the same pulse.
17|Low D seal|Add the right ring finger to low E, closing both openings if the hole is split. Blow gently.|The low note starts three times without leaking.
17|Step between E and D|Keep five front holes sealed while lifting and lowering the right ring finger.|Only one finger moves during each change.
18|Light folk articulation|Speak the rhythm before playing. Use a light tongue on repeated notes and compare two takes.|The rhythm stays lively without excess air.
19|Follow a repeat sign|Point through the printed route before playing. Rehearse the last beat leading back to the beginning.|Return without an extra beat.
20|Upper C on recorder|Close the thumb and second front hole. Change from A by lifting the index finger.|Keep the middle finger sealed and the pitch stable.
20|Exchange B and upper C|Trade the index and middle fingers in one small motion. Rehearse in silence before adding air.|No extra note between the two pitches.
21|Dotted rhythm on one note|Count in eighths. Sustain a dotted quarter for three subdivisions before the shorter note.|The short note arrives without a rush.
21|Transfer a dotted rhythm|Clap the printed rhythm and then play it with the written fingerings.|The rhythm survives every finger change.
22|Upper D response|From upper C lift the thumb while keeping the second front hole covered. Keep the right thumb balanced.|The instrument stays steady as the thumb opens.
22|Cross the upper boundary|Alternate upper C and D slowly. Match each pitch with the reference before increasing speed.|The change is clean at a soft volume.
23|Whole rests in a group|Silently count the entire rest while a partner taps. Prepare the next fingering before the entrance.|Rejoin the group on the correct pulse.
24|Recorder check · Read ahead|Read a short unfamiliar line. Mark one tricky leap and rehearse it separately before a full take.|Play through the leap without slowing.
25|Choose the correct F|Check whether your instrument uses Baroque or German fingering. Compare its chart with the printed F and try a gentle tone.|Match F on the pitch tool using the correct system.
25|Connect G and F|Practice the right-hand motion for F without lifting the left fingers. Add air after three silent trials.|No gap between the pitches.
26|Raise a note by a semitone|Identify the sharp in the example. Check its fingering against your instrument chart, then compare both sounds.|Recognize the higher note by ear.
26|Read the accidental boundary|Mark the bar in which the sharp applies. Read the following measure before playing.|Return to the intended pitch after the barline.
27|Keep a buoyant pulse|Select a phrase with repeated rhythm. Clap it and then play with a relaxed tongue.|The last repetition has the same energy as the first.
28|Lower a note by a semitone|Locate a flat in the music. Compare the altered and natural pitches with the reference buttons.|Hear the smaller interval without changing breath pressure.
29|Lowest C on soprano|Close every hole, including both parts of paired holes. Use warm, gentle air and reset between attempts.|A clean C sounds three times at soft volume.
29|Low register descent|Begin on E and lower one finger at a time. Listen for leaks as the little finger lands.|Keep each low pitch resonant without blowing harder.
30|Recorder performance plan|Choose a selection and mark three landmarks for recovery. Begin independently at each one.|Find the next landmark after a deliberate pause.
31|Blend with another player|Agree on tempo and breathing points. Take turns leading a short phrase and matching the other player.|Entrances align without one sound dominating.
33|Fingering chart challenge|Have a partner name five notes. Find the chart entry and demonstrate each fingering before playing.|Four of five notes speak clearly on the first try.
30|Recorder recital and review|Perform a selected piece after a silent count-in. Record it and check the first attack, breathing and release.|Demonstrate one improvement on a second take.`)
