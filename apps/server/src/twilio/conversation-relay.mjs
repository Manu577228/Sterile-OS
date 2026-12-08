import { randomBytes } from 'node:crypto';
import twilio from 'twilio';
import { WebSocketServer, WebSocket } from 'ws';
import { validateTelephoneCall, submitTelephoneProposal, readTelephoneStatus } from './bridge-client.mjs';
import { interpretTelephoneSpeech, formatTelephoneResponse } from './telephone-intelligence.mjs';
import { createRelaySession } from './relay-session.mjs';

const path = '/twilio/relay';
const tickets = new Map();
const callPattern = /^CA[a-fA-F0-9]{32}$/;
const MAX_CONNECTIONS = 16;
export function relayEnabled() { return process.env.ENABLE_CONVERSATION_RELAY === 'true'; }

function publicOrigin() {
  const url = new URL(process.env.TWILIO_PUBLIC_URL ?? '');
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('HTTPS Twilio URL required');
  return url.origin;
}
function pruneTickets() {
  for (const [ticket, entry] of tickets) if (entry.expires <= Date.now()) tickets.delete(ticket);
}
export function issueRelayTicket(callSid) {
  pruneTickets();
  if (!callPattern.test(callSid) || tickets.size >= 100) throw new Error('RELAY_TICKET_UNAVAILABLE');
  const ticket = randomBytes(32).toString('hex');
  tickets.set(ticket, { callSid, expires: Date.now() + 60_000 });
  return ticket;
}
function consumeTicket(callSid, ticket) {
  pruneTickets();
  if (typeof ticket !== 'string' || !/^[a-f0-9]{64}$/.test(ticket)) return false;
  const entry = tickets.get(ticket);
  if (!entry || entry.callSid !== callSid) return false;
  tickets.delete(ticket);
  return true;
}
export function addRelayTwiML(response, callSid) {
  const url = publicOrigin().replace(/^https:/, 'wss:') + path;
  const relay = response.connect().conversationRelay({
    url,
    welcomeGreeting: 'Pairing successful. I am Nova. This is a synthetic simulation. Speak one documentation instruction.',
    interruptible: 'speech',
    welcomeGreetingInterruptible: 'speech',
    reportInputDuringAgentSpeech: 'speech',
    speechTimeout: 1000,
    language: 'en-US',
  });
  relay.parameter({ name: 'relayTicket', value: issueRelayTicket(callSid) });
}

export function attachConversationRelay(server, revokeCall = () => {}) {
  if (!relayEnabled()) return () => {};
  const origin = publicOrigin();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  if (!authToken || !accountSid) throw new Error('Missing ConversationRelay credentials');
  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024, perMessageDeflate: false });
  const onUpgrade = (request, socket, head) => {
    if (request.url !== path) return; // Socket.IO and other handlers retain their own paths.
    const signature = request.headers['x-twilio-signature'];
    // Validate only canonical configured URLs, never attacker-controlled Host/forwarded headers.
    const urls = [origin + path, origin.replace(/^https:/, 'wss:') + path];
    let valid = false;
    try {
      valid = typeof signature === 'string' && urls.some(url =>
        twilio.validateRequest(authToken, signature, url, {}));
    } catch { /* fail closed */ }
    if (!valid || wss.clients.size >= MAX_CONNECTIONS) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    wss.handleUpgrade(request, socket, head, ws => wss.emit('connection', ws));
  };
  server.on('upgrade', onUpgrade);
  wss.on('connection', ws => {
    const session = createRelaySession({
      accountSid, consumeTicket, validateCall: validateTelephoneCall, onFinish: revokeCall, readStatus: readTelephoneStatus,
      interpret: interpretTelephoneSpeech, stage: submitTelephoneProposal, format: formatTelephoneResponse,
      send(frame) {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(frame));
      },
      close() { ws.close(1008, 'Session ended'); },
    });
    const setupTimer = setTimeout(() => { if (!session.isReady()) ws.close(1008, 'Setup timeout'); }, 8000);
    const durationTimer = setTimeout(() => { session.finish(); ws.close(1000, 'Demo duration limit'); }, 10 * 60 * 1000);
    let alive = true;
    ws.on('pong', () => { alive = true; });
    const heartbeat = setInterval(() => {
      if (!alive) { ws.terminate(); return; }
      alive = false;
      if (ws.readyState === WebSocket.OPEN) ws.ping();
    }, 30_000);
    ws.on('message', (data, binary) => {
      if (binary) { session.finish(); ws.close(1003, 'Text only'); return; }
      let message;
      try { message = JSON.parse(data.toString()); }
      catch { session.finish(); ws.close(1007, 'Invalid JSON'); return; }
      if (message?.type === 'error') {
        console.warn('[Relay] Provider reported a protocol error');
        session.finish(); ws.close(1011, 'Provider error'); return;
      }
      void session.receive(message).catch(() => { session.finish(); ws.close(1011, 'Session error'); });
    });
    ws.on('error', () => { session.finish(); ws.terminate(); });
    ws.on('close', () => {
      clearTimeout(setupTimer); clearTimeout(durationTimer); clearInterval(heartbeat); session.finish();
    });
  });
  return () => {
    server.off('upgrade', onUpgrade);
    for (const ws of wss.clients) ws.terminate();
    wss.close();
    tickets.clear();
  };
}
