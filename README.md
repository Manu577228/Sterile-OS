# sterile.os — Phase 1 foundation
White-first surgical workflow simulation. Not for clinical use. Synthetic data only.

## Run locally
Node 22 and npm required.

```sh
npm install
npm test
npm run dev
```
Open http://localhost:5173. API: http://localhost:4000/health. Optional: copy `.env.example` to `.env` and configure Neon DATABASE_URL for readiness checks. The demo itself intentionally uses memory; restart clears records. Do not enter actual patient data or expose this unauthenticated development server publicly.

## Try the workflow
Capture size 4, verify, correct to size 5, verify again, attempt confirmation (blocked), dispatch a simulated request, acknowledge it. Open interactive 3D to inspect generic illustrative geometry. Reset and capture size 4, verify and confirm to demonstrate the non-conflict path. The rules are fictional and do not establish suitability of any device.

## Status
Implemented source: React/Vite dashboard, Express API, Socket.IO event sync, shared pure state transition engine, three core tests, initial generic Three.js scene, optional Neon connectivity check, proposed SQL schema. No real voice, SMS, LLM, durable persistence, authentication, production idempotency, or deployment yet. Three fonts initially; remaining fonts and screens are deferred. Full dependency install and frontend/backend build not verified in the authoring environment. No dependency lockfile generated. npm workspaces chosen for initial simplicity; migration to pnpm/Turborepo is optional.

## Next quality gate
Install dependencies, run full build, inspect dashboard in browser, test WebSocket reconnect and API validation, then implement Neon-backed atomic transactions and authentication before public deployment. Next integrate Twilio Conversation Relay and xAI Grok (usage-based) with optional Groq adapter. Render cold-start readiness and actual hackathon compliance remain to be tested.
