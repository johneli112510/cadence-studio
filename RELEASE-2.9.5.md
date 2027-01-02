# Cadence 2.9.5 · Combined academy release

Single update from 2.9.0. Course, lesson, book, jury and exam identifiers remain stable. No database migration, resource changes or PDF uploads.

## Practice

Five Studio metronomes schedule clicks on the audio clock with 120 ms lookahead. Late beats are skipped and backgrounding cancels queued clicks. Vocal playback and these Studios share the exact saved 40–200 BPM setting. The instrument profiles remain unchanged pending device listening feedback.

## Academy

Progress and course pages now cover 48 semesters. Each has theory, listening, reading and rhythm assessments. Viola uses alto clef, cello uses bass clef, and only drums uses the percussion duration test. The teacher assigns a recorded jury and grades four criteria out of five. A teacher pass and at least 80% in each of the four exams qualify a student for a printable semester certificate. Self-assessment does not award a certificate.

The current jury workflow accepts audio only. Conducting gestures require live teacher observation alongside the submitted rehearsal recording.

## Curriculum audit

Checked the generated catalog with full access. All 576 lessons have references. All 1,256 references match the allowed course book slots and edition bounds. Rendered all 401 unique referenced PDF pages from 16 saved reference files and checked for blank output. All 16 page counts matched. This checks saved editions, not byte identity with the live R2 objects.

| Course | Lessons | References | Distinct pages |
|---|---:|---:|---:|
| Piano | 48 | 97 | 11 |
| Violin | 48 | 214 | 23 |
| Guitar | 48 | 96 | 6 |
| Singing | 48 | 157 | 14 |
| Flute | 48 | 75 | 5 |
| Drums | 48 | 76 | 8 |
| Conducting | 48 | 301 | 145 |
| Viola | 48 | 48 | 46 |
| Cello | 48 | 48 | 31 |
| Ukulele | 48 | 48 | 46 |
| Alto Saxophone | 48 | 48 | 41 |
| Recorder | 48 | 48 | 30 |

Distinct counts overlap where courses share a book. The 252 advanced lessons in the first six courses reuse foundation pages for review. These links are not individual advanced textbook assignments. The audit covers technical alignment, not teacher certification of every page's pedagogical fit.

## Verification and rollback

45 Node tests passed, including permissions, certificate isolation, timing, recording and grading. Local Chromium touch checks at 320×620, 390×844, 844×390, 1024×1366 and 1360×900 covered semester screens, exam navigation, vocal looping and Studio tempo. Physical iPad listening and print output are unverified.

Rollback by reverting the combined commit. Keep new semester data in place. The older build does not display terms 24–47.
