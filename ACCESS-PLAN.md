# Cadence 1.14 · Access

The Worker runs before static assets. Keep run_worker_first enabled. Keep the BOOKS bucket private with no public URL. The existing BOOKS_KEY must be a high-entropy secret of at least 32 characters. To regain owner access after losing the key, replace the Worker secret and redeploy. Never put it in GitHub.

At /admin choose Set up or recover owner access. Enter the existing upload key, your owner email and a new password. Setup signs out other owner sessions. Use /admin for subsequent email sign-ins. Rotating BOOKS_KEY requires repeating setup. Score and book uploads still require that key.

Students register with name, email and password. Confirm the reference and identity through a trusted channel before approval. See EMAIL.md for optional verified registration and recovery. Without sender credentials, emails are self-reported. Existing students should use their original code and email to set a password before registering another account. Student emails are unique after conversion. If a legacy email is already taken, contact the owner for manual review.

For forgotten student passwords, verify identity first, then select Reset password and deliver the one-time code privately. This immediately revokes sessions and disables the old password. The code expires after 30 minutes. Students use the old code or reset password link on the sign-in page. Never log request bodies or codes. The browser derives a password-equivalent credential with PBKDF2-SHA256 (600,000 iterations) before sending over HTTPS. R2 stores a salted verifier. Email indexes use access-email/v1/.

Two concurrent browser sessions are allowed per account. Tabs in one profile share the cookie. Student sessions expire seven days after login, owner sessions after eight hours. Use Sign out to release a slot immediately. The admin can release sessions in Approved. If both owner slots are taken the owner can replace the oldest at login.

Accounts and session digests are stored in the existing private R2 bucket under access/v1/. Request limits use limits/v1/. Neither appears in the PDF catalog. No D1 migration is required. The SQL foundation from 1.10 is unused. Do not roll back to a public Worker without protecting the site first. Previous downloads and cached copies cannot be recalled. Shared books and scores are readable by approved members. Private scores still require owner access and the upload key.

Practice records, annotations and recordings remain in browser storage. Account-specific names prevent accidental mixing, but are not encryption. Use separate device profiles for shared computers. The owner retains the original local storage names.
