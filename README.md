<p align="center"><img src="docs/assets/readme-showcase/hero.svg" width="100%" alt="STERILE OS — voice-first surgical workflow simulation"></p>

<h1 align="center">STERILE OS</h1>
<p align="center"><em>Voice-first surgical workflow simulation.</em></p>
<p align="center"><strong>Nova proposes. Humans authorize.</strong></p>

<p align="center">
  <a href="https://youtu.be/ZMiwro9SnB0"><strong>Watch the 3-minute demo</strong></a> ·
  <a href="https://sterile-os.vercel.app/">Open the live app</a> ·
  <a href="https://sterile-os.vercel.app/voice-playground">Voice Playground</a>
</p>

> **Simulation only.** The project uses synthetic demonstration data. It is not a clinical decision system.

## The idea

STERILE OS explores how a voice assistant can help document implant details and coordinate staff requests. Nova turns spoken instructions into proposals for a human to review in the dashboard.

## Meet Nova

<p align="center"><img src="apps/web/public/nova/nova.webp" width="110" alt="Nova voice assistant"></p>

Twilio Voice and ConversationRelay support the conversation. Structured proposals appear in the workspace for review. The browser uses prerecorded speaking clips for Nova’s visible presence.

## The workflow

1. **Pair** — Connect a call to the authenticated demonstration workspace.
2. **Speak** — Describe a documentation or coordination request.
3. **Review** — Inspect the proposed change in the dashboard.
4. **Approve** — A human authorizes the action.
5. **Follow up** — Staff can acknowledge a dispatch in the workspace.

## How it fits together

![STERILE OS system architecture](docs/assets/architecture/system-architecture.gif)

*System architecture illustration.*

TypeScript workspaces · React · Node.js · Twilio Voice · ConversationRelay · Twilio Messaging

## Run locally

Requires Node.js 22 and npm. From the repository root

    npm ci
    npm run build
    npm test

For the local synthetic exercise, start the API and web app in separate terminals

    npm run dev:memory

    npm run dev -w @sterile/web

Open [localhost:5173](http://localhost:5173). Local memory mode does not include every persistent workspace feature.

## Explore further

- [Project guide and demo walkthrough](PROJECT_GUIDE.md)
- [Architecture](docs/architecture.md)
- [ConversationRelay runbook](docs/conversation-relay.md)
- [SMS evidence](docs/twilio-sms.md)

## License

[MIT](LICENSE)
