# Twilio SMS staff dispatch (opt-in synthetic demo)

Default off. This is an optional outbound-only notification channel, not a clinical messaging system. No patient, implant, staff identity or other sensitive details enter the SMS body. Only the explicitly configured consenting recipient receives a generic synthetic reminder. No public send endpoint and no inbound SMS acknowledgement.

## Validation status — December 12, 2026 (IST)

The deployed Communications view showed a persisted mock notification linked to an acknowledged nurse review request at revision 6: status Suppressed, outcome `REQUEST_CLOSED`, attempts 0, no receipt, and zero SMS or mock deliveries. This demonstrates persistence and obsolete-job suppression, not delivery. Live SMS remains unvalidated and disabled pending eligible sender activation, consent, migration verification and scoped configuration. Do not replay the closed historical request; use a fresh synthetic dispatch only after the prerequisites below are satisfied. See the [README evidence](../PROJECT_GUIDE.md#live-integration-validation--december-12-2026-ist).

## Setup after account upgrade
1. Run the full build and test suite; focused unit test: `node --test apps/server/tests/sms-worker.test.mjs`. Validate migration on a disposable database, then apply new migration 010 with the existing migration script (`npm run db:migrate -w @sterile/server` using DATABASE_DIRECT_URL). Do not edit historical migrations.
2. Confirm Twilio messaging eligibility and destination/sender restrictions, consent and opt-out obligations. Use an owned SMS-capable sender and your own consenting demo phone. Do not use real patient or staff data.
3. On Render set ENABLE_AUTH=true, PERSISTENCE_MODE=postgres, ENABLE_LOCAL_SIMULATION=false, and existing Twilio credentials/TWILIO_PUBLIC_URL. Configure TWILIO_SMS_FROM, TWILIO_SMS_DEMO_RECIPIENT (E.164), TWILIO_SMS_RECIPIENT_CONSENT=true, TWILIO_SMS_DEMO_SESSION_ID (the exact synthetic workspace session UUID), TWILIO_SMS_START_AT (current UTC ISO timestamp; excludes older jobs), ENABLE_TWILIO_SMS=true. Never commit values or secrets. Stop any mock worker for this session. Redeploy.
4. As surgeon approve a new synthetic dispatch in the configured session. Worker polls every five seconds, claims only new, unattempted, pending mock outbox jobs for this session and converts them into SMS jobs. Maximum five attempted SMS jobs per session, durably enforced. Other sessions continue using mock. Check Communications page for queued/accepted/sent vs provider-confirmed delivered/failed. A nurse must still acknowledge through the authenticated dashboard.
5. Test provider callback, duplicate/out-of-order callbacks, closed request, invalid signature, concurrent claims, unknown outcomes and budget. Disable ENABLE_TWILIO_SMS after the demo (disabling also stops callback handling). Review Twilio logs and remaining credit.

## Safety boundaries
Provider acceptance is not delivery. Only signed terminal provider status or authenticated API response can mark delivery. A timeout or crash after claim may leave an unknown outcome; jobs are never automatically resent (avoids duplicate SMS). Nonterminal jobs expire after 24 hours; late signed terminal callbacks can resolve uncertainty while enabled. A request closed before the final check is suppressed; closing after the provider call begins cannot recall an SMS. No automatic retries or inbound reply processing. This is intentionally a small controlled hackathon demo; multiple recipients, per-user routing, production opt-out automation and long-running reconciliation are not implemented.

References: https://www.twilio.com/docs/messaging/guides/track-outbound-message-status and https://www.twilio.com/docs/usage/webhooks/webhooks-security.
