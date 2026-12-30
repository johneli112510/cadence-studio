# Cadence 1.13 · Access

The Worker runs before static assets. Keep run_worker_first enabled. Keep the BOOKS bucket private with no public URL. The existing BOOKS_KEY must be a high-entropy secret of at least 32 characters. To regain owner access after losing the key, replace the Worker secret and redeploy. Never put it in GitHub.

Open /admin with the upload key. After checking the name and eight-character reference with the requester through a trusted channel, approve the request. The email is a contact label only. A lost code requires a new registration and disabling the previous account. A new account has separate device-local progress. Declined accounts can be restored. Suspending an account removes its active sessions.

The student saves a generated code once and signs in with it after approval. Two concurrent browser sessions are allowed per account. Tabs in one profile share the cookie. Student sessions expire seven days after login, owner sessions after eight hours. Use Sign out to release a slot immediately. The admin can release sessions in Approved. If both owner slots are taken the owner can replace the oldest at login.

Accounts and session digests are stored in the existing private R2 bucket under access/v1/. Request limits use limits/v1/. Neither appears in the PDF catalog. No D1 migration is required. The SQL foundation from 1.10 is unused. Do not roll back to a public Worker without protecting the site first. Previous downloads and cached copies cannot be recalled. Shared books and scores are readable by approved members. Private scores still require owner access and the upload key.

Practice records, annotations and recordings remain in browser storage. Account-specific names prevent accidental mixing, but are not encryption. Use separate device profiles for shared computers. The owner retains the original local storage names.
