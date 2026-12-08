# STERILE OS — Voice-first surgical workflow simulation

[**Explore the illustrated six-language showcase →**](README_SHOWCASE.md)

**AI proposes. Humans authorize. The system executes.**

A synthetic surgical operations workspace for the Twilio Voice AI Hackathon, Track 1 (Voice AI Agent). Nova turns spoken documentation and staff coordination requests into structured proposals. The authenticated dashboard remains the decision boundary. This is a demonstration, not a medical device or clinical system. Never enter real patient information.

## Product

- Surgical Command Center, interactive 3D Anatomical Studio and virtual Operating Room.
- Implant Ledger: capture, correct, verify and document synthetic records.
- Nova: Groq-backed intent extraction, browser audio, six-digit telephone pairing, signed Twilio Voice webhooks and opt-in ConversationRelay.
- Team Dispatch and Communications: approved staff review requests, persistent notification outbox, mock transport and opt-in Twilio SMS delivery tracking.
- Better Auth, role-based permissions, revision checks, audit history, Neon PostgreSQL and authenticated workspace synchronization.

## Architecture

React / TypeScript / Vite / Three.js frontend → Express / Socket.IO backend → deterministic transaction engine → PostgreSQL. ConversationRelay exchanges speech transcripts and validated text replies over a signed WebSocket. Nova stages proposals through the authenticated internal bridge; only authorized dashboard approval executes transactions. A separate, consent-scoped worker can send generic synthetic SMS notifications and record signed provider delivery statuses.

## Start locally

Node 22 and npm required. From the repository root:

```sh
npm ci
npm run build
npm test
npm run dev:memory
```

In another terminal: `npm run dev -w @sterile/web`. Open http://localhost:5173. API health: http://localhost:4000/health. Memory mode is a local-only simulation. For the authenticated PostgreSQL deployment, use the existing environment and database migration scripts. Do not expose local simulation publicly or commit secrets.

## Judge walkthrough (synthetic data only)

1. Sign in as a demo surgeon and open the Command Center.
2. Pair a call using the short-lived six-digit dashboard code.
3. Ask Nova to capture size 4, lot 8842-A. Review and approve the staged proposal; verify the ledger.
4. Correct to size 5, lot 8849-B and verify. The fictional catalog raises a review requirement; confirmation is blocked.
5. Request staff review via Nova and approve dispatch. If the scoped SMS demo worker is enabled, a consenting configured recipient receives a generic reminder.
6. Inspect the Communications delivery state and acknowledge the request as a demo nurse. SMS receipt itself is never authorization.

## Twilio and deployment

- [ConversationRelay configuration and live test runbook](docs/conversation-relay.md)
- [SMS setup, migration and safe delivery runbook](docs/twilio-sms.md)
- [Vercel frontend configuration](vercel.json); backend: https://sterile-os.onrender.com/health
- Keep both new Twilio feature flags disabled until account upgrade, configuration, migration and validation are complete.

## Verification boundaries

Source implementation is present. Unit tests and the full build must pass before release. Live ConversationRelay, telephone latency, SMS sender/destination eligibility, production database migration and end-to-end provider delivery require separate verification. Current telephone call context is intentionally limited; validated replies are emitted as text frames, not unvalidated incremental model JSON. SMS is a controlled single-recipient demo with a durable attempt cap, no automatic retry of uncertain submissions, and no inbound acknowledgement. This prototype is not production clinical software.
