import dotenv from 'dotenv';

import { pairingStore } from './twilio/pairing-store.js';
import { bootstrap } from './bootstrap.js';
import { simulationEnabled } from './security/simulation-identity.js';

dotenv.config({
  path: '../../.env',
});

dotenv.config();

const port = Number(process.env.PORT || 4000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid server port');
}

const { app, server, io, pool, persistenceMode } = bootstrap();

let closeSms: (() => void) | undefined;
if (process.env.ENABLE_TWILIO_SMS === 'true') {
  if (process.env.RENDER !== 'true' || process.env.ENABLE_AUTH !== 'true' ||
      persistenceMode !== 'postgres' || !pool || simulationEnabled()) {
    throw new Error('SMS requires hosted authenticated PostgreSQL');
  }
  const smsModule: { startTwilioSms: (app: import('express').Express, pool: import('pg').Pool) => () => void } =
    await import(new URL('../src/outbox/twilio-sms.mjs', import.meta.url).href);
  closeSms = smsModule.startTwilioSms(app, pool);
  console.log('Opt-in synthetic SMS demo worker enabled');
}

let closeRelay: (() => void) | undefined;
if (process.env.ENABLE_CONVERSATION_RELAY === 'true' &&
    (process.env.RENDER !== 'true' || process.env.ENABLE_TWILIO !== 'true')) {
  throw new Error('ConversationRelay requires the hosted Twilio service');
}

if (process.env.RENDER === 'true' && process.env.ENABLE_TWILIO === 'true') {
  if (process.env.ENABLE_AUTH !== 'true' || persistenceMode !== 'postgres' ||
      simulationEnabled() || !/^[a-f0-9]{64}$/.test(process.env.TWILIO_INTERNAL_SECRET ?? '')) {
    throw new Error('Hosted telephone requires authenticated PostgreSQL and a valid bridge secret');
  }
  const voiceModule: { createTelephoneVoiceApp: () => import('express').Express } =
    await import(new URL('../src/twilio/voice-server.mjs', import.meta.url).href);
  const voiceApp = voiceModule.createTelephoneVoiceApp();
  if (process.env.ENABLE_CONVERSATION_RELAY === 'true') {
    const relayModule: { attachConversationRelay: (server: import('node:http').Server, revokeCall: (callSid: string) => void) => () => void } =
      await import(new URL('../src/twilio/conversation-relay.mjs', import.meta.url).href);
    closeRelay = relayModule.attachConversationRelay(server, (callSid) => pairingStore.revoke(callSid));
    console.log('Signed ConversationRelay WebSocket enabled');
  }
  app.use((req, res, next) => {
    if (req.path === '/twilio' || req.path.startsWith('/twilio/')) {
      voiceApp(req, res, next);
      return;
    }
    next();
  });
  console.log('Signed hosted telephone webhooks enabled');
}

server.listen(
  port,
  process.env.RENDER === 'true' ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`STERILE OS API: http://127.0.0.1:${port}`);

  console.log(`Local simulation: ${simulationEnabled() ? 'enabled' : 'disabled'}`);

  console.log(`Persistence: ${persistenceMode}`);
});

let shuttingDown = false;

function shutdown() {
  if (shuttingDown) return;

  shuttingDown = true;
  closeSms?.();
  closeRelay?.();

  io.close(() => {
    void (async () => {
      try {
        if (pool) {
          await pool.end();
        }

        process.exit(0);
      } catch {
        process.exit(1);
      }
    })();
  });

  const deadline = setTimeout(() => {
    process.exit(1);
  }, 10000);

  deadline.unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
