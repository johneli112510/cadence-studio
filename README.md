# Cadence 1.4.1

Six courses with six guided exercises each. Choose any lesson. Play individual synthesized reference pitches or hear a sequence. The metronome tempo also controls example playback. Leave the page open for the timer. Completion dates, journal entries and tempo are stored in localStorage per browser and origin. The optional private library stores PDFs in R2. Progress remains device-local. Clearing browser data removes progress.

## First setup • private Cloudflare R2

Use this full project for an initial deploy. Keep all books, personal HTML files and keys out of the repository.

1. Open https://dash.cloudflare.com/ and select your account. Enable R2 if needed and review any billing terms. Under R2 Object Storage create a Standard bucket named `cadence-books`. Keep public access off, with no custom bucket domain or CORS rule. Alternatively use the included setup-r2.ps1 on Windows with Node.js LTS and sign into the correct account to create the bucket. Use one method only.
2. Deploy the GitHub project as described below. The root wrangler.toml maps the Worker binding `BOOKS` to this bucket.
3. In Workers & Pages → cadence-studio → Settings → Variables and Secrets, choose Production. Add an encrypted secret named `BOOKS_KEY`. Generate a new random 48-character alphanumeric password in your password manager and save it there. This is a dedicated library key. Never enter a Cloudflare API token. Redeploy production after saving the secret.
4. Visit the production HTTPS address and choose Books → Cloud books. Enter the library key. For bulk setup, open Import the eight course PDFs, select all eight originals, choose Import selected and then Refresh list. Names and page counts are matched locally, existing references are skipped. For individual uploads select the matching reference, choose the original PDF and select Upload PDF. Repeat for each reference. Extra books can be opened separately. Keep your own backup before confirming a replacement.
5. On your other devices open the same address and unlock Books with the same key. Lesson references open the cloud PDF at the correct PDF page. Unavailable cloud references fall back to imported local pages. Lock the library when done. Refreshing also clears the in-memory key. Local offline copies are separate and remain available until removed.

This is a single-owner library. Anyone with the key can read and replace books. Rotate the secret and redeploy if disclosed. No credentials are embedded. A file must be a readable PDF of up to 90 MiB, with enough pages for the selected reference. The server streams objects and returns authenticated byte ranges. The browser validates the document and page count. For remote deletion, use the R2 dashboard and check the object name carefully.

| Reference | R2 object | Example lesson |
| --- | --- | --- |
| Adult Piano Adventures | cadence/v1/0.pdf | Piano 1 |
| Drum Book | cadence/v1/1.pdf | Drums 4 |
| Essential Elements Flute | cadence/v1/2.pdf | Flute 1 |
| Key Signature Chart | cadence/v1/3.pdf | Singing 3 |
| A Piano Course for Adults | cadence/v1/4.pdf | Piano 3 |
| String Builder Violin | cadence/v1/5.pdf | Violin 1 |
| Guitar Scales | cadence/v1/6.pdf | Guitar 2 |
| Voice Lessons Handbook | cadence/v1/7.pdf | Singing 1–6 |

## GitHub and Cloudflare Workers

Cadence uses Workers with Static Assets. Keep the existing cadence-studio Worker connected to the main branch. Use the repository root, leave the build command empty and set the deploy command to `npx wrangler deploy`. No Pages project is needed.

The Worker serves the public directory. Requests for /api/books use the authenticated library handler. The cadence-books R2 bucket must exist in the same account. Keep BOOKS_KEY in Worker secrets and out of the source and build settings. Without this secret the cloud API returns 503 and the lessons still work.

Verify with `npx wrangler deploy --dry-run` and check the production build after pushing. Visit the deployed address, open Books, then unlock and test a lesson link. The bucket stays private.

Reference https://developers.cloudflare.com/workers/static-assets/binding/

## Testing

Open public/index.html directly or run python -m http.server 8080 --directory public and visit http://localhost:8080.
Check playback, tempo and timer on the target device with sound enabled. Try changing vocal range, writing a practice note and marking complete. Reload and inspect Progress. Use Undo to clear the completion mark.

Flute reference https://www.wfg.woodwind.org/flute/fl_bas_1.html

## 1.1.0 release

Full initial upload including all 36 lessons. The drums course adds four synthesized percussion pads, six one-bar exercises, visual eighth-note counting, variable tempo and optional looping. Playback uses browser timers, so keep the tab active. No microphone or automated scoring. The original 30 lesson IDs are unchanged. Suggested reading titles are optional. No Drive links, books, recordings or account keys are included.

Test by opening Drums, selecting lesson 4, tapping each pad, and playing the loop at 60 BPM. Check that the first column highlights kick and hi-hat together. Turn off Loop and verify it stops at the bar boundary. Mark complete and reload Progress.

## 1.2.0 • Book practice

Each of the 36 lessons includes an original exercise and a guided reading task. Page references count from the PDF cover. Singing uses Mick Jutila’s handbook on PDF pages 6–8, 14 and 18–21. Existing R2 users can upload just Voice Lessons Handbook.pdf into its own slot. All previous object names are unchanged. The Books tab lists all eight sources and related lessons.

Use public as the static output directory and retain functions at repository root. Keep the separate private HTML and all original PDFs out of the repository and public assets. For personal offline use, open the private edition in a browser with JavaScript enabled. To show the 51 selected pages in the hosted app, open Books and select the private HTML from your device. The app reads the page data locally without executing the selected file. It saves the pages in IndexedDB for the current browser and site when storage is available. Repeat on other devices. Books → Remove local pages clears that imported copy, leaving progress and notes intact. The standalone edition keeps its embedded pages.

Check the reader by opening Piano lesson 1, choosing PDF page 18 and zooming in. Confirm that the printed page is 17. Try the same after a reload. An unloaded browser should see only the prompts and references.


## R2 verification

For local development, use a temporary test key in .dev.vars as BOOKS_KEY and run npx wrangler@4 dev --local. Local storage is separate from production. Test an incorrect key, a valid upload, a second session, navigation to Piano 1 PDF page 18, Lock, and an unauthenticated GET to /api/books (expected 401 when configured). A 503 indicates a missing binding or secret. If the API returns HTML, verify the functions directory and project root.

PDF rendering uses Mozilla PDF.js 5.4.624 under public/pdfjs with the included licenses. The R2 logic uses the Worker entry point and functions/api/books.js. No D1 database is needed.
