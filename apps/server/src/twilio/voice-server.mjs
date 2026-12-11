import { addRelayTwiML, relayEnabled } from './conversation-relay.mjs';
import { submitTelephoneProposal } from './bridge-client.mjs';
import { readTelephoneStatus } from './bridge-client.mjs';
import { validateTelephoneCall } from './bridge-client.mjs';
import { redeemTelephoneCode } from './bridge-client.mjs';
import { interpretTelephoneSpeech, formatTelephoneResponse } from './telephone-intelligence.mjs';
import express from 'express';
import twilio from 'twilio';
import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function createTelephoneVoiceApp() {
const token = process.env.TWILIO_AUTH_TOKEN?.trim();
const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
const publicUrl = process.env.TWILIO_PUBLIC_URL?.trim();

if (!token || !sid || !publicUrl) {
  throw new Error('Missing Twilio environment configuration.');
}

if (process.env.ENABLE_TWILIO !== 'true') {
  throw new Error('Twilio integration is disabled.');
}

const parsed = new URL(publicUrl);

if (parsed.protocol !== 'https:') {
  throw new Error('Public HTTPS URL required.');
}

const origin = parsed.origin;

const app = express();

app.disable('x-powered-by');

app.use(express.urlencoded({
  extended: false,
  limit: '16kb',
  parameterLimit: 100,
}));

app.use('/twilio', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.sendStatus(405);
  }

  if (!req.is('application/x-www-form-urlencoded')) {
    return res.sendStatus(415);
  }

  const signature = req.get('X-Twilio-Signature');

  if (!signature) {
    return res.sendStatus(403);
  }

  const valid = twilio.validateRequest(
    token,
    signature,
    origin + req.originalUrl,
    req.body,
  );

  if (!valid || req.body.AccountSid !== sid) {
    return res.sendStatus(403);
  }

  next();
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'sterile-twilio-voice',
    mode: 'simulation',
  });
});

function respond(res, response) {
  res.type('text/xml').send(response.toString());
}

// TELEPHONE_KEYPAD_V1

app.post('/twilio/voice', (_req, res) => {
  const response = new twilio.twiml.VoiceResponse();

  const gather = response.gather({
    input: ['dtmf'],
    numDigits: 6,
    timeout: 10,
    action: origin + '/twilio/pair',
    method: 'POST'
  });

  gather.say(
    'Welcome to Sterile O S. I am Nova. ' +
    'This is a synthetic simulation. ' +
    'Please enter the six digit pairing code ' +
    'displayed on your dashboard.'
  );

  response.say('No pairing code received. Goodbye.');
  response.hangup();

  respond(res, response);
});

app.post('/twilio/pair', async (req, res) => {
  const response = new twilio.twiml.VoiceResponse();

  try {
    const paired = await redeemTelephoneCode(
      req.body.CallSid,
      req.body.Digits
    );

    if (!paired) {
      response.say(
        'Pairing failed. Please generate a new code ' +
        'from your dashboard and try again.'
      );

      response.hangup();
      return respond(res, response);
    }

    console.log('[Telephone] Pairing code accepted');

    if (relayEnabled()) {
      addRelayTwiML(response, req.body.CallSid);
      response.hangup();
      return respond(res, response);
    }

    const gather = response.gather({
      input: ['speech'],
      action: origin + '/twilio/speech',
      method: 'POST',
      language: 'en-IN',
      hints: 'implant,lot number,lot code,dash,letter Alpha,letter Bravo,Alpha,Bravo',
      speechTimeout: 3,
      timeout: 6
    });

    gather.say(
      'Pairing successful. You are connected to Nova ' +
      'in simulation mode. Please speak your instruction.'
    );

    response.say('No instruction received. Goodbye.');
    response.hangup();

  } catch {
    response.say(
      'Telephone pairing is temporarily unavailable.'
    );
    response.hangup();
  }

  respond(res, response);
});

// TELEPHONE_INTELLIGENCE_V1

const callTurns = new Map();

app.post('/twilio/speech', async (req, res) => {
  const response = new twilio.twiml.VoiceResponse();

  const callSid = req.body.CallSid;
  const speech =
    typeof req.body.SpeechResult === 'string'
      ? req.body.SpeechResult.trim()
      : '';

  if (
    typeof callSid !== 'string' ||
    !/^CA[a-fA-F0-9]{32}$/.test(callSid) ||
    !speech ||
    speech.length > 1000
  ) {
    response.say('No valid instruction received.');
    response.hangup();
    return respond(res, response);
  }

  // REQUIRE_ACTIVE_PAIRING_V1

  const paired = await validateTelephoneCall(callSid);

  if (!paired) {
    console.log('[Telephone] Unpaired call rejected');

    response.say(
      'Your telephone session is not authenticated ' +
      'or has expired. Please pair through your dashboard.'
    );

    response.hangup();

    return respond(res, response);
  }

  const now = Date.now();

  for (const [id, record] of callTurns) {
    if (now - record.createdAt > 900000) {
      callTurns.delete(id);
    }
  }

  if (!callTurns.has(callSid)) {
    if (callTurns.size >= 100) {
      response.say('The simulation is busy.');
      response.hangup();
      return respond(res, response);
    }

    callTurns.set(callSid, {
      count: 0,
      createdAt: now
    });
  }

  const record = callTurns.get(callSid);

  if (record.count >= 3) {
    response.say('This simulation has ended.');
    response.hangup();
    return respond(res, response);
  }

  record.count++;

  let message;

  try {
    // TELEPHONE_PROPOSAL_STAGING_V1

    const result = await interpretTelephoneSpeech(speech);

    const actionable = [
      'capture',
      'correct',
      'verify',
      'confirm',
      'dispatch',
      'acknowledge'
    ].includes(result.intent);

    if (!actionable) {
      message = result.intent === 'query_status' ? await readTelephoneStatus(callSid) : formatTelephoneResponse(result);
    } else {
      const proposal = await submitTelephoneProposal(
        callSid,
        result
      );

      if (proposal.staged) {
        message =
          'Your instruction has been prepared. ' +
          'Please review and approve the proposal ' +
          'on your Sterile O S dashboard. ' +
          'No records have been changed.';

        console.log('[Telephone] Awaiting dashboard approval');

      } else {
        switch (proposal.code) {
          case 'PENDING_APPROVAL_EXISTS':
            message =
              'A proposal is already awaiting approval. ' +
              'Please review it on your dashboard.';
            break;

          case 'CATALOG_MISMATCH':
            message =
              'Those details do not match the synthetic demo catalog. ' +
              'No changes were made. Please repeat the size and lot exactly.';
            break;

          case 'INVALID_INTENT':
          case 'INCOMPLETE_INSTRUCTION':
            message = 'The instruction details could not be validated. Please repeat one complete instruction.';
            break;

          case 'ROLE_FORBIDDEN':
            message = 'Your role cannot request that operation.';
            break;

          case 'INVALID_TRANSITION':
            message =
              'This instruction is not valid for the ' +
              'current workflow state. No changes were made.';
            break;

          case 'STALE_REVISION':
            message =
              'The workspace has changed. ' +
              'Please review the dashboard and try again.';
            break;

          case 'UNAUTHORIZED_CALL':
          case 'AUTHORIZATION_CHANGED':
            message =
              'Your authorization is no longer valid. ' +
              'Please reconnect through the dashboard.';
            break;

          default:
            message =
              'The instruction could not be prepared ' +
              'under the current safety rules. ' +
              'No changes were made.';
        }
      }
    }
  } catch {
    console.log('[Nova] Telephone intelligence unavailable');
    message = 'Intelligence is temporarily unavailable. No action was taken.';
  }

  if (record.count < 3) {
    const gather = response.gather({
      input: ['speech'],
      action: origin + '/twilio/speech',
      method: 'POST',
      language: 'en-IN',
      hints: 'implant,lot number,lot code,dash,letter Alpha,letter Bravo,Alpha,Bravo',
      speechTimeout: 3,
      timeout: 6
    });

    gather.say(
      message + ' Please speak your next instruction.'
    );

    response.say('Thank you for testing Sterile O S.');
    response.hangup();
  } else {
    response.say(message);
    response.say('Thank you for testing Sterile O S.');
    response.hangup();
  }

  respond(res, response);
});

app.use((_req, res) => {
  res.sendStatus(404);
});

app.use((error, _req, res, _next) => {
  console.error('[Twilio] Request failed');
  res.sendStatus(error.status || 500);
});

return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
dotenv.config({
  path: fileURLToPath(
    new URL('../../../../.env', import.meta.url)
  ),
  quiet: true,
});

const app = createTelephoneVoiceApp();
app.listen(4001, '127.0.0.1', () => {
  console.log('STERILE OS / TWILIO VOICE listening on 127.0.0.1:4001');
});
}
