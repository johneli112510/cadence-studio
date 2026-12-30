# Cadence 1.1.0

Six courses with six guided exercises each. Choose any lesson. Play individual synthesized reference pitches or hear a sequence. The metronome tempo also controls example playback. Leave the page open for the timer. Completion dates, journal entries and tempo are stored in localStorage per browser and origin. No accounts, uploads or server database. Clearing browser data removes progress.

## GitHub and Cloudflare Pages

1. Extract the ZIP. Open https://github.com/new and create a private repo named cadence-studio with no starter files.
2. Select uploading an existing file. Drag the public folder and this README together into the upload area. Commit to main. Verify public/index.html is visible along with all three WebP assets inside public.
3. Open https://dash.cloudflare.com/ and select Workers & Pages. Create an application, choose Pages and import an existing Git repository. Authorize GitHub access for cadence-studio and select it.
4. Use production branch main, framework None, build command exit 0, output directory public. Keep the root at repository level. No environment variables are required.
5. Save and deploy. Open the assigned pages.dev URL and check each course. Treat this address as public unless you configure access controls. Further commits to main redeploy automatically.

Reference https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

## Testing

Open public/index.html directly or run python -m http.server 8080 --directory public and visit http://localhost:8080.
Check playback, tempo and timer on the target device with sound enabled. Try changing vocal range, writing a practice note and marking complete. Reload and inspect Progress. Use Undo to clear the completion mark.

Flute reference https://www.wfg.woodwind.org/flute/fl_bas_1.html

## 1.1.0 release

Full initial upload including all 36 lessons. The drums course adds four synthesized percussion pads, six one-bar exercises, visual eighth-note counting, variable tempo and optional looping. Playback uses browser timers, so keep the tab active. No microphone or automated scoring. The original 30 lesson IDs are unchanged. Suggested reading titles are optional. No Drive links, books, recordings or account keys are included.

Test by opening Drums, selecting lesson 4, tapping each pad, and playing the loop at 60 BPM. Check that the first column highlights kick and hi-hat together. Turn off Loop and verify it stops at the bar boundary. Mark complete and reload Progress.
