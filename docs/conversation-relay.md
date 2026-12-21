# Nova ConversationRelay (opt-in)

Synthetic data only. No clinical use. This adapter keeps the current signed Twilio Gather/Say flow as the default when ENABLE_CONVERSATION_RELAY=false. No phone charges are required for the protocol unit tests.

## Deployed browser-call validation — December 12, 2026 (IST)

The developer exercised Twilio Client browser test calls from an existing TwiML App with the voice webhook configured at `https://sterile-os.onrender.com/twilio/voice` (POST), and later with ConversationRelay enabled. No purchased public telephone number was used. Tested actions included secure pairing, capture/correction using Alpha and Bravo suffixes, read-only status, cross-role staff coordination, unauthorized nurse capture rejection, stop-command recognition and active-call disconnection on revocation. Exact barge-in latency was not measured. Public-number calls remain unvalidated pending provider identity review. See the [README evidence](../PROJECT_GUIDE.md#live-integration-validation--december-12-2026-ist).

## Before receiving the promo code
- From the repository root: npm ci; npm run build; npm test.
- Focused protocol test: node --test apps/server/tests/conversation-relay.test.mjs.
- Review the mock tests for authorization, interruptions, and staging.
- No secrets should be committed.

## After the promo code
1. Redeem it and complete Twilio account upgrade/ConversationRelay onboarding. Accept the applicable AI/ML terms in the Twilio Voice console.
2. Configure a voice-capable number for inbound POST to https://sterile-os.onrender.com/twilio/voice. Preserve the existing public trial XML only for fallback.
3. On Render, confirm ENABLE_AUTH=true, PERSISTENCE_MODE=postgres, ENABLE_LOCAL_SIMULATION=false, ENABLE_TWILIO=true, TWILIO_PUBLIC_URL=https://sterile-os.onrender.com, valid TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_INTERNAL_SECRET (64 lowercase hex characters), DATABASE_URL, and GROQ_API_KEY. Set ENABLE_CONVERSATION_RELAY=true and deploy this branch after review.
4. Open the hosted authenticated dashboard as a surgeon, generate a pairing code, call the configured number and enter the code. Verify signed WebSocket upgrade and setup, speak a single synthetic capture instruction (size 4, lot 8842-A), and verify that a proposal appears. Approve on dashboard and verify persisted records. Test correction, verification, blocked confirmation and nurse acknowledgement with correct role. Test interruption, invalid/expired code, stale authorization, rate limiting, unsupported requests and disconnects.
5. Disable ENABLE_CONVERSATION_RELAY to return to Gather/Say if needed.

## Boundaries
Twilio handles transcription and speech synthesis. The adapter sends deterministic text frames only after structured Groq intent validation, not raw streamed LLM JSON. Call-local context is limited to last outcome and whether a proposal was staged; authenticated read-only status requests can report current synthetic record status and pending staff request count; full free-form memory and incremental model generation are not implemented. Interruptions abort in-flight interpretation, suppress stale replies and block staging that has not begun. The newest final prompt can replace a busy classification; disconnect revokes the paired call. A staging request already sent cannot be recalled, so the dashboard remains the authority and the caller is told to review or reject pending proposals. No call can directly execute a transaction. The adapter is single-instance (one-time tickets in memory), capped at 16 sockets, 8 final turns and 10 minutes per connection; browser-based Twilio calls have been exercised, while public-number calls, measured provider latency and broader signature/deployment verification remain separate gates. Use only fictional data.

References: https://www.twilio.com/docs/voice/conversationrelay/onboarding and https://www.twilio.com/docs/voice/conversationrelay/websocket-messages.
