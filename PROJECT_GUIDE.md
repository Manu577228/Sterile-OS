<div align="center">

### LIVE TWILIO VOICE & SMS

# **+1 (747) 966-3309**

**United States (+1) · Call NOVA · Application-triggered SMS notifications**

</div>

---

<p align="center"><img src="docs/assets/readme-showcase/hero.svg" width="100%" alt="STERILE OS — voice-first surgical workflow simulation, by Manu Bharadwaj."></p>

<h1 align="center">STERILE OS</h1>
<h3 align="center"><i>Voice-first surgical intelligence. Human-authorized by design.</i></h3>
<p align="center"><b>AI proposes. Humans authorize. The system executes.</b></p>
<p align="center"><img src="apps/web/public/nova/nova.webp" width="110" alt="Nova, the STERILE OS voice assistant"></p>
<p align="center">Twilio Voice AI Hackathon · <b>Track 1: The Voice AI Agent</b><br>Designed and built by <a href="https://github.com/Manu577228"><b>Manu Bharadwaj</b></a> · Synthetic data only</p>

<p align="center">
<a href="https://youtu.be/ZMiwro9SnB0"><b>Watch the 3-min demo</b></a> ·
<a href="https://sterile-os.vercel.app/"><b>Open the live app</b></a> ·
<a href="#judge-fast-track">Judge fast-track</a> ·
<a href="#how-twilio-powers-it">How Twilio powers it</a> ·
<a href="#judging-criteria-map">Criteria map</a> ·
<a href="#test-it-yourself">Test it yourself</a>
</p>

<p align="center">
<a href="https://github.com/Manu577228/Sterile-OS/actions/workflows/verify.yml"><img alt="Build and tests" src="https://github.com/Manu577228/Sterile-OS/actions/workflows/verify.yml/badge.svg?branch=main"></a>
<img alt="Twilio Voice, ConversationRelay and SMS" src="https://img.shields.io/badge/Twilio-Voice%20%2B%20ConversationRelay%20%2B%20SMS-F97316?style=flat-square">
<img alt="Groq AI" src="https://img.shields.io/badge/AI-Groq-111111?style=flat-square">
<img alt="Neon PostgreSQL" src="https://img.shields.io/badge/Database-Neon%20PostgreSQL-111111?style=flat-square">
<img alt="TypeScript" src="https://img.shields.io/badge/Language-TypeScript-111111?style=flat-square">
<img alt="MIT License" src="https://img.shields.io/badge/License-MIT-111111?style=flat-square">
<img alt="Synthetic data only" src="https://img.shields.io/badge/Scope-Synthetic%20only-F97316?style=flat-square">
</p>

> [!IMPORTANT]
> **Verified live on December 15, 2026 (IST).** A real public-number call reached Nova through Twilio Voice and ConversationRelay. An application-triggered SMS reached a physical iPhone, with a persisted delivery receipt **8.633 seconds** after dispatch creation, on the first attempt. See [Live evidence](#live-evidence). Synthetic data only; not for clinical use.

---

## <img src="docs/assets/readme-icons/target.svg" width="24" height="24" alt="">Judge fast-track

Everything you need to evaluate this project in a few minutes.

| I want to… | Go here |
| --- | --- |
| Watch the official 3-minute demo | [YouTube](https://youtu.be/ZMiwro9SnB0) |
| Watch the extended walkthrough | [Google Drive](https://drive.google.com/file/d/1w97xpg0sxp--EZd_NI-i-B44GXzLZcRy/view?usp=drive_link) |
| Use the working app (no install) | [sterile-os.vercel.app](https://sterile-os.vercel.app/) |
| Check the backend is up | [API health](https://sterile-os.onrender.com/health) |
| Call the agent | Project phone number is in the Devpost testing instructions. Pairing steps are in [Test it yourself](#test-it-yourself). |
| Read the source and license | This repository · [MIT](LICENSE) |
| See the architecture | [Architecture](#architecture) |

### <img src="docs/assets/readme-icons/users.svg" width="18" height="18" alt="">Demo accounts

Start with the **Surgeon** account. These are publicly shared, synthetic demonstration accounts: do not enter real patient data or personal information.

| Role | Email | Password |
| --- | --- | --- |
| **Surgeon** (voice proposals and approvals) | `surgeon@sterile.example` | `-4vlumeg9xR64avJ9Yyb3b2z2JG7aF3h` |
| Nurse (staff requests and acknowledgement) | `nurse@sterile.example` | `l1cDlY8lqcgi4m5Uc3xpHUquswK8H3BW` |
| Administrator (workspace management) | `admin@sterile.example` | `759iWIE33BlZQaSHAC1ukJPh65bO9j4m` |
| Observer (read-only) | `observer@sterile.example` | `LGhI5gmtRv569yrAUVtxz399GI8miSL8` |

**Workspace:** `973fde7c-e77f-41c3-8bf8-761ed8b76f32`

---

## <img src="docs/assets/readme-icons/guide.svg" width="24" height="24" alt="">What it is

A voice agent that can change a record can also change it *wrongly*. STERILE OS is a surgical workflow **simulation** built around one rule: the AI never gets to execute anything.

| Question | Answer |
| --- | --- |
| **What does the agent do?** | **Nova** answers a phone call, understands spoken instructions such as "Capture size 4, lot 8842-A", and turns them into *proposals* for implant documentation and staff coordination. She can also read back authorized, read-only status. |
| **Who is it for?** | Operating-room teams, simulated here as four roles: surgeon, nurse, administrator and observer. Each role has its own authority. |
| **How does it use Twilio?** | Twilio Voice and **ConversationRelay** carry the live call. Twilio Programmable Messaging sends an SMS after an approved staff dispatch and reports signed delivery receipts. See [How Twilio powers it](#how-twilio-powers-it). |

### <img src="docs/assets/readme-icons/guide.svg" width="18" height="18" alt="">The idea in one line

```text
Call → pair to an authenticated user → speak → Groq structured intent → role, lifecycle and revision checks
     → proposal → HUMAN APPROVES in the dashboard → deterministic transaction → ledger → optional SMS → nurse acknowledges
```

The important moment is not when Nova understands the caller. It is when the system decides whether a request may become a proposal, and when a human, not the model, authorizes the change.

---

## <img src="docs/assets/readme-icons/play.svg" width="24" height="24" alt="">See it work

**[Watch the official 3-minute demo on YouTube](https://youtu.be/ZMiwro9SnB0)**: a real phone call, human approval, and an actual SMS delivered to an iPhone.

A complete fictional exchange:

| Who | What happens |
| --- | --- |
| Surgeon (phone) | "Capture size four, lot eight eight four two A." |
| Nova | "Your instruction is prepared. Review the proposal on your dashboard." |
| Surgeon (dashboard) | Approves the capture. |
| Surgeon (phone) | "Correct to size five, lot eight eight four nine B." Approves, then verifies. |
| Dashboard | **Review required.** A fictional mismatch blocks confirmation. |
| Surgeon (phone) | "Request staff review." Nova prepares a dispatch proposal. **No message is sent yet.** |
| Surgeon (dashboard) | Approves the dispatch. The SMS worker notifies the consenting demo recipient. |
| Nurse | Signs in separately and acknowledges. Delivery and acknowledgement are different states. |

![Illustrated trace of paired voice input becoming a validated proposal](docs/assets/architecture/voice-to-proposal.gif)

<details>
<summary>The two outcomes, side by side</summary>

- **Non-conflict:** capture size 4, verify, approve confirmation. The synthetic record reaches *documented*.
- **Discrepancy:** correct to size 5, verify, confirmation is **blocked**, approve dispatch, nurse acknowledges. Staff review does not turn the fictional mismatch into a valid device.

![Illustrated fictional discrepancy path](docs/assets/readme-showcase/discrepancy-trace.svg)

</details>

---

## <img src="docs/assets/readme-icons/voice.svg" width="24" height="24" alt="">How Twilio powers it

| Twilio product | Role in STERILE OS | Source |
| --- | --- | --- |
| **Programmable Voice** | Signed inbound webhook at `/twilio/voice`. Handles pairing by one-time code. TwiML Gather/Say is the fallback when Relay is off. | [voice-server.mjs](apps/server/src/twilio/voice-server.mjs) |
| **ConversationRelay** | Real-time speech in and out over a signed WebSocket at `/twilio/relay`. Twilio handles speech recognition and text-to-speech; the backend receives text and returns validated text frames. | [conversation-relay.mjs](apps/server/src/twilio/conversation-relay.mjs) · [relay-session.mjs](apps/server/src/twilio/relay-session.mjs) |
| **Programmable Messaging (SMS)** | Outbound staff-review notification after an approved dispatch, with signed status callbacks stored as delivery receipts. | [twilio-sms.mjs](apps/server/src/outbox/twilio-sms.mjs) · [sms-worker.mjs](apps/server/src/outbox/sms-worker.mjs) · [Migration 010](apps/server/db/migrations/010_twilio_sms.sql) |

**Division of labor:** Twilio carries the voice. The AI (Groq) classifies intent. STERILE OS decides who may do what, and a human approves every change.

The browser avatar's prerecorded audio is **not** Twilio-generated speech, and the browser avatar does not mirror a telephone call.

---

## <img src="docs/assets/readme-icons/target.svg" width="24" height="24" alt="">Judging criteria map

| Criterion | Where to see it |
| --- | --- |
| **Technological implementation** | Twilio Voice + ConversationRelay over signed WSS · schema-constrained Groq intent · interruption handling (superseded classifications are cancelled with `AbortController`; a generation counter suppresses stale replies) · durable notification outbox · revision-checked approvals · shared deterministic reducer. See [Engineering highlights](#engineering-highlights). |
| **Design** | A paired, role-aware call flow with short, safe spoken feedback. Unsafe or incomplete requests get a clear refusal or a clarification instead of a guess. Read-only status never creates a proposal. The dashboard is the approval boundary. |
| **Potential impact** | Shows how a voice agent can be useful in a high-stakes workflow *without* being trusted to act on its own: every spoken instruction is attributable, reviewable and auditable. |
| **Innovation** | Separates *understanding* from *authority*. Calls are bound to an authenticated user. Stale proposals cannot overwrite newer state. Delivery, acknowledgement and clearance are modeled as distinct states. |
| **Presentation** | The [3-minute video](https://youtu.be/ZMiwro9SnB0) shows a live call end to end. This README is organized for fast verification. |

---

## <img src="docs/assets/readme-icons/architecture.svg" width="24" height="24" alt="">Architecture

![System architecture: voice and browser paths converge at human authorization](docs/assets/architecture/system-architecture.gif)

[4K vector source](docs/assets/architecture/system-architecture.svg)

<details>
<summary>Detailed diagram (Mermaid)</summary>

```mermaid
flowchart LR
    C[Telephone caller] --> T[Twilio Voice / DTMF]
    T --> R[ConversationRelay]
    R <-->|Signed WSS| W[Relay session manager]
    B[Browser voice / command center] --> A[Authenticated API]
    W --> G[Groq structured intent]
    A --> G
    G --> V[Intent and lifecycle gateway]
    V --> P[Scoped proposal registry]
    P --> H{Human approval}
    H -->|Authorized| E[Deterministic transaction engine]
    H -->|Reject / expire| X[No record mutation]
    E --> D[(Neon PostgreSQL)]
    D --> O[Durable notification outbox]
    O --> S[Twilio SMS worker]
    S --> M[Consenting demo recipient]
    S --> K[Signed status callbacks]
    K --> D
    D --> L[Ledger and communications]
    E --> Q[Scoped Socket.IO updates]
    Q --> B
```

</details>

### <img src="docs/assets/readme-icons/shield.svg" width="18" height="18" alt="">Three design invariants

1. **The model never executes.** Structured intent is evaluated and staged as a proposal. Execution is a separate, human-authorized transaction.
2. **Identity is bound, not assumed.** A six-digit pairing code (valid 2 minutes) binds a phone call to an authenticated actor and workspace. The server rechecks session and membership on every instruction. Voice is never a credential.
3. **Delivery is not acknowledgement.** A provider accepting an SMS, the SMS being delivered, and a nurse acknowledging the request are three different recorded states.

---

## <img src="docs/assets/readme-icons/code.svg" width="24" height="24" alt="">Engineering highlights

Nine mechanisms, all present in source. The illustrations are explanatory traces, not measured production traffic.

| # | Mechanism | What it guarantees | Source |
| --- | --- | --- | --- |
| 1 | **Structured intent classification** | One utterance maps to one bounded intent (`capture`, `correct`, `verify`, `query_status`, `clarify`, `unsupported`). Capture and correction need an explicit size and lot; ambiguity becomes a clarification. No model-generated command is executed. | [Classifier](apps/server/src/twilio/telephone-intelligence.mjs) · [Intent contract](apps/server/src/ai/intents/intent-contract.ts) |
| 2 | **Approval gateway and state machine** | Lifecycle rules decide which transitions are legal (Empty → Draft → Pending confirmation / Review required → Documented). Confirmation of the fictional mismatch is blocked. | [Reducer](packages/core/src/index.ts) · [Gateway](apps/server/src/ai/safety/intent-gateway.ts) · [Lifecycle](apps/server/src/ai/safety/lifecycle-validation.ts) |
| 3 | **Revision-aware approval** | A proposal records the workspace revision it was made against. If anything changed, the stale proposal cannot silently overwrite the record. The proposal registry has a 2-minute TTL and 1,000-entry capacity. | [Registry](apps/server/src/ai/services/proposal-registry.ts) · [Executor](apps/server/src/ai/services/proposal-executor.ts) · [Transaction](packages/core/src/authorized-transaction.ts) |
| 4 | **One-time pairing and RBAC** | Codes are hashed in memory. A redeemed binding lasts 10 minutes. The Relay ticket is random, single-use and bound to the call. | [Pairing](apps/server/src/twilio/pairing-store.ts) · [Authorization](apps/server/src/twilio/call-authorization.ts) · [Bridge](apps/server/src/twilio/internal-bridge.ts) |
| 5 | **Interruption-aware scheduling** | The latest final prompt can replace an in-flight classification. Stale replies and staging are suppressed. Disconnect revokes the pairing. | [Relay session](apps/server/src/twilio/relay-session.mjs) |
| 6 | **Durable outbox, bounded delivery** | Jobs are claimed with `FOR UPDATE SKIP LOCKED`, capped at five attempts per session, scoped to one consenting recipient. An ambiguous send is marked *unknown* and never auto-retried. | [SMS worker](apps/server/src/outbox/sms-worker.mjs) |
| 7 | **Authenticated read-only status** | The status bridge resolves identity and workspace on the server and returns only lifecycle status and pending-request count. It never creates a proposal. | [Bridge client](apps/server/src/twilio/bridge-client.mjs) · [Ledger reader](apps/server/src/repositories/postgres-ledger-reader.ts) |
| 8 | **Provider authenticity** | Signed voice webhooks, signed Relay handshakes and signed SMS callbacks. A known SMS SID cannot be replaced, and an older callback cannot downgrade a newer state. | [Voice webhook](apps/server/src/twilio/voice-server.mjs) · [SMS callback](apps/server/src/outbox/twilio-sms.mjs) |
| 9 | **Recorded avatar lifecycle** | Playback is controlled by an explicit allowlist of trusted responses, with stop, replay and cancellation. | [Controller](apps/web/src/hooks/useNeuralAudio.ts) · [Avatar](apps/web/src/components/nova/NovaAvatar.tsx) |

<details>
<summary>State machine and approval sequence</summary>

```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> Draft: Approved capture
    Draft --> Draft: Approved correction
    Draft --> PendingConfirmation: Verify fictional size 4
    Draft --> ReviewRequired: Verify fictional size 5
    ReviewRequired --> Draft: Approved correction
    PendingConfirmation --> Draft: Approved correction
    PendingConfirmation --> Documented: Approved confirmation
    ReviewRequired --> ReviewRequired: Confirmation rejected
    ReviewRequired --> ReviewRequired: Staff review dispatch
    Documented --> Empty: Authorized reset
```

```mermaid
sequenceDiagram
    participant N as Nova
    participant G as Gateway
    participant P as Proposal registry
    participant H as Human
    participant DB as PostgreSQL
    N->>G: Structured intent + actor + revision
    G->>P: Store eligible proposal
    P-->>H: Review required
    alt Authorized approval and current revision
        H->>DB: Approve proposal
        DB-->>H: Committed state
    else Reject, expire or revision conflict
        H-->>P: No transaction
    end
```

The size-5 rule is a fictional demonstration rule, not a clinical compatibility check.

</details>

### <img src="docs/assets/readme-icons/voice.svg" width="18" height="18" alt="">Nova, the visible layer

Nova's browser presence uses **11 prerecorded, lip-synced speaking clips and one silent idle loop**, committed as MP4 assets in [`apps/web/public/nova/videos`](apps/web/public/nova/videos). The browser plays the clip that matches an eligible structured response, never an arbitrary video chosen by the language model. These are prerecorded assets, not live video inference. [Open the Voice Playground](https://sterile-os.vercel.app/voice-playground).

---

## <img src="docs/assets/readme-icons/shield.svg" width="24" height="24" alt="">Role-based access control

**Nova may understand everyone, but she does not obey everyone.** Authentication establishes identity. RBAC decides what that identity may do. Human approval is a separate requirement on top.

| Role | Authority |
| --- | --- |
| Surgeon | Capture and correct implant proposals; review and authorize permitted workflow actions |
| Nurse | Review and acknowledge staff requests; **no** surgeon-only implant capture |
| Administrator | Manage the synthetic workspace and create simulations |
| Observer | Read-only exploration |

![Four roles and their authority boundaries](docs/assets/readme-showcase/roles-trace.svg)

A nurse attempting implant capture by voice was rejected in manual testing on December 12. The table describes intended boundaries; it is not a claim that every permission combination has been independently tested.

---

## <img src="docs/assets/readme-icons/check.svg" width="24" height="24" alt="">Live evidence

These are developer-observed manual tests and dashboard evidence, not independently audited production metrics. Raw actor IDs, credentials, pairing codes and provider identifiers are intentionally omitted.

### <img src="docs/assets/readme-icons/check.svg" width="18" height="18" alt="">December 15, 2026: real phone call and live SMS

| Capability | Observed result |
| --- | --- |
| Public telephone number | A real inbound call completed through Twilio Voice and ConversationRelay |
| Live SMS | Delivered to a physical iPhone, first attempt, **8.633 s** from dispatch creation (08:34:14.206 UTC) to recorded delivery (08:34:22.839 UTC) |
| Delivery record | Transport `twilio_sms`, status `delivered`, one attempt, receipt recorded |
| Production migration | Migration 010 applied and checksum recorded |

The 8.633-second figure is a single observation, not a latency percentile or a guarantee.

### <img src="docs/assets/readme-icons/check.svg" width="18" height="18" alt="">December 12, 2026: browser-client tests (historical)

| Capability | Result |
| --- | --- |
| Spoken capture and correction | Size 4 / 8842-A → size 5 / 8849-B, visible in the ledger |
| Phonetic lot suffixes | Alpha / Bravo accepted in tested commands |
| Human approval and verification | Record remained *review required* |
| Read-only status | Reported review state and pending staff count |
| Duplicate capture | Rejected when an active record exists |
| RBAC | Nurse capture request rejected |
| Pairing revocation | Active call disconnected |
| Cross-role dispatch | One request acknowledged, zero pending |
| New simulation | Admin-created fresh workspace exercised |

<details>
<summary>Three independent views of the same run (PostgreSQL revision 6, synthetic case SYN-0084)</summary>

| Implant version | Size | Lot | State |
| --- | --- | --- | --- |
| V01 | 4 | 8842-A | Superseded |
| V02 | 5 | 8849-B | Superseded |
| V03 | 5 | 8849-B | Review required |

The staff request was created at 01:37 IST and acknowledged at 01:43 IST. Its linked **mock** notification had `attempts=0`, no delivery receipt and outcome `REQUEST_CLOSED`. This shows durable history and suppression of an obsolete job, **not** successful delivery. Acknowledgement did not clear the synthetic conflict or authorize documentation.

</details>

### <img src="docs/assets/readme-icons/check.svg" width="18" height="18" alt="">Automated checks

![Verified CI steps: install, build, test, success](docs/assets/readme-showcase/evidence-trace.svg)

| Check | Status |
| --- | --- |
| Lockfile install, full workspace build, default `npm test` | Passed in [CI run 48887584816](https://github.com/Manu577228/Sterile-OS/actions/runs/48887584816) at commit [`a19e618`](https://github.com/Manu577228/Sterile-OS/commit/a19e6185c28bc41c7384337007ce5eeab88c4547) |
| ConversationRelay protocol tests | [Included](apps/server/tests/conversation-relay.test.mjs) in the default server test glob |
| SMS worker protocol tests | [Included](apps/server/tests/sms-worker.test.mjs) in the default server test glob |
| Database integration, AI and pairing suites | Available; they need a separate environment ([database](apps/server/tests/database) · [AI](apps/server/tests/ai) · [Twilio](apps/server/tests/twilio)) |

---

## <img src="docs/assets/readme-icons/check.svg" width="24" height="24" alt="">Test it yourself

Use a fresh synthetic workspace and the Surgeon account.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Sign in as the surgeon at [sterile-os.vercel.app](https://sterile-os.vercel.app/) and generate a fresh pairing code | Authenticated workspace binding |
| 2 | Dial the project number from the Devpost testing instructions and enter the code | A live Nova session over ConversationRelay |
| 3 | Say "Capture size four, lot eight eight four two A", then review and approve in the dashboard | A scoped proposal, then a deterministic transaction |
| 4 | Say "Correct to size five, lot eight eight four nine B", approve, then ask Nova to verify and approve | Review required; confirmation blocked |
| 5 | Say "Request staff review" and approve the dispatch | A staff request; SMS when enabled |
| 6 | Open **Communications**, then sign in as the nurse to acknowledge | Delivery receipt, plus independent staff acknowledgement |

**Also try:** "What is the status?" (read-only, creates no proposal) · a second capture while one is active (rejected) · asking as the nurse to capture an implant (rejected) · hanging up (pairing revoked).

The extended demo shows a real public-number call and an application-triggered SMS. Messaging is consent-scoped and may be disabled outside demonstrations.

<details>
<summary>Example SMS</summary>

> STERILE OS simulation: A staff review is requested. Sign in to your Sterile OS dashboard to review and acknowledge. No patient data.

</details>

---

## <img src="docs/assets/readme-icons/code.svg" width="24" height="24" alt="">Run it yourself

### <img src="docs/assets/readme-icons/code.svg" width="18" height="18" alt="">1. Local exercise

Requires Git, Node.js 22 and npm.

```sh
git clone https://github.com/Manu577228/Sterile-OS.git
cd Sterile-OS
npm ci
npm run build
npm test
```

Start the local-only synthetic API, then, in a second terminal from the repository root, the web app:

```sh
npm run dev:memory
npm run dev -w @sterile/web
```

Open [localhost:5173](http://localhost:5173) and check [localhost:4000/health](http://localhost:4000/health). Memory mode is local-only and does not provide every authenticated or persistent feature. Do not expose it publicly.

### <img src="docs/assets/readme-icons/code.svg" width="18" height="18" alt="">2. Persistent, authenticated workspace

Configure the database and auth settings in a private environment. Validate migrations on a disposable database first.

```sh
npm run db:migrate -w @sterile/server
npm run db:schema -w @sterile/server
npm run db:verify -w @sterile/server
```

The runner checks historical checksums. Never modify an applied migration. Avoid destructive or data-writing tests against production.

### <img src="docs/assets/readme-icons/voice.svg" width="18" height="18" alt="">3. Twilio Voice and ConversationRelay

- **Browser test path:** create or open a TwiML App with Voice Request URL `https://sterile-os.onrender.com/twilio/voice` (POST). Generate a pairing code in Nova, enter it during the call, and approve in the dashboard.
- **Public-number path:** follow the [ConversationRelay runbook](docs/conversation-relay.md). Configure a voice-capable number with the inbound POST webhook above, and enable the feature flag only after prerequisites are met. The backend uses signed WSS at `/twilio/relay`. Gather/Say remains the fallback when Relay is disabled.

### <img src="docs/assets/readme-icons/voice.svg" width="18" height="18" alt="">4. Twilio SMS

Follow the [SMS runbook](docs/twilio-sms.md). Validate migration 010, sender and destination eligibility, recipient consent and the exact synthetic session scope. Use a fresh UTC start time so historical jobs are not sent. The feature is off by default and capped at five attempted messages per configured session.

### <img src="docs/assets/readme-icons/code.svg" width="18" height="18" alt="">5. Configuration reference

Store values in your hosting secret store. See [`.env.example`](.env.example) and the [auth implementation](apps/server/src/auth/auth.ts).

| Variable | Purpose |
| --- | --- |
| `PORT`, `WEB_ORIGIN` | API port and allowed frontend origin |
| `DATABASE_URL`, `DATABASE_DIRECT_URL` | TLS-verified runtime and migration connections |
| `PERSISTENCE_MODE=postgres`, `ENABLE_AUTH=true` | Authenticated persistent workspace |
| `ENABLE_LOCAL_SIMULATION=false` | Disable public unauthenticated simulation |
| `GROQ_API_KEY` | Private LLM credential |
| `ENABLE_TWILIO` | Hosted signed voice webhooks |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Provider credentials |
| `TWILIO_PUBLIC_URL`, `TWILIO_INTERNAL_SECRET` | Canonical HTTPS origin; 64-hex-character internal bridge secret |
| `ENABLE_CONVERSATION_RELAY` | Opt-in real-time Relay path |
| `ENABLE_TWILIO_SMS` | Opt-in outbound SMS demo |
| `TWILIO_SMS_FROM`, `TWILIO_SMS_DEMO_RECIPIENT` | Eligible sender and consenting recipient (E.164) |
| `TWILIO_SMS_RECIPIENT_CONSENT` | Explicit recipient consent |
| `TWILIO_SMS_DEMO_SESSION_ID`, `TWILIO_SMS_START_AT` | Exact demo session UUID and UTC cutoff |

<details>
<summary>Troubleshooting</summary>

| Symptom | First check |
| --- | --- |
| Render build fails | GitHub Actions build and current `main` SHA; reproduce with Node 22 and `npm ci` |
| Phone call cannot pair | Signed webhook, account SID, correct role, unexpired code, bridge secret |
| Relay does not connect | Account eligibility, configured HTTPS origin, WSS path, flag and signature |
| No proposal appears | Same authenticated actor and workspace, complete instruction, no pending proposal, valid revision |
| SMS stays queued | Migration 010, scope, consent, cutoff, eligible sender, provider and five-attempt budget |
| SMS sent but not delivered | Provider status and callback signature; never infer delivery from acceptance |
| Nurse cannot acknowledge | Correct role, pending request and current workspace revision |

</details>

---

## <img src="docs/assets/readme-icons/layers.svg" width="24" height="24" alt="">Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, React Router 7, Tailwind CSS 4, Motion, Radix Slot, Lucide |
| 3D | Three.js, React Three Fiber, Drei (illustrative anatomy, not patient imaging) |
| Backend | Node.js 22, Express 5, TypeScript 5.9 |
| Shared domain | `@sterile/core`: deterministic reducer, command parser, role checks, ledger contract |
| AI | Groq, `openai/gpt-oss-20b` telephone classifier with schema-constrained output |
| Telephony | Twilio Voice, TwiML Gather/Say, ConversationRelay, `ws` |
| Messaging | Twilio Programmable Messaging, signed webhooks |
| Identity | Better Auth, PostgreSQL session and membership checks |
| Persistence | Neon PostgreSQL, `pg`, SQL migrations |
| Realtime | Socket.IO, workspace-scoped subscriptions |
| Hosting | Vercel (UI), Render (API), Neon (database) |
| Engineering | npm workspaces, GitHub Actions, Node test runner |

<details>
<summary>Repository map</summary>

```text
apps/
  web/                    React product workspace and 3D interface
  server/
    src/ai/               Intent schema, gateway, proposal services
    src/twilio/           Voice, pairing, Relay, bridge
    src/outbox/           Mock and opt-in SMS notification workers
    src/repositories/     PostgreSQL and ledger persistence
    db/migrations/        Immutable SQL migration history
    tests/                HTTP, security, voice, SMS and database tests
packages/core/            Shared deterministic domain engine
docs/                     Runbooks and illustrated showcase
.github/workflows/        Automated build and test gate
```

</details>

### <img src="docs/assets/readme-icons/layers.svg" width="18" height="18" alt="">The product surface

| Workspace | What you can do | Source |
| --- | --- | --- |
| Overview | Operational snapshot, synthetic case state and events | [Overview](apps/web/src/pages/overview/Overview.tsx) |
| Surgical Command Center | Review state, invoke Nova, supervise actions | [Command Center](apps/web/src/pages/command-center/CommandCenter.tsx) |
| Voice Playground | Browser voice, intent interpretation, proposals and telephone pairing | [Voice](apps/web/src/pages/voice/VoicePlaygroundPage.tsx) |
| Implant Ledger | Versioned records, lifecycle and review state | [Implants](apps/web/src/pages/implants/ImplantLedgerPage.tsx) |
| Team Dispatch | Staff review requests and acknowledgements | [Dispatch](apps/web/src/pages/dispatch/TeamDispatchPage.tsx) |
| Communications | Notification history, receipts and SMS provider state | [Communications](apps/web/src/pages/communications/CommunicationsPage.tsx) |
| Anatomical Studio | Interactive illustrative 3D anatomy | [Anatomy](apps/web/src/pages/anatomy/AnatomyPage.tsx) |
| Operating Room | Virtual surgical context and coordinated workflow | [Operating Room](apps/web/src/pages/operating-room/OperatingRoomPage.tsx) |

---

## <img src="docs/assets/readme-icons/shield.svg" width="24" height="24" alt="">Scope, safety and honesty

- **Synthetic data only.** No real clinical use, PHI, diagnosis or device-suitability claims.
- **Nova cannot authorize or execute a transaction.** Human approval, roles and revision checks are independent of model output.
- **Single-instance, in-memory state.** Pairing, proposal storage and Relay call context are in memory; a restart can invalidate temporary sessions.
- **Bounded call context, not long-term memory.** Responses are validated deterministic text frames, not streamed raw model output.
- **SMS is outbound-only.** One consenting demo recipient, five attempts per configured session, no automatic retry of an uncertain send, no automatic SMS acknowledgement and no arbitrary-number dispatch.
- **Not measured:** precise barge-in timing, frame-level lip-sync, avatar startup latency, cross-browser behavior and load capacity.
- **Not claimed:** medical certification, HIPAA or GDPR compliance, or a production SLA.
- Live provider configuration, credentials and call and SMS availability must be checked before any live exercise.

---

## <img src="docs/assets/readme-icons/globe.svg" width="24" height="24" alt="">More languages

The product guide is also available in Kannada, Hindi, Telugu, Tamil and Malayalam: **[docs/languages.md](docs/languages.md)**. This is documentation only; it is not a claim of multilingual speech recognition, speech synthesis or a localized app UI.

---

<p align="center"><b>STERILE OS</b><br><i>Make the instruction audible. Make the decision accountable. Make the record traceable.</i></p>
<p align="center">Created and built by <a href="https://github.com/Manu577228">Manu Bharadwaj</a> · Built for the Twilio Voice AI Hackathon<br><b>Synthetic by design. Human-authorized by architecture.</b></p>
