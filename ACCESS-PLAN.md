# Cadence 1.10.0

Use Repertoire library and unlock with the existing owner key. Select several PDFs and check the suggested names before sending. A batch shares the instrument, level, period, style, part and visibility. Files transfer sequentially while this page is open. A failed transfer can be retried without resending successes. Refresh before retrying if the server response was lost.

Use Manage score to edit, replace, change access or permanently delete the cloud PDF. Download your local takes first. Changing visibility cannot recall copies previously downloaded or cached. The Worker uses the access metadata on each R2 score, falling back to the original prefix for legacy uploads. Keep this access check in any future deployment. Rolling back to a prefix-only reader could expose a formerly public score.

## Future registration

The SQL migration is staged only. No D1 binding is required for this release. The site remains open and private scores still use the owner key.

Before enabling login, bind a dedicated D1 database, apply the migration, connect an identity provider and add admin approval, deactivation and revocation. Require approved users and a current session on protected routes, including PDF byte ranges. Check score permissions before listing or serving a file. Preserve owner access until the new controls are verified.

Share one secure cookie across tabs of the same browser profile. Issue random session tokens and keep only their hashes in D1. Reuse the current profile slot. Atomically claim a free or expired slot for a new profile, rejecting a third active profile. Refresh last_seen and expiry on activity. Let users and administrators revoke browser sessions. Verify expiry, concurrent sign-ins and cross-account isolation before enabling access controls. Browser slots do not identify physical devices.
