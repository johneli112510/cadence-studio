# Cadence 2.8.7 · Audio hardening & smoke tests

Hardened `public/timbre.js` edge cases and added automated Node smoke tests for `instrumentTone`. Existing harmonic profiles, envelopes, Studio engines, and neutral references remain unchanged pending physical device listening.

Changes:
- Clamped short pluck noise fade-out ramp to note end (`Math.min(end, t + .045)`).
- Guarded `stop()` so sources are not stopped with a timestamp in the past when called after `end`.
- Added `timbre.test.mjs` covering all 9 non-piano pitched courses across octaves (MIDI 48, 60, 69, 81), short pluck clamping, piano `grandEngine` delegation, neutral `tone()` fallback, `stop()` safety, and `AudioContext` reset caching.
- Bumped `/timbre.js?v=2870` in `public/index.html`.

No extra downloads, audio permissions, or database changes.

Physical device listening across phone speakers and headphones remains outstanding before adjusting timbre gains or filter cutoffs.

Rollback by reverting this commit and redeploying.
