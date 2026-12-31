# Cadence Academy email

Cadence sends registration and verification codes, password recovery codes and verified student approval notices through the Cloudflare ACADEMY_MAIL binding. The sender and reply address are academy@eligioardales.app. Receiving remains on the existing Cloudflare Email Routing rule. No incoming messages are stored in Cadence.

Open /admin → Email settings → Send test email. The owner session determines the recipient. Check delivery and reply to confirm forwarding. Never send a code or password in a reply.

Cloudflare Workers Free can send only to verified destination addresses. Sending to arbitrary students requires Workers Paid and an enabled Email Sending domain. See https://developers.cloudflare.com/workers/wrangler/configuration/#email-bindings.

Keep the inbound routing rule and forwarding destination active. The binding name in wrangler.toml must match the Worker. When the binding exists it takes precedence over legacy Resend credentials. A rejected send is never automatically retried through another provider. If the binding is absent, a previously configured RESEND_API_KEY and CADENCE_FROM still support legacy sending. Without either provider manual registration and owner approval remain available.

Codes are single use and expire in 15 minutes. Verify existing accounts through Account help. Verification does not grant approval. Owner-assisted recovery remains available for unverified students.
