# Cadence 1.17 · Transactional email

The app uses Resend. No recipient list is uploaded. Only the destination, subject and plain-text message are submitted for each send. Never log request bodies or email codes.

1. Verify a sending domain at https://resend.com/domains and create a sending-only API key restricted to that domain at https://resend.com/api-keys.
2. In Cloudflare Workers & Pages → cadence-studio → Settings → Variables and Secrets add both values as **secrets** for production. Use RESEND_API_KEY for the sending key and CADENCE_FROM for a sender on that verified domain, such as Cadence <studio@your-domain.example>. Save and deploy. Keep secrets out of GitHub and chat.
3. Check /admin → Email settings. Configured means both values exist. Check delivery to your own test mailbox before inviting students. Provider acceptance is not a delivery receipt.
4. New students request a 15-minute single-use code, enter it in the registration form and await approval. Existing students can use Account help → Verify existing email with their current password. Legacy code-only users must set a password first. Email verification does not replace owner approval.
5. Approval or restoration sends a notice to a verified address. Retry via the approved student’s Email notification section if the provider rejects it. Approval remains saved.
6. Forgot password sends a 15-minute code for an eligible verified student. Requesting one leaves the current password active. Completing recovery revokes all sessions. For unverified accounts use the existing owner-assisted reset. Owner recovery still requires the upload key.

Messages expire after 15 minutes. Resending is limited to once per minute per purpose and email. When the sender settings are absent, manual registration, approval and owner reset remain available. Removing the credentials disables automated delivery and returns registration to manual mode.
