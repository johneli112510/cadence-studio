# Cadence 3.9.0 · Combined instrument Studios

This single update builds on 2.9.5 and preserves saved courses, assignments and examinations. No schema migration, new bindings or manual sample upload.

## Practice

- Open a Studio and expand Sound & tuner. Sampled playback uses 55 local single-note or percussion samples in eleven on-demand banks, 962,090 bytes total before transfer compression. Original synthesis remains selectable and is used while loading or if decoding fails. The conducting pulse uses a neutral click.
- In Grand piano, open Chords. Choose a hand, block chords or arpeggios and a valid inversion, or play a one-octave major or natural minor scale. Fingerings are suggestions. Listen and Your turn both follow the selection.
- Guitar has 84 root and quality combinations and high G ukulele has 60. Change roots to move shapes. Play strum demonstrates downstrokes, alternating strokes and syncopation.
- Violin and viola have seven position choices. Cello includes first through fourth and a neck octave reference. Choose the string, shift and bow pattern, then practice sliding the first finger. Bow cues are visual and timing guides.
- Flute covers C4–C7 on a C foot, alto saxophone written B♭3–F♯6 with the optional high key, and Baroque soprano recorder written C4–D6. Selected alternates are available for specific transitions. Bell closure and accessory keys depend on the instrument. These charts cover the indicated chromatic ranges, excluding extended techniques and exhaustive trill or alternate tables.
- Vocal studio has four transposable SATB exercises. Select a comfortable starting pitch before singing. Voice part is chosen by the singer.
- Conducting includes two 7/8 groupings, 9/8, section entrances, expressive gesture size and a suspended beat for fermata practice.
- Drum studio adds paradiddle-diddles, flam taps, drag paradiddles, nine-stroke rolls and a coordination groove to the playable kit.
- Tune listens to a single concert pitch locally and reports Hz, cents and the percentage of recent readings within ten cents. Microphone permission is optional. Stop releases the stream. No recording is uploaded by the tuner.
- Connect MIDI in the Grand piano sound panel for note on/off, velocity, live key highlighting and guided keyboard input on compatible browsers. No system exclusive messages. Touch input remains available.

## Sources and limits

Isolated notes rendered with FluidSynth from S. Christian Collins’ GeneralUser GS 1.471. See [license and provenance](GeneralUser-LICENSE.txt). The author permits software use and notes incomplete historical provenance for some samples. Ukulele uses a shortened nylon guitar sample. Voice uses a choir patch. Samples are pitch-shifted from nearby roots and have finite sustain. These are not individual recordings for every key or articulation.

Chart references include [flute](https://www.wfg.woodwind.org/flute/fl_bas_3.html), [saxophone](https://www.wfg.woodwind.org/sax/sax_bas_2.html), [recorder](https://www.wfg.woodwind.org/recorder/rec_bas_3.html) and [recorder alternates](https://www.wfg.woodwind.org/recorder/rec_alt_1.html).

## Checks

Run node --test *.test.mjs. Chromium touch checks used local fixtures, a generated A4 microphone stream and virtual MIDI messages. Physical iPad audio, real microphones, hardware MIDI, instrument-specific tuning and browser permission behavior still need field testing. Roll back by reverting the combined release commit.
