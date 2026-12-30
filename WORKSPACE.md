# Cadence 1.15 · Student workspace

The Worker requests automatic D1 provisioning for WORKSPACE (cadence-student-workspace) and creates workspace_items idempotently on first use. Existing R2 accounts and books stay in place. The older optional account schema does not apply. Keep the R2 bucket private. R2 stores very large page drawings under workspace/v1/. Do not delete objects while referenced by D1.

Progress → Student workspace shows sync status. After upgrading, open Cadence on each previously used browser with the same account and allow it to finish syncing. Existing local student data stays associated with that student. Older pre-registration data remains associated with the owner. Local practice recordings and private HTML book files do not transfer.

The client sends individual changed fields and per-page drawings with revision checks. Concurrent edits to notes and drawings require a choice under Progress. Highest reading score and passed semesters are retained. Last page and tempo use the most recent successful write. Bookmarks and drawings use document type, ID and PDF ETag. A replaced score with a different ETag starts with clean pages.

Tap the star to bookmark a PDF page. Choose Pages to jump to a saved page. Lesson links continue to open the requested page. The library resumes the previous page. Scores with explicit start pages offer a separate resume action.

Offline editing is supported in an already open tab. Keep the browser data intact until sync finishes. A connection is needed to load the site and access cloud PDFs. The client retries on reconnect, when returning to the tab and once a minute while visible. Active readers defer incoming page edits until closed. Refresh a previously open lesson after syncing to see all updated controls. One workspace item is limited to 8 MB.
