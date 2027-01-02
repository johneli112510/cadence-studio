# Cadence 2.9.0 · Studio metronome & vocal loop

Connected shared tempo (`state.bpm`) and metronome/loop controls to the practice studios without interrupting note or chord playback.

Changes:
- Added inline BPM-synced metronome controls (`−5`, readout, `+5`, `Metronome` / `Stop click`) to Viola, Cello, Ukulele, Alto Saxophone, and Recorder studios in `public/lab.js`, clamped to 40–200 BPM and persisted with `save()`. The pulse stays active while tapping notes and stops on navigation (`hashchange` or `open()`).
- Initialized `public/vocal.js` playback tempo to the nearest option to `state.bpm` and added a `Loop` button next to `Listen` to repeat warm-up patterns continuously until stopped.
- Displayed live `state.bpm` inside the Metronome button in `public/stringclass.js`.
- Bumped `/lab.js?v=2900`, `/stringclass.js?v=2900`, and `/vocal.js?v=2900` in `public/index.html`.
- Added an automated studio metronome test in `studio.test.mjs`.

No extra downloads, audio permissions, or database changes.

Rollback by reverting this commit and redeploying.
