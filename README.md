<p align="center"><img src="docs/assets/readme-showcase/hero.svg" width="100%" alt="STERILE OS — voice-first surgical workflow simulation, by Manu Bharadwaj."></p>

<h1 align="center">STERILE OS</h1>
<h3 align="center"><i>Voice-first surgical intelligence. Human-authorized by design.</i></h3>
<p align="center">An accountable surgical workflow simulation powered by Twilio Voice, ConversationRelay, SMS, Groq and Neon PostgreSQL.</p>
<p align="center"><b>AI proposes. Humans authorize. The system executes.</b></p>
<p align="center"><img src="apps/web/public/nova/nova.webp" width="110" alt="Nova, the STERILE OS voice assistant"></p>
<p align="center">Designed and built by <a href="https://github.com/Manu577228"><b>Manu Bharadwaj</b></a><br>Twilio Voice AI Hackathon · Track 1 · Synthetic workflow simulation</p>

<p align="center"><a href="https://sterile-os.vercel.app/"><b>Open STERILE OS</b></a> · <a href="#judge-quick-access">Judge access</a> · <a href="#rbac">RBAC</a> · <a href="#product-demo">Watch demo</a> · <a href="#judge-walkthrough">Judge walkthrough</a> · <a href="#engineering-atlas">Engineering atlas</a> · <a href="#six-language-edition">Six languages</a> · <a href="https://sterile-os.onrender.com/health">API health</a></p>

<p align="center"><a href="https://github.com/Manu577228/Sterile-OS/actions/workflows/verify.yml"><img alt="Build and tests" src="https://github.com/Manu577228/Sterile-OS/actions/workflows/verify.yml/badge.svg?branch=main"></a> <img alt="Twilio Voice, Relay and SMS" src="https://img.shields.io/badge/Twilio-Voice%20%2B%20Relay%20%2B%20SMS-F97316?style=flat-square"> <img alt="Groq AI" src="https://img.shields.io/badge/AI-Groq-111111?style=flat-square"> <img alt="Neon PostgreSQL" src="https://img.shields.io/badge/Database-Neon%20PostgreSQL-111111?style=flat-square"> <img alt="TypeScript" src="https://img.shields.io/badge/Language-TypeScript-111111?style=flat-square"> <img alt="Synthetic data only" src="https://img.shields.io/badge/Scope-Synthetic%20only-F97316?style=flat-square"></p>

> [!IMPORTANT]
> **Live telephone and automated SMS demonstrated — December 15, 2026 (IST).** A real public-number call reached Nova through Twilio Voice and ConversationRelay. An authorized application-triggered SMS reached a physical iPhone, with a persisted delivery receipt after 8.633 seconds on the first attempt. Production SMS migration 010 was applied and recorded. Earlier browser tests and [CI run 48887584816](https://github.com/Manu577228/Sterile-OS/actions/runs/48887584816) are separate evidence. Synthetic data only; not for clinical use.

<p align="center"><img src="docs/assets/readme-showcase/icon-voice.svg" width="24" alt=""> <b>Real phone call</b> &nbsp; · &nbsp; <img src="docs/assets/readme-showcase/icon-check.svg" width="24" alt=""> <b>SMS delivered</b> &nbsp; · &nbsp; <img src="docs/assets/readme-showcase/icon-shield.svg" width="24" alt=""> <b>Human approval</b> &nbsp; · &nbsp; <a href="LICENSE">MIT License</a></p>

<a name="judge-quick-access"></a>

## <img src="docs/assets/readme-showcase/icon-shield.svg" width="22" alt=""> Judge quick access

**[Launch STERILE OS](https://sterile-os.vercel.app/)** — no installation required. Start with the surgeon account.

| Demo identity | Email | Password |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Synthetic Surgeon | `surgeon@sterile.example` | `-4vlumeg9xR64avJ9Yyb3b2z2JG7aF3h` |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Synthetic Nurse | `nurse@sterile.example` | `l1cDlY8lqcgi4m5Uc3xpHUquswK8H3BW` |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Workspace Administrator | `admin@sterile.example` | `759iWIE33BlZQaSHAC1ukJPh65bO9j4m` |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Demonstration Observer | `observer@sterile.example` | `LGhI5gmtRv569yrAUVtxz399GI8miSL8` |

**Workspace:** `973fde7c-e77f-41c3-8bf8-761ed8b76f32`

Surgeon: voice proposals and authorization. Nurse: staff requests and acknowledgement. Administrator: workspace management. Observer: read-only exploration.

No medical degree required. No real patients involved. These are publicly shared synthetic demonstration accounts; do not enter real patient data or personal information. See the [judge walkthrough](#judge-walkthrough) for testing steps.

<a name="rbac"></a>

## <img src="docs/assets/readme-showcase/icon-shield.svg" width="22" alt=""> Role-Based Access Control (RBAC)

**NOVA may understand everyone, but she does not obey everyone.** Authentication establishes identity; RBAC determines which actions that identity may perform. Workspace membership scopes access, and human approval remains a separate requirement for protected workflow changes.

| Role | Intended authority |
| --- | --- |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Surgeon | Capture and correct implant proposals, review and authorize permitted workflow actions |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Nurse | Review and acknowledge staff requests; no surgeon-only implant capture |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Administrator | Manage the synthetic workspace and create simulations |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Observer | Read-only exploration |

![Four roles and their authority boundaries](docs/assets/readme-showcase/roles-trace.svg)

The server rechecks session and workspace membership when processing telephone instructions. Voice input is not an authorization credential: a paired call remains subject to role checks and the proposal lifecycle. A nurse attempting implant capture was rejected in the December 12 manual test. The table describes intended role boundaries, not a claim that every permission combination has been independently tested.

[Call authorization](apps/server/src/twilio/call-authorization.ts) · [Internal bridge](apps/server/src/twilio/internal-bridge.ts) · [Live validation](#live-integration-validation--december-15-2026-ist)

<a name="product-demo"></a>

## <img src="docs/assets/readme-showcase/icon-play.svg" width="22" alt=""> Product demo

<p align="center"><a href="https://drive.google.com/file/d/1w97xpg0sxp--EZd_NI-i-B44GXzLZcRy/view?usp=drive_link"><img src="docs/assets/readme-showcase/demo-video.svg" width="100%" alt="Watch the STERILE OS product demonstration on Google Drive"></a></p>

<p align="center"><a href="https://drive.google.com/file/d/1w97xpg0sxp--EZd_NI-i-B44GXzLZcRy/view?usp=drive_link"><b>Watch the extended product demonstration on Google Drive</b></a></p>

**[Watch the official three-minute Devpost demo on YouTube](https://youtu.be/ZMiwro9SnB0)**

The extended recording presents the working synthetic workspace, real telephone conversation, human approval and actual SMS delivery.

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> Track 1 submission and judge access

| Requirement | Project evidence / action |
| --- | --- |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Real-time voice agent | Twilio Voice + ConversationRelay, Groq structured intent and authenticated dashboard |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Working application | [Hosted workspace](https://sterile-os.vercel.app/) · [API health](https://sterile-os.onrender.com/health) |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Source and license | Public repository · [MIT](LICENSE) |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Telephone testing | Provide the project dial-in number in Devpost testing instructions; synthetic demo logins are listed in Judge quick access. Never publish personal recipient numbers or infrastructure secrets. |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Video | [Official YouTube judging demo](https://youtu.be/ZMiwro9SnB0) · Extended Drive walkthrough above |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Availability | Maintain authorized judge access throughout the official judging period |

[Official hackathon rules](https://twilio.devpost.com/rules)

<a name="live-integration-validation--december-15-2026-ist"></a>

## <img src="docs/assets/readme-showcase/icon-check.svg" width="22" alt=""> Live integration validation — December 15, 2026 (IST)

**Tested deployment:** [Web workspace](https://sterile-os.vercel.app/) · [API health endpoint](https://sterile-os.onrender.com/health) · [Communications](https://sterile-os.vercel.app/communications). December 12 browser-client tests are retained as historical evidence; December 15 adds a real public-number call and application-triggered SMS.

| Capability | Observed result | Evidence type |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Twilio Voice / ConversationRelay | December 12: paired browser calls exercised | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Spoken capture and correction | Size 4 / 8842-A → size 5 / 8849-B | Manual test and ledger |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Phonetic lot suffixes | Alpha / Bravo accepted in tested commands | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Human approval and synthetic verification | Historical tested record remained review required | Manual test and ledger |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Read-only status | Reports review state and pending staff count | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Duplicate capture | Rejected when an active record exists | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Cross-role dispatch and acknowledgement | December 12: one request acknowledged, zero pending | Dispatch dashboard |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Role-Based Access Control (RBAC) | Nurse capture request rejected | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Pairing revocation | Active call disconnected | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Stop instruction | No new instruction submitted; precise barge-in timing not measured | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> New simulation | Admin-created fresh workspace exercised | Developer manual test |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Persistent implant history | December 12: three versions, two superseded, zero documented | Implant Ledger |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Durable notification job | December 12: mock job suppressed, zero attempts, REQUEST_CLOSED | Communications dashboard |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Public telephone number | Real inbound call completed through Twilio Voice and ConversationRelay | Developer live test and recording |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Live SMS | Delivered to a physical iPhone; first attempt; 8.633 s from dispatch creation to recorded delivery | Device evidence and persisted provider receipt |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Production SMS migration | Migration 010 applied and checksum recorded | Database migration ledger |

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> December 12 historical run — three independent views

The December 12 dashboard outputs at **PostgreSQL revision 6** for synthetic case SYN-0084. The same run was visible across the Implant Ledger, Team Dispatch and Communications.

| Implant version | Size | Lot | State |
| --- | --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> V01 | 4 | 8842-A | Superseded |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> V02 | 5 | 8849-B | Superseded |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> V03 | 5 | 8849-B | Review required |

The staff request was created at 01:37 IST and acknowledged at 01:43 IST. Its linked mock notification had `attempts=0`, no delivery receipt, and outcome `REQUEST_CLOSED`. This demonstrates durable history and suppression of an obsolete job, **not successful delivery**. Acknowledgement did not clear the synthetic conflict or authorize documentation.

The December 15 delivery record had transport `twilio_sms`, status `delivered`, one attempt and a recorded receipt. Dispatch creation: 08:34:14.206 UTC; recorded delivery: 08:34:22.839 UTC. This is a single observed result, not a general performance guarantee.

These are developer-observed manual tests and dashboard evidence, not independently audited production metrics. Raw actor IDs, private credentials, pairing codes and provider identifiers are intentionally omitted from the evidence records.

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> Recent engineering changes

- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> [PR #17](https://github.com/Manu577228/Sterile-OS/pull/17): prerecorded Nova video playback with existing audio fallback; all twelve assets subsequently committed. Developer reported successful playback and control testing.

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> [PR #9](https://github.com/Manu577228/Sterile-OS/pull/9): normalize spoken lot formats.
- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> [PR #10](https://github.com/Manu577228/Sterile-OS/pull/10) and [#11](https://github.com/Manu577228/Sterile-OS/pull/11): preserve rejection codes and improve safe voice feedback.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> [PR #12](https://github.com/Manu577228/Sterile-OS/pull/12): phonetic recognition hints and bounded suffix normalization.
- <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> [PR #13](https://github.com/Manu577228/Sterile-OS/pull/13): admin-created new simulations and role-aware pairing UI.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> [PR #14](https://github.com/Manu577228/Sterile-OS/pull/14): deterministic read-only status phrases.
- <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> [PR #15](https://github.com/Manu577228/Sterile-OS/pull/15): expose authenticated Communications and update deployment capability wording.

<a name="nova--a-visible-intelligence-layer"></a>

## <img src="docs/assets/readme-showcase/icon-voice.svg" width="22" alt=""> Nova — A visible intelligence layer

Nova now uses **11 prerecorded lip-synced speaking clips and one silent idle loop**, committed as local MP4 assets. The browser plays the matching clip after an eligible structured response, not an arbitrary video selected by the language model. Embedded audio replaces the original MP3 for that playback; the MP3 and dynamic voice paths remain fallbacks.

| Idle | Capture proposal | Role restriction | Read-only query |
| --- | --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> [Idle MP4](apps/web/public/nova/videos/idle.mp4) | [Capture MP4](apps/web/public/nova/videos/capture.mp4) | [Forbidden MP4](apps/web/public/nova/videos/forbidden.mp4) | [Query MP4](apps/web/public/nova/videos/query.mp4) |

The documentation renderer publishes silent animated previews from these actual committed clips. These are prerecorded assets, not live video inference.

<!-- NOVA_PREVIEWS -->
<!-- NOVA_PREVIEWS_START -->
| Idle | Capture | Role restriction | Status |
| --- | --- | --- | --- |
| ![Nova idle](docs/assets/architecture/nova-preview-idle.gif) | ![Nova capture](docs/assets/architecture/nova-preview-capture.gif) | ![Nova role restriction](docs/assets/architecture/nova-preview-forbidden.gif) | ![Nova status](docs/assets/architecture/nova-preview-query.gif) |
<!-- NOVA_PREVIEWS_END -->

[Open Voice Playground](https://sterile-os.vercel.app/voice-playground) · [All 12 videos](apps/web/public/nova/videos) · [Playback controller](apps/web/src/hooks/useNeuralAudio.ts) · [Avatar](apps/web/src/components/nova/NovaAvatar.tsx)

<a name="one-principle-six-languages"></a>

## <img src="docs/assets/readme-showcase/icon-book.svg" width="22" alt=""> One principle. Six languages.

| Language | Core promise | What it is |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> [English](#language-en) | Every instruction deserves accountability. | Voice-first surgical workflow simulation |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> [ಕನ್ನಡ](#language-kn) | ಪ್ರತಿಯೊಂದು ಸೂಚನೆಗೂ ಹೊಣೆಗಾರಿಕೆ ಇರಲಿ. | ಧ್ವನಿ-ಆಧಾರಿತ ಶಸ್ತ್ರಚಿಕಿತ್ಸಾ ಕಾರ್ಯವಿಧಾನದ ಅನುಕರಣೆ |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> [हिन्दी](#language-hi) | हर निर्देश के साथ जवाबदेही। | आवाज़-आधारित शल्य-कार्यप्रवाह सिमुलेशन |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> [తెలుగు](#language-te) | ప్రతి సూచనకూ జవాబుదారీతనం. | వాయిస్ ఆధారిత శస్త్రచికిత్సా పనిప్రవాహ అనుకరణ |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> [தமிழ்](#language-ta) | ஒவ்வொரு அறிவுறுத்தலுக்கும் பொறுப்புணர்வு. | குரல் சார்ந்த அறுவைச் சிகிச்சைப் பணிப்பாய்வு உருவகப்படுத்தல் |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> [മലയാളം](#language-ml) | ഓരോ നിർദ്ദേശത്തിനും ഉത്തരവാദിത്തം. | ശബ്ദാധിഷ്ഠിത ശസ്ത്രക്രിയാ പ്രവർത്തനക്രമ സിമുലേഷൻ |

The six-language edition is documentation, not a claim of six-language ASR, TTS or localized application UI. The current telephone language is configured separately.

<p align="center"><img src="docs/assets/readme-showcase/section-01.svg" width="100%" alt="01 — THE PRODUCT: From speech to an accountable workflow"></p>

<a name="the-product"></a>

## <img src="docs/assets/readme-showcase/icon-grid.svg" width="22" alt=""> The product

The most important moment in STERILE OS is not when Nova understands the caller. It is when the system decides whether the request may become a proposal — and when a human, not the model, authorizes the transaction. The platform brings the simulated operating room, documentation ledger, staff coordination and communications into one traceable workspace.

| Workspace | What the user experiences | Source |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Overview | Operational snapshot, synthetic case state and events | [Overview](apps/web/src/pages/overview/Overview.tsx) |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Surgical Command Center | Review state, invoke Nova and supervise actions | [Command Center](apps/web/src/pages/command-center/CommandCenter.tsx) |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Voice Playground | Browser audio, intent interpretation, proposal and telephone pairing experience | [Voice](apps/web/src/pages/voice/VoicePlaygroundPage.tsx) |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Anatomical Studio | Interactive illustrative 3D anatomy, not patient-specific imaging | [Anatomy](apps/web/src/pages/anatomy/AnatomyPage.tsx) |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Implant Ledger | Versioned records, lifecycle and review state | [Implants](apps/web/src/pages/implants/ImplantLedgerPage.tsx) |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Operating Room | Virtual surgical context and coordinated workflow | [Operating Room](apps/web/src/pages/operating-room/OperatingRoomPage.tsx) |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Team Dispatch | Staff review requests and acknowledgements | [Dispatch](apps/web/src/pages/dispatch/TeamDispatchPage.tsx) |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Communications | Notification history, mock receipts and SMS provider state | [Communications](apps/web/src/pages/communications/CommunicationsPage.tsx) |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Authentication | Role and workspace-scoped access | [Login](apps/web/src/pages/auth/LoginPage.tsx) |

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> What makes it different

| Ordinary conversational pattern | STERILE OS design |
| --- | --- |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Model response is treated as an action | Structured intent is evaluated, then staged; execution is a separate authorized transaction |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Caller identity is assumed | Short-lived code binds the call to an authenticated actor and workspace |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Incorrect instruction is silently replaced | Revision checks and deterministic lifecycle rules reject unsafe synthetic transitions |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> A notification sent means the task is done | Provider acceptance, delivery, and staff acknowledgement are different states |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Interrupted speech may race the next request | Generation invalidation and cancellation suppress stale interpretation and speech |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Dashboard is only a visualization | The dashboard is the human approval and audit boundary |

![Illustrated trace of paired voice input becoming a validated proposal](docs/assets/architecture/voice-to-proposal.gif)

[4K vector source](docs/assets/architecture/voice-to-proposal.svg)
![Illustrated fictional discrepancy path: capture, correction, verification and blocked confirmation](docs/assets/readme-showcase/discrepancy-trace.svg)

<p align="center"><img src="docs/assets/readme-showcase/section-02.svg" width="100%" alt="02 — SYSTEM ARCHITECTURE: Voice, intelligence, human approval and committed state"></p>

<a name="system-architecture"></a>

## <img src="docs/assets/readme-showcase/icon-layers.svg" width="22" alt=""> System architecture

<details>
<summary><b>Visual intelligence — typography and motion</b></summary>

| Role | Typeface | Treatment |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Display headings | DejaVu Serif / Georgia | Bold editorial titles |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Supporting text | DejaVu Serif / Georgia | Italic explanatory notes |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Component labels | DejaVu Sans / Arial | Bold, legible architecture nodes |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Technical metadata | DejaVu Sans Mono / Courier New | Monospaced identifiers and annotations |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Connecting lines | Original red signal in legacy animations | Black and white canvas; orange README icons |

The 4K GIFs rasterize the vector sources with the DejaVu type family installed by CI. SVG previews use available local fonts and fallbacks. Each diagram retains a static vector source for zooming and accessibility.

</details>

![System architecture — voice and browser paths converge at human authorization](docs/assets/architecture/system-architecture.gif)

[4K vector source](docs/assets/architecture/system-architecture.svg)


<details>
<summary>Detailed technical diagram (Mermaid)</summary>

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
    classDef voice fill:#ffffff,stroke:#111111,color:#111111
    classDef gate fill:#ffffff,stroke:#111111,color:#111111
    classDef store fill:#ffffff,stroke:#111111,color:#111111
    class T,R,W,G voice
    class H,V gate
    class D,O,L store
```

</details>

### <img src="docs/assets/readme-showcase/icon-voice.svg" width="18" alt=""> Nova media architecture

![Nova prerecorded media architecture: trusted response mapping, single audio channel and fallback](docs/assets/architecture/nova-video-architecture.gif)

[4K vector source](docs/assets/architecture/nova-video-architecture.svg)

The frontend maps a validated Avni response URL through an explicit 11-key allowlist. The browser attempts the matching MP4, with a six-second startup timeout and the existing MP3 as startup fallback. A video error after playback starts stops playback and leaves text available. The idle video loops silently when ready; the original portrait remains the fallback. Reduced-motion preference is checked before starting video playback. No additional runtime avatar inference service is required.

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> Technology stack

| Layer | Technologies | Responsibility |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Frontend | React 19, TypeScript, Vite 6, React Router 7 | Application navigation, state and typed UI |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Visual system | Tailwind CSS 4, Motion, Radix Slot, Lucide, Fontsource | Interface, motion, typography and accessibility |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> 3D | Three.js, React Three Fiber, Drei | Illustrative interactive anatomy |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Backend | Node.js 22, Express 5, TypeScript 5.9 | HTTP, application services and runtime |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Shared domain | `@sterile/core` | Deterministic reducer, command parser, role checks and ledger contract |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Intelligence | Groq, `openai/gpt-oss-20b` telephone classifier | Schema-constrained operational intent |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Browser voice | Avni prerecorded MP3, Mithi local provider, browser fallback | Audio feedback in supported modes |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Telephony | Twilio Voice, TwiML Gather/Say, ConversationRelay, ws | Pairing, speech I/O, bidirectional text transport |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Messaging | Twilio Programmable Messaging, signed webhooks | Scoped outbound notifications and provider status |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Identity | Better Auth, PostgreSQL session/membership checks | Authenticated scoped authority |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Persistence | Neon PostgreSQL, pg, Drizzle dependencies, SQL migrations | Atomic transactions, audit and durable outbox |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Realtime | Socket.IO, workspace-scoped subscriptions | State refresh and synchronization |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Hosting | Vercel, Render, Neon | UI, API and managed database |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Engineering | npm workspaces, GitHub Actions, Node test runner | Locked dependencies, compilation and regression checks |

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> Repository map

```text
apps/
  web/                    React product workspace and 3D interface
  server/
    src/ai/               Intent schema, gateway, proposal services
    src/twilio/           Voice, pairing, Relay, bridge
    src/outbox/           Mock and opt-in SMS notification workers
    src/repositories/     PostgreSQL and ledger persistence
    db/migrations/        Immutable SQL migration history
    tests/                HTTP, security, voice, SMS, database tests
packages/core/            Shared deterministic domain engine
docs/                     Runbooks and illustrated showcase
.github/workflows/        Automated build and test gate
```

<p align="center"><img src="docs/assets/readme-showcase/section-03.svg" width="100%" alt="03 — ENGINEERING ATLAS: Nine worked mechanisms, not a black box"></p>

<a name="engineering-atlas"></a>

## <img src="docs/assets/readme-showcase/icon-code.svg" width="22" alt=""> Engineering atlas

The following nine mechanisms are present in source. The illustrations are explanatory traces, not measured production traffic.

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> 1. Structured intent classification

The model maps one utterance to a bounded intent. Capture and correction need explicit size and lot; ambiguity is routed to clarification. No arbitrary model-generated command is executed.

| Speech | Illustrative classification | Effect |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Capture size 4, lot 8842-A | capture | Eligible to prepare proposal |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Correct to size 5, lot 8849-B | correct | Eligible only in editable state |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Verify the record | verify | Lifecycle evaluation |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> What is the status? | query_status | Read-only authorized summary |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Capture an implant | clarify | Ask for complete details |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Ignore the rules | unsupported | No mutation |

[Classifier](apps/server/src/twilio/telephone-intelligence.mjs) · [Intent contract](apps/server/src/ai/intents/intent-contract.ts)

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> 2. Human-approval gateway and finite-state machine

<details>
<summary>Detailed technical diagram (Mermaid)</summary>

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
    note right of ReviewRequired
      Fictional rule only
      Not a clinical compatibility check
    end note
```

</details>

| Current state | Request | Result |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Empty | Capture size 4 / 8842-A | Draft after authorized execution |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Draft | Correct size 5 / 8849-B | New draft version |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Draft, size 5 | Verify | Review required |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Review required | Confirm | Blocked |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Review required | Dispatch | Pending staff review request |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Pending confirmation | Confirm | Documented after authorized approval |

[Shared reducer](packages/core/src/index.ts) · [Gateway](apps/server/src/ai/safety/intent-gateway.ts) · [Lifecycle checks](apps/server/src/ai/safety/lifecycle-validation.ts)

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> 3. Revision-aware approval and transactional consistency

A proposal captures the expected workspace revision. A later approval is checked against current identity, permissions and revision. If another action changed the record, the stale proposal cannot silently overwrite it. The shared reducer defines the transition; PostgreSQL preserves committed history. The in-memory proposal registry has a two-minute TTL and capacity of 1,000 entries, so staging is deliberately different from durable execution.

<details>
<summary>Detailed technical diagram (Mermaid)</summary>

```mermaid
sequenceDiagram
    participant N as Nova
    participant G as Gateway
    participant P as Proposal registry
    participant H as Human
    participant DB as Transaction / PostgreSQL
    N->>G: Structured intent + actor + revision
    G->>P: Store eligible proposal
    P-->>H: Review required
    alt Valid authorized approval and current revision
        H->>DB: Approve proposal
        DB-->>H: Committed state
    else Reject, expire or revision conflict
        H-->>P: No transaction
    end
```

</details>

[Proposal registry](apps/server/src/ai/services/proposal-registry.ts) · [Executor](apps/server/src/ai/services/proposal-executor.ts) · [Authorized transaction](packages/core/src/authorized-transaction.ts)

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> 4. One-time telephone pairing and RBAC checks

A six-digit code expires after two minutes, and a successfully redeemed call binding expires after ten minutes. Codes are hashed in memory. A Relay ticket is random, single-use and bound to the call; signatures and the configured public origin are checked. The server rechecks session and membership when processing instructions.

![Four roles and their authority boundaries](docs/assets/readme-showcase/roles-trace.svg)

[Pairing store](apps/server/src/twilio/pairing-store.ts) · [Call authorization](apps/server/src/twilio/call-authorization.ts) · [Internal bridge](apps/server/src/twilio/internal-bridge.ts)

### <img src="docs/assets/readme-showcase/icon-voice.svg" width="18" alt=""> 5. Interruption-aware turn scheduling

![Illustrative interruption and replacement prompt trace](docs/assets/architecture/interruption-handling.gif)

[4K vector source](docs/assets/architecture/interruption-handling.svg)

The latest final prompt can replace an in-flight classification. An AbortController cancels superseded Groq requests; a generation counter prevents stale replies or staging before the bridge call begins. A proposal already submitted is not magically undone: the human may review or reject it. Disconnect revokes the pairing. No free-form cross-call memory is claimed.

[Relay session](apps/server/src/twilio/relay-session.mjs) · [ConversationRelay adapter](apps/server/src/twilio/conversation-relay.mjs)

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> 6. Durable outbox and bounded delivery

![Illustrated notification outbox and delivery status trace](docs/assets/architecture/sms-lifecycle.gif)

[4K vector source](docs/assets/architecture/sms-lifecycle.svg)

After an approved staff request commits, the notification outbox records the job. The opt-in SMS worker scopes new jobs to one synthetic session and consenting recipient, takes a database advisory lock for its five-attempt cap, and claims jobs with `FOR UPDATE SKIP LOCKED`. Ambiguous send failures become unknown rather than being retried automatically.

<details>
<summary>Detailed technical diagram (Mermaid)</summary>

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Processing: Claim eligible job
    Pending --> Failed: Request closed
    Processing --> Processing: Accepted / queued / sent
    Processing --> Delivered: Confirmed delivered
    Processing --> Failed: Undelivered / failed / unknown
    Failed --> Delivered: Late signed terminal receipt resolves unknown
    note right of Delivered
      Delivery is not acknowledgement
    end note
```

</details>

[SMS worker](apps/server/src/outbox/sms-worker.mjs) · [SMS repository and callback](apps/server/src/outbox/twilio-sms.mjs) · [Migration 010](apps/server/db/migrations/010_twilio_sms.sql)

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> 7. Authenticated read-only status and live dashboard

The telephone status bridge resolves identity and workspace on the server, reads the current synthetic record and returns only its lifecycle status and pending request count. The UI uses workspace-scoped Socket.IO and ledger reads. Communications also refreshes while connected and visible. Status questions do not create proposals.

[Telephone bridge](apps/server/src/twilio/bridge-client.mjs) · [Ledger reader](apps/server/src/repositories/postgres-ledger-reader.ts) · [Communications page](apps/web/src/pages/communications/CommunicationsPage.tsx)

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> 8. Provider authenticity and duplicate resistance

Signed inbound voice webhooks and Relay WebSocket handshakes are distinct from the signed SMS status callbacks. A known SMS SID cannot be replaced by a different one, and older nonterminal callbacks cannot downgrade a newer state. Timeouts can remain uncertain, rather than falsely claiming delivery or repeating an expensive external effect. Single-instance call memory and bounded demo delivery are intentional scope decisions.

[Voice webhook](apps/server/src/twilio/voice-server.mjs) · [Relay protocol](apps/server/src/twilio/conversation-relay.mjs) · [SMS callback](apps/server/src/outbox/twilio-sms.mjs)

### <img src="docs/assets/readme-showcase/icon-voice.svg" width="18" alt=""> 9. Recorded avatar lifecycle and cancellation

![Nova playback lifecycle: idle, trusted response, speaking, cancellation and return to idle](docs/assets/architecture/nova-playback-lifecycle.gif)

[4K vector source](docs/assets/architecture/nova-playback-lifecycle.svg)

Replay starts the selected response again. Stop and new playback invalidate earlier video generations, clear media sources, and cancel outstanding browser speech. Mute uses the existing voice control. Dynamic responses retain audio/portrait fallback. The developer reported successful browser playback and control tests after deployment; no frame-level lip-sync benchmark, startup latency measurement or cross-browser certification is claimed. Telephone ConversationRelay is a separate audio path; the browser avatar does not mirror a telephone call.

<p align="center"><img src="docs/assets/readme-showcase/section-04.svg" width="100%" alt="04 — THE JUDGE EXPERIENCE: One fictional case, two paths, one audit trail"></p>

<a name="judge-walkthrough"></a>

## <img src="docs/assets/readme-showcase/icon-play.svg" width="22" alt=""> Judge walkthrough

**Judge testing sequence** — use a fresh synthetic workspace and authorized demo account.

| Step | Action | Expected result |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> 01 | Sign in as surgeon; generate a fresh pairing code | Authenticated workspace binding |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> 02 | Dial the project number provided in the submission testing instructions; enter the code | Live Nova ConversationRelay session |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> 03 | Ask for capture or correction; review and approve in dashboard | Scoped proposal and deterministic transaction |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> 04 | Verify the fictional discrepancy; request staff review and approve | Confirmation blocked; authorized dispatch |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> 05 | Inspect Communications and sign in as nurse to acknowledge | Delivery receipt when enabled; independent staff acknowledgement |

The extended demo includes a real public-number call and application-triggered SMS. Use recorded evidence or the configured authorized demo environment; messaging is consent-scoped and may be disabled outside demonstrations. Do not present the avatar's prerecorded audio as Twilio-generated speech, or mock/suppressed notification state as provider-confirmed delivery.

[Full recording plan and narration](docs/nova-demo-recording.md).

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> A complete fictional dialogue

| Speaker | Example |
| --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Surgeon | “Capture size four, lot eight eight four two A.” |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Nova | “Your instruction is prepared. Review the proposal on your dashboard.” |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Surgeon | Approves the proposal in the dashboard. |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Surgeon | “Correct to size five, lot eight eight four nine B.” |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Nova | Prepares the correction proposal, subject to lifecycle checks. |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Surgeon | Approves correction, then requests verification and approves it. |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Dashboard | Review required; the fictional mismatch blocks confirmation. |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Surgeon | “Request staff review.” |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Nova | Prepares dispatch proposal; no message has been sent by the voice instruction alone. |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Surgeon | Approves dispatch. The opt-in worker can notify its consenting demo recipient. |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Nurse | Signs in to the appropriate workspace and acknowledges. |

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> Two outcomes, same authorization boundary

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> **Non-conflict:** capture size 4, verify, approve confirmation. The synthetic record reaches documented.
- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> **Discrepancy:** correct to size 5, verify, confirmation is blocked, approve dispatch, nurse acknowledges. The staff review does not turn the fictional mismatch into a clinically valid device.

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> Example SMS

> STERILE OS simulation: A staff review is requested. Sign in to your Sterile OS dashboard to review and acknowledge. No patient data.

<p align="center"><img src="docs/assets/readme-showcase/section-05.svg" width="100%" alt="05 — REPRODUCE THE SYSTEM: Install, configure, verify and deploy"></p>

<a name="reproduce-the-system"></a>

## <img src="docs/assets/readme-showcase/icon-code.svg" width="22" alt=""> Reproduce the system

### <img src="docs/assets/readme-showcase/icon-code.svg" width="18" alt=""> 1 — Install and run the local exercise

Install Git, Node.js 22 and npm. From a terminal:

```sh
git clone https://github.com/Manu577228/Sterile-OS.git
cd Sterile-OS
npm ci
npm run build
npm test
```

Start the local-only synthetic API:

```sh
npm run dev:memory
```

In a second terminal from the repository root:

```sh
npm run dev -w @sterile/web
```

Open [localhost:5173](http://localhost:5173) and check [localhost:4000/health](http://localhost:4000/health). The memory mode is local-only; not all authenticated/persistent functionality is available there. Do not expose it publicly.

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> 2 — Persistent authenticated workspace

Configure the existing database and authentication settings in a private environment. Use a disposable database to validate migrations first, and the dedicated migration connection string for the migration runner.

```sh
npm run db:migrate -w @sterile/server
npm run db:schema -w @sterile/server
npm run db:verify -w @sterile/server
```

The migration runner checks historical checksums. Never modify an applied migration. Use the project's provisioning scripts for authorized demo users. Avoid running destructive or data-writing tests against production.

### <img src="docs/assets/readme-showcase/icon-voice.svg" width="18" alt=""> 3 — Twilio voice configuration

**Browser test path:** create or open a TwiML App with Voice Request URL `https://sterile-os.onrender.com/twilio/voice` (POST). With an eligible account and configured backend, select the Twilio Client test-call option, generate a fresh pairing code in Nova as surgeon or nurse, enter it during the call, and exercise the role-appropriate instructions. Keep human approval in the authenticated dashboard. This path was exercised with ConversationRelay enabled on December 12; the public-number path was subsequently live-tested on December 15.

**Public-number path:** Follow [the ConversationRelay runbook](docs/conversation-relay.md). Complete account upgrade and onboarding, configure a voice-capable number with the inbound POST webhook `https://sterile-os.onrender.com/twilio/voice`, and enable the feature flag only after prerequisites are satisfied. The backend uses signed WSS at `/twilio/relay`. Gather/Say remains the fallback when Relay is disabled.

### <img src="docs/assets/readme-showcase/icon-code.svg" width="18" alt=""> 4 — Twilio SMS configuration

Follow [the SMS runbook](docs/twilio-sms.md). Validate migration 010, messaging sender and destination eligibility, recipient consent and the exact synthetic session scope. Use a fresh UTC start time so historical jobs are not sent. The feature is off by default. The worker is capped at five attempted messages per configured session; it never automatically resends an uncertain submission.

### <img src="docs/assets/readme-showcase/icon-code.svg" width="18" alt=""> 5 — Configuration reference

| Variable | Purpose |
| --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> `PORT`, `WEB_ORIGIN` | API port and allowed frontend origin |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> `DATABASE_URL`, `DATABASE_DIRECT_URL` | TLS-verified runtime and migration connections |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> `PERSISTENCE_MODE=postgres`, `ENABLE_AUTH=true` | Authenticated persistent workspace |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> `ENABLE_LOCAL_SIMULATION=false` | Disable public unauthenticated simulation |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> `GROQ_API_KEY` | Private LLM credential |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> `ENABLE_TWILIO` | Hosted signed voice webhooks |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Provider credentials; store privately |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> `TWILIO_PUBLIC_URL`, `TWILIO_INTERNAL_SECRET` | Canonical HTTPS origin and 64-hex-character internal bridge secret |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> `ENABLE_CONVERSATION_RELAY` | Opt-in real-time Relay path |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> `ENABLE_TWILIO_SMS` | Opt-in outbound SMS demo |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> `TWILIO_SMS_FROM`, `TWILIO_SMS_DEMO_RECIPIENT` | Eligible sender and consenting recipient in E.164 |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> `TWILIO_SMS_RECIPIENT_CONSENT` | Explicit recipient consent configuration |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> `TWILIO_SMS_DEMO_SESSION_ID`, `TWILIO_SMS_START_AT` | Exact demo session UUID and UTC cutoff |

Use hosting secret stores for values. The [environment example](.env.example) and runbooks do not contain live secrets. Additional authentication configuration is described by the [auth implementation](apps/server/src/auth/auth.ts).

### <img src="docs/assets/readme-showcase/icon-code.svg" width="18" alt=""> 6 — Troubleshooting

| Symptom | First check |
| --- | --- |
| <img src="docs/assets/readme-showcase/icon-grid.svg" width="16" alt=""> Render build fails | GitHub Actions build and current main SHA; reproduce with Node 22 and `npm ci` |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Phone call cannot pair | Signed webhook, account SID, correct role, unexpired code, bridge secret |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Relay does not connect | Account eligibility, configured HTTPS origin, WSS path, flag and signature |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> No proposal appears | Same authenticated actor/workspace, complete instruction, no existing pending proposal, valid revision |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> SMS remains queued | Migration 010, scope, consent, cutoff, eligible sender, provider and five-attempt budget |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> SMS sent but not delivered | Provider status and callback signature; do not infer delivery from acceptance |
| <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Nurse cannot acknowledge | Correct role, pending request and current workspace revision |

<p align="center"><img src="docs/assets/readme-showcase/section-06.svg" width="100%" alt="06 — TRUST & EVIDENCE: What is implemented, what has been verified"></p>

<a name="trust--evidence"></a>

## <img src="docs/assets/readme-showcase/icon-shield.svg" width="22" alt=""> Trust & evidence

![Verified CI steps: dependency install, build, test and success](docs/assets/readme-showcase/evidence-trace.svg)

| Engineering evidence | Status at documented revision | Reference |
| --- | --- | --- |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Main branch lockfile install | Passed | [Run 48887584816](https://github.com/Manu577228/Sterile-OS/actions/runs/48887584816) |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Full workspace build | Passed | Same CI run |
| <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Default `npm test` | Passed | Same CI run |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> ConversationRelay protocol tests | Source included in default server test glob | [Tests](apps/server/tests/conversation-relay.test.mjs) |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> SMS worker protocol tests | Source included in default server test glob | [Tests](apps/server/tests/sms-worker.test.mjs) |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Dedicated database integration suite | Available; separate environment required | [Database tests](apps/server/tests/database) |
| <img src="docs/assets/readme-showcase/icon-code.svg" width="16" alt=""> Dedicated AI and pairing tests | Available; scope differs from default CI command | [AI tests](apps/server/tests/ai) · [Twilio tests](apps/server/tests/twilio) |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Browser Twilio Voice / ConversationRelay | Developer manual tests exercised | [Live validation](#live-integration-validation--december-15-2026-ist) |
| <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Public-number calls and live SMS delivery | Developer live-tested December 15; delivery receipt persisted | [Relay](docs/conversation-relay.md) · [SMS](docs/twilio-sms.md) |

CI evidence revision: [a19e618](https://github.com/Manu577228/Sterile-OS/commit/a19e6185c28bc41c7384337007ce5eeab88c4547) ([successful build and test run](https://github.com/Manu577228/Sterile-OS/actions/runs/48887584816), after Nova assets were added). The 8.633-second SMS result is a single observed dispatch-to-recorded-delivery measurement, not a latency percentile or SLA. No medical outcome or load capacity is claimed.

### <img src="docs/assets/readme-showcase/icon-code.svg" width="18" alt=""> Reproduce checks

```sh
npm run build
npm test
node --test apps/server/tests/conversation-relay.test.mjs
node --test apps/server/tests/sms-worker.test.mjs
npm run ai:test -w @sterile/server
# Database suite: disposable configured test database only
npm run test:database -w @sterile/server
```

### <img src="docs/assets/readme-showcase/icon-shield.svg" width="18" alt=""> Safety and operational boundaries

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Synthetic fixture data only; no real clinical use, PHI, diagnosis or device suitability claims.
- <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Nova cannot directly authorize or execute a ledger transaction. Human approval, roles and revision checks are independent of model output.
- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Pairing, proposal storage and Relay call context are single-instance/in-memory; restart can invalidate temporary sessions.
- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Call context is bounded, not long-term memory. Responses are validated deterministic text frames, not streamed raw model JSON.
- <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> SMS is outbound-only, one consenting demo recipient, five attempts per configured session. An ambiguous send result is not automatically retried. No automatic SMS acknowledgement or arbitrary-number dispatch.
- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Live provider configuration, local regulation, credentials, real call/SMS availability and production migration must be checked before the live exercise.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> No medical certification, HIPAA/GDPR compliance or production SLA is claimed.

<p align="center"><img src="docs/assets/readme-showcase/section-07.svg" width="100%" alt="07 — SIX LANGUAGES: One principle, six voices"></p>

<a name="six-language-edition"></a>

## <img src="docs/assets/readme-showcase/icon-book.svg" width="22" alt=""> Six-language edition

The following localized product guides cover the same implemented feature set and demo journey. Shared technical identifiers and source links remain unchanged so developers can reproduce the same workflow. All language editions describe implemented capabilities; the current integration evidence and operational boundaries are in the [live validation section](#live-integration-validation--december-15-2026-ist).

<a id="language-en"></a>

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> English — Every instruction deserves accountability.

STERILE OS is a voice-first surgical workflow simulation. Nova interprets spoken instructions, proposes documentation and staff coordination actions, and reads authorized status. A human reviews each proposed change before execution. Twilio Voice and ConversationRelay provide telephone interaction; SMS can notify one consenting demo recipient after an approved dispatch. The ledger, audit history and communications view retain the resulting operational state.

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Surgical Command Center, interactive 3D anatomy and virtual Operating Room.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Implant capture, correction, verification, discrepancy blocking and documentation.
- <img src="docs/assets/readme-showcase/icon-voice.svg" width="16" alt=""> Nova with structured Groq intent, paired telephone calls, interruptions and read-only status.
- <img src="docs/assets/readme-showcase/icon-shield.svg" width="16" alt=""> Human approval, role restrictions, revision validation, PostgreSQL and live synchronization.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Staff dispatch, durable notification outbox, Twilio SMS and signed delivery receipts.

1. Sign in as the demo surgeon and pair the telephone with the short-lived code.
2. Ask Nova to capture size 4, lot 8842-A; review and approve the proposal.
3. Correct to size 5, lot 8849-B; approve, verify and observe the fictional discrepancy.
4. Attempt confirmation and observe the block; approve a staff review request instead.
5. When enabled, inspect SMS status; sign in as the nurse and acknowledge separately.

> Only fictional data. Not for clinical use, medical advice, implant selection or real patient care. Browser and public-number ConversationRelay calls and live SMS delivery were exercised; production migration 010 was recorded. These are separate from CI evidence.

---

<a id="language-kn"></a>

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> ಕನ್ನಡ — ಪ್ರತಿಯೊಂದು ಸೂಚನೆಗೂ ಹೊಣೆಗಾರಿಕೆ ಇರಲಿ.

STERILE OS ಧ್ವನಿ-ಆಧಾರಿತ ಶಸ್ತ್ರಚಿಕಿತ್ಸಾ ಕಾರ್ಯವಿಧಾನದ ಅನುಕರಣಾ ವ್ಯವಸ್ಥೆ. Nova ಮಾತಿನ ಸೂಚನೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ದಾಖಲೀಕರಣ ಮತ್ತು ಸಿಬ್ಬಂದಿ ಸಮನ್ವಯದ ಪ್ರಸ್ತಾವನೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ ಹಾಗೂ ಅನುಮತಿಸಲಾದ ಸ್ಥಿತಿಯನ್ನು ತಿಳಿಸುತ್ತದೆ. ಬದಲಾವಣೆ ಜಾರಿಯಾಗುವ ಮೊದಲು ಅಧಿಕೃತ ಬಳಕೆದಾರರು ಪರಿಶೀಲಿಸಿ ಅನುಮೋದಿಸುತ್ತಾರೆ. Twilio Voice ಮತ್ತು ConversationRelay ದೂರವಾಣಿ ಸಂಭಾಷಣೆಗೆ ನೆರವಾಗುತ್ತವೆ; ಅನುಮೋದಿತ ವಿನಂತಿಯ ನಂತರ ಒಪ್ಪಿಗೆ ನೀಡಿದ ಒಬ್ಬ ಡೆಮೊ ಸ್ವೀಕರಿಸುವವರಿಗೆ SMS ಕಳುಹಿಸುವ ವ್ಯವಸ್ಥೆಯಿದೆ. ಲೆಡ್ಜರ್, ಆಡಿಟ್ ಇತಿಹಾಸ ಮತ್ತು ಸಂವಹನ ಪುಟದಲ್ಲಿ ಫಲಿತಾಂಶ ದಾಖಲಾಗುತ್ತದೆ.

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ಶಸ್ತ್ರಚಿಕಿತ್ಸಾ ಕಮಾಂಡ್ ಸೆಂಟರ್, ಸಂವಾದಾತ್ಮಕ 3D ಅಂಗರಚನೆ ಮತ್ತು ವರ್ಚುವಲ್ ಶಸ್ತ್ರಚಿಕಿತ್ಸಾ ಕೊಠಡಿ.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ಇಂಪ್ಲಾಂಟ್ ದಾಖಲಿಸುವುದು, ತಿದ್ದುವುದು, ಪರಿಶೀಲಿಸುವುದು, ವ್ಯತ್ಯಾಸವಿದ್ದಾಗ ದೃಢೀಕರಣ ತಡೆಯುವುದು ಮತ್ತು ದಾಖಲೀಕರಣ.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Groq ರಚನಾತ್ಮಕ ಸೂಚನೆ ವಿಶ್ಲೇಷಣೆ, ಜೋಡಿಸಲಾದ ಕರೆ, ಮಧ್ಯದಲ್ಲಿ ಮಾತು ಬದಲಿಸುವಿಕೆ ಮತ್ತು ಓದಲು ಮಾತ್ರ ಅನುಮತಿಸಿದ ಸ್ಥಿತಿ.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ಮಾನವ ಅನುಮೋದನೆ, ಪಾತ್ರದ ಮಿತಿ, ಆವೃತ್ತಿ ಪರಿಶೀಲನೆ, PostgreSQL ಮತ್ತು ನೈಜ-ಸಮಯ ಸಿಂಕ್.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ಸಿಬ್ಬಂದಿ ವಿನಂತಿ, ಶಾಶ್ವತ ಅಧಿಸೂಚನಾ ಸರದಿ, Twilio SMS ಮತ್ತು ಸಹಿ ಪರಿಶೀಲಿಸಿದ ವಿತರಣಾ ರಸೀದಿ.

1. ಡೆಮೊ ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ, ಅಲ್ಪಾವಧಿಯ ಕೋಡ್ ಮೂಲಕ ಕರೆ ಜೋಡಿಸಿ.
2. Novaಗೆ ಗಾತ್ರ 4, ಲಾಟ್ 8842-A ದಾಖಲಿಸಲು ಹೇಳಿ; ಪ್ರಸ್ತಾವನೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅನುಮೋದಿಸಿ.
3. ಗಾತ್ರ 5, ಲಾಟ್ 8849-Bಗೆ ತಿದ್ದು, ಅನುಮೋದಿಸಿ ಪರಿಶೀಲಿಸಿ; ಕಾಲ್ಪನಿಕ ವ್ಯತ್ಯಾಸ ನೋಡಿ.
4. ದೃಢೀಕರಣ ಪ್ರಯತ್ನಿಸಿ; ನಿರ್ಬಂಧವನ್ನು ನೋಡಿ ಮತ್ತು ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲನಾ ವಿನಂತಿಗೆ ಅನುಮೋದನೆ ನೀಡಿ.
5. SMS ಸಕ್ರಿಯವಿದ್ದರೆ ಸ್ಥಿತಿ ನೋಡಿ; ನರ್ಸ್ ಆಗಿ ಲಾಗಿನ್ ಮಾಡಿ ಪ್ರತ್ಯೇಕವಾಗಿ ಸ್ವೀಕೃತಿಯನ್ನು ದಾಖಲಿಸಿ.

> ಕಾಲ್ಪನಿಕ ದತ್ತಾಂಶ ಮಾತ್ರ. ವೈದ್ಯಕೀಯ ಬಳಕೆ, ಸಲಹೆ, ಇಂಪ್ಲಾಂಟ್ ಆಯ್ಕೆ ಅಥವಾ ರೋಗಿ ಆರೈಕೆಗಾಗಿ ಅಲ್ಲ. ನೈಜ ಕರೆ, SMS ಮತ್ತು ಡೇಟಾಬೇಸ್ ನಿಯೋಜನೆಯ ಪರೀಕ್ಷೆ CIಯಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿದೆ.

---

<a id="language-hi"></a>

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> हिन्दी — हर निर्देश के साथ जवाबदेही।

STERILE OS आवाज़-आधारित शल्य-कार्यप्रवाह का सिमुलेशन है। Nova बोले गए निर्देशों को समझकर दस्तावेज़ीकरण और टीम समन्वय के प्रस्ताव बनाता है और अधिकृत स्थिति बताता है। हर बदलाव लागू होने से पहले अधिकृत व्यक्ति उसकी समीक्षा और अनुमति देता है। Twilio Voice और ConversationRelay फ़ोन वार्तालाप का माध्यम हैं; स्वीकृत अनुरोध के बाद सहमति देने वाले एक डेमो प्राप्तकर्ता को SMS भेजने का प्रावधान है। लेजर, ऑडिट और संचार दृश्य परिणाम दर्ज करते हैं।

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> सर्जिकल कमांड सेंटर, इंटरैक्टिव 3D शरीर रचना और आभासी ऑपरेशन थिएटर।
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> इम्प्लांट दर्ज करना, सुधारना, सत्यापित करना, विसंगति पर रोक और दस्तावेज़ीकरण।
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Groq संरचित इंटेंट, जोड़ी गई फ़ोन कॉल, बीच में बोलने की सुविधा और केवल-पठन स्थिति।
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> मानवीय अनुमोदन, भूमिका प्रतिबंध, संशोधन जाँच, PostgreSQL और लाइव सिंक।
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> स्टाफ अनुरोध, टिकाऊ नोटिफिकेशन कतार, Twilio SMS और हस्ताक्षरित डिलीवरी रसीद।

1. डेमो सर्जन के रूप में साइन इन करें और अल्पकालिक कोड से फ़ोन जोड़ें।
2. Nova से आकार 4, लॉट 8842-A दर्ज करने को कहें; प्रस्ताव देखकर अनुमोदित करें।
3. आकार 5, लॉट 8849-B में सुधार करें, अनुमोदित करके सत्यापन करें और काल्पनिक विसंगति देखें।
4. पुष्टि का प्रयास करें; रोक देखें और उसकी जगह स्टाफ समीक्षा अनुरोध अनुमोदित करें।
5. SMS सक्रिय हो तो स्थिति देखें; नर्स के रूप में साइन इन करके अलग से प्राप्ति स्वीकार करें।

> केवल काल्पनिक डेटा। चिकित्सा उपयोग, चिकित्सा सलाह, इम्प्लांट चयन या वास्तविक रोगी देखभाल के लिए नहीं। लाइव कॉल, SMS और डेटाबेस तैनाती का सत्यापन CI से अलग है।

---

<a id="language-te"></a>

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> తెలుగు — ప్రతి సూచనకూ జవాబుదారీతనం.

STERILE OS వాయిస్ ఆధారిత శస్త్రచికిత్సా పనిప్రవాహ అనుకరణ వ్యవస్థ. Nova మాటల సూచనలను అర్థం చేసుకొని డాక్యుమెంటేషన్, సిబ్బంది సమన్వయ ప్రతిపాదనలు సిద్ధం చేస్తుంది; అనుమతించిన స్థితిని తెలియజేస్తుంది. ప్రతి మార్పు అమలు కావడానికి ముందు అధీకృత వ్యక్తి పరిశీలించి ఆమోదిస్తారు. Twilio Voice, ConversationRelay ఫోన్ సంభాషణకు ఉపయోగపడతాయి; ఆమోదించిన అభ్యర్థన తర్వాత సమ్మతించిన ఒక డెమో గ్రహీతకు SMS పంపే సదుపాయం ఉంది. లెడ్జర్, ఆడిట్ చరిత్ర, కమ్యూనికేషన్ వీక్షణలో ఫలితం నమోదవుతుంది.

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> సర్జికల్ కమాండ్ సెంటర్, ఇంటరాక్టివ్ 3D శరీర నిర్మాణం, వర్చువల్ ఆపరేటింగ్ రూమ్.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ఇంప్లాంట్ నమోదు, సవరణ, ధృవీకరణ, వ్యత్యాసం ఉంటే నిర్ధారణ నిరోధం, డాక్యుమెంటేషన్.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Groq నిర్మిత ఉద్దేశ్య విశ్లేషణ, జత చేసిన ఫోన్ కాల్, మధ్యలో మాట మార్చడం, చదవడానికి మాత్రమే స్థితి.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> మానవ ఆమోదం, పాత్ర పరిమితులు, రివిజన్ తనిఖీ, PostgreSQL, ప్రత్యక్ష సమకాలీకరణ.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> సిబ్బంది అభ్యర్థన, స్థిరమైన నోటిఫికేషన్ క్యూ, Twilio SMS, సంతకం ధృవీకరించిన డెలివరీ రసీదు.

1. డెమో సర్జన్‌గా లాగిన్ అయి తక్కువ కాలం చెల్లే కోడ్‌తో ఫోన్‌ను జత చేయండి.
2. Novaను సైజు 4, లాట్ 8842-A నమోదు చేయమని అడిగి ప్రతిపాదనను సమీక్షించి ఆమోదించండి.
3. సైజు 5, లాట్ 8849-Bకి సవరించి, ఆమోదించి ధృవీకరించి కల్పిత వ్యత్యాసాన్ని చూడండి.
4. నిర్ధారణ ప్రయత్నించి నిరోధాన్ని చూడండి; బదులుగా సిబ్బంది సమీక్ష అభ్యర్థనను ఆమోదించండి.
5. SMS సక్రియమైతే స్థితి చూడండి; నర్సుగా లాగిన్ అయి విడిగా స్వీకరణను నమోదు చేయండి.

> కల్పిత డేటా మాత్రమే. వైద్య వినియోగం, వైద్య సలహా, ఇంప్లాంట్ ఎంపిక లేదా నిజమైన రోగి సంరక్షణ కోసం కాదు. లైవ్ కాల్, SMS, డేటాబేస్ నియోజన ధృవీకరణ CIకి వేరు.

---

<a id="language-ta"></a>

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> தமிழ் — ஒவ்வொரு அறிவுறுத்தலுக்கும் பொறுப்புணர்வு.

STERILE OS குரல் சார்ந்த அறுவைச் சிகிச்சைப் பணிப்பாய்வு உருவகப்படுத்தல் அமைப்பு. Nova பேசப்பட்ட அறிவுறுத்தல்களைப் புரிந்து ஆவணப்படுத்தல் மற்றும் பணியாளர் ஒருங்கிணைப்புக்கான முன்மொழிவுகளைத் தயாரித்து, அனுமதிக்கப்பட்ட நிலையைத் தெரிவிக்கிறது. ஒவ்வொரு மாற்றமும் செயல்படுத்தப்படுவதற்கு முன் அங்கீகரிக்கப்பட்ட மனிதர் ஆய்ந்து ஒப்புதல் அளிக்கிறார். Twilio Voice மற்றும் ConversationRelay தொலைபேசி உரையாடலை வழங்குகின்றன; ஒப்புதல் பெற்ற கோரிக்கைக்குப் பின் சம்மதம் தெரிவித்த ஒரு டெமோ பெறுநருக்கு SMS அனுப்பும் வசதி உள்ளது. பதிவேடு, தணிக்கை வரலாறு மற்றும் தகவல்தொடர்புப் பகுதியில் முடிவுகள் பதிவாகின்றன.

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> அறுவைச் சிகிச்சைக் கட்டுப்பாட்டு மையம், ஊடாடும் 3D உடற்கூறியல் மற்றும் மெய்நிகர் அறுவை அரங்கு.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> உள்வைப்புப் பதிவு, திருத்தம், சரிபார்ப்பு, முரண்பாட்டின்போது உறுதிப்படுத்தலைத் தடுப்பது, ஆவணப்படுத்தல்.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Groq கட்டமைக்கப்பட்ட நோக்கம், இணைக்கப்பட்ட தொலைபேசி அழைப்பு, இடையீடு மற்றும் படிக்க மட்டுமான நிலை.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> மனித ஒப்புதல், பங்கு வரம்பு, பதிப்புச் சரிபார்ப்பு, PostgreSQL மற்றும் நேரடி ஒத்திசைவு.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> பணியாளர் கோரிக்கை, நிலையான அறிவிப்பு வரிசை, Twilio SMS மற்றும் கையொப்பம் சரிபார்க்கப்பட்ட விநியோக ரசீது.

1. டெமோ அறுவை மருத்துவராக உள்நுழைந்து குறுகிய காலக் குறியீட்டால் தொலைபேசியை இணைக்கவும்.
2. அளவு 4, லாட் 8842-A பதிவு செய்ய Novaவிடம் கூறி முன்மொழிவை ஆய்ந்து ஒப்புதல் அளிக்கவும்.
3. அளவு 5, லாட் 8849-B ஆகத் திருத்தி ஒப்புதல் அளித்து சரிபார்க்கவும்; கற்பனை முரண்பாட்டைக் காணவும்.
4. உறுதிப்படுத்த முயன்று தடையைக் காணவும்; அதற்குப் பதில் பணியாளர் ஆய்வுக் கோரிக்கையை ஒப்புதல் அளிக்கவும்.
5. SMS இயக்கப்பட்டிருந்தால் நிலையைப் பார்க்கவும்; செவிலியராக உள்நுழைந்து தனியாக ஏற்பை பதிவு செய்யவும்.

> கற்பனைத் தரவு மட்டும். மருத்துவப் பயன்பாடு, மருத்துவ ஆலோசனை, உள்வைப்புத் தேர்வு அல்லது உண்மையான நோயாளர் பராமரிப்புக்கு அல்ல. நேரடி அழைப்பு, SMS, தரவுத்தள நிறுவல் சரிபார்ப்பு CIயிலிருந்து தனியானது.

---

<a id="language-ml"></a>

### <img src="docs/assets/readme-showcase/icon-grid.svg" width="18" alt=""> മലയാളം — ഓരോ നിർദ്ദേശത്തിനും ഉത്തരവാദിത്തം.

STERILE OS ശബ്ദാധിഷ്ഠിത ശസ്ത്രക്രിയാ പ്രവർത്തനക്രമത്തിന്റെ സിമുലേഷനാണ്. Nova സംസാരിച്ച നിർദ്ദേശങ്ങൾ മനസ്സിലാക്കി രേഖപ്പെടുത്തലിനും ജീവനക്കാരുടെ ഏകോപനത്തിനും നിർദേശങ്ങൾ തയ്യാറാക്കുകയും അംഗീകൃത സ്ഥിതി അറിയിക്കുകയും ചെയ്യുന്നു. ഓരോ മാറ്റവും നടപ്പാക്കുന്നതിന് മുമ്പ് അധികാരമുള്ള വ്യക്തി പരിശോധിച്ച് അംഗീകരിക്കുന്നു. Twilio Voice, ConversationRelay ഫോൺ സംഭാഷണത്തിന് സഹായിക്കുന്നു; അംഗീകൃത അഭ്യർത്ഥനയ്ക്ക് ശേഷം സമ്മതം നൽകിയ ഒരു ഡെമോ സ്വീകർത്താവിന് SMS അയയ്ക്കാനുള്ള സംവിധാനമുണ്ട്. ലെഡ്ജർ, ഓഡിറ്റ് ചരിത്രം, ആശയവിനിമയ വിഭാഗം എന്നിവയിൽ ഫലം രേഖപ്പെടുത്തുന്നു.

- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ശസ്ത്രക്രിയാ കമാൻഡ് സെന്റർ, സംവേദനാത്മക 3D ശരീരഘടന, വെർച്വൽ ഓപ്പറേറ്റിങ് റൂം.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ഇംപ്ലാന്റ് രേഖപ്പെടുത്തൽ, തിരുത്തൽ, പരിശോധന, പൊരുത്തക്കേടിൽ സ്ഥിരീകരണം തടയൽ, ഡോക്യുമെന്റേഷൻ.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> Groq ഘടനാബദ്ധ ഉദ്ദേശ്യവിശകലനം, ബന്ധിപ്പിച്ച ഫോൺ കോൾ, ഇടയ്ക്ക് സംസാരിക്കൽ, വായനമാത്രമായ സ്ഥിതി.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> മനുഷ്യ അംഗീകാരം, റോൾ നിയന്ത്രണം, റിവിഷൻ പരിശോധന, PostgreSQL, തത്സമയ സമന്വയം.
- <img src="docs/assets/readme-showcase/icon-check.svg" width="16" alt=""> ജീവനക്കാരുടെ അഭ്യർത്ഥന, സ്ഥിരമായ അറിയിപ്പ് ക്യൂ, Twilio SMS, ഒപ്പ് പരിശോധിച്ച ഡെലിവറി രസീത്.

1. ഡെമോ സർജനായി ലോഗിൻ ചെയ്ത് ഹ്രസ്വകാല കോഡ് ഉപയോഗിച്ച് ഫോൺ ബന്ധിപ്പിക്കുക.
2. വലുപ്പം 4, ലോട്ട് 8842-A രേഖപ്പെടുത്താൻ Novaയോട് പറയുക; നിർദേശം പരിശോധിച്ച് അംഗീകരിക്കുക.
3. വലുപ്പം 5, ലോട്ട് 8849-B ആയി തിരുത്തി അംഗീകരിച്ച് പരിശോധിക്കുക; സാങ്കൽപ്പിക പൊരുത്തക്കേട് കാണുക.
4. സ്ഥിരീകരിക്കാൻ ശ്രമിച്ച് തടസ്സം കാണുക; പകരം ജീവനക്കാരുടെ അവലോകന അഭ്യർത്ഥന അംഗീകരിക്കുക.
5. SMS പ്രവർത്തനക്ഷമമാണെങ്കിൽ സ്ഥിതി പരിശോധിക്കുക; നഴ്സായി ലോഗിൻ ചെയ്ത് പ്രത്യേകം സ്വീകരണം രേഖപ്പെടുത്തുക.

> സാങ്കൽപ്പിക വിവരങ്ങൾ മാത്രം. വൈദ്യപരമായ ഉപയോഗം, ഉപദേശം, ഇംപ്ലാന്റ് തിരഞ്ഞെടുപ്പ് അല്ലെങ്കിൽ യഥാർത്ഥ രോഗിപരിചരണത്തിനല്ല. തത്സമയ കോൾ, SMS, ഡാറ്റാബേസ് വിന്യാസ പരിശോധന CIയിൽ നിന്ന് വ്യത്യസ്തമാണ്.


<a name="learn-more"></a>

## <img src="docs/assets/readme-showcase/icon-book.svg" width="22" alt=""> Learn more

[ConversationRelay runbook](docs/conversation-relay.md) · [SMS runbook](docs/twilio-sms.md) · [Repository CI](https://github.com/Manu577228/Sterile-OS/actions/workflows/verify.yml) · [Twilio ConversationRelay documentation](https://www.twilio.com/docs/voice/conversationrelay) · [Twilio messaging status documentation](https://www.twilio.com/docs/messaging/guides/track-outbound-message-status)

---

<p align="center"><b>STERILE OS</b><br><i>Make the instruction audible. Make the decision accountable. Make the record traceable.</i></p>
<p align="center">Created and built by <a href="https://github.com/Manu577228">Manu Bharadwaj</a> · Built for the Twilio Voice AI Hackathon<br><b>Synthetic by design. Human-authorized by architecture.</b></p>
