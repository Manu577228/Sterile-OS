// ConversationRelay protocol logic; independent of Twilio, sockets and credentials.
const actions = new Set(['capture','correct','verify','confirm','dispatch','acknowledge']);
const callPattern = /^CA[a-fA-F0-9]{32}$/;
const guidance = 'Review any pending proposal on your dashboard. No implant record is changed without authorized human approval.';
const replies = {
  PENDING_APPROVAL_EXISTS: 'A proposal already awaits dashboard approval. Review or reject it before making another request.',
  INVALID_TRANSITION: 'That instruction is not valid for the current workflow state.',
  STALE_REVISION: 'The workspace has changed. Refresh the dashboard and try again.',
  UNAUTHORIZED_CALL: 'Your telephone authorization is no longer valid.',
  AUTHORIZATION_CHANGED: 'Your telephone authorization has changed.',
  CATALOG_MISMATCH: 'Those details do not match the synthetic demo catalog.',
  ROLE_FORBIDDEN: 'Your role cannot request that operation.',
  INVALID_INTENT: 'The instruction details could not be validated. Please repeat one complete instruction.',
  INCOMPLETE_INSTRUCTION: 'Please repeat one complete instruction with size and lot when needed.',
  UNSUPPORTED_INTENT: 'That instruction is outside this simulation.',
  INVALID_ROLE: 'Your current role could not be validated.',
  INVALID_REVISION: 'The workspace revision could not be validated. Refresh the dashboard.',
  WORKSPACE_UNAVAILABLE: 'The paired workspace is unavailable. Check your dashboard.',
  TELEPHONE_BUSY: 'Nova is processing another request. Please try again shortly.',
};

// Text tokens are deterministic, not raw streamed model JSON. Never speak unvalidated intent.
export function textFrames(message) {
  const parts = message.match(/[^.!?]+[.!?]*\s*/g) ?? [message];
  return parts.map((token, i) => ({
    type: 'text', token, last: i === parts.length - 1, interruptible: true,
  }));
}

export function createRelaySession({ accountSid, consumeTicket, validateCall, interpret,
  stage, format, send, close, onFinish = () => {}, readStatus, maxTurns = 8, now = Date.now }) {
  let callSid = null, phase = 'new', generation = 0, turns = 0;
  let busy = false, lastOutcome = null, staged = false, abort = null;
  let queued = null, bound = false;
  const started = now();
  const finish = () => {
    if (phase === 'closed') return;
    phase = 'closed'; generation++; queued = null; abort?.abort();
    if (bound) { bound = false; onFinish(callSid); }
  };
  const terminate = () => { finish(); close(); };
  const current = g => phase === 'ready' && generation === g;
  const say = (message, g) => {
    if (!current(g)) return;
    for (const frame of textFrames(message)) {
      if (!current(g)) break;
      send(frame);
    }
  };

  async function receive(message) {
    if (phase === 'closed' || !message || typeof message !== 'object') return;
    if (now() - started > 10 * 60 * 1000) { terminate(); return; }
    if (message.type === 'setup') {
      if (phase !== 'new' || message.accountSid !== accountSid ||
          typeof message.callSid !== 'string' || !callPattern.test(message.callSid) ||
          !consumeTicket(message.callSid, message.customParameters?.relayTicket)) {
        terminate(); return;
      }
      phase = 'authenticating';
      callSid = message.callSid;
      bound = true;
      try {
        const ok = await validateCall(callSid);
        if (phase !== 'authenticating') return;
        if (!ok) { terminate(); return; }
        phase = 'ready';
      } catch { terminate(); }
      return;
    }
    if (message.type === 'interrupt') {
      // Stop stale speech or interpretation; a proposal already submitted may remain pending.
      generation++;
      queued = null;
      abort?.abort();
      return;
    }
    if (message.type !== 'prompt' || message.last !== true || phase !== 'ready') return;
    const speech = typeof message.voicePrompt === 'string' ? message.voicePrompt.trim() : '';
    const g = ++generation;
    if (!speech || speech.length > 1000) { say('Please speak one short instruction.', g); return; }
    if (busy) {
      queued = message;
      abort?.abort();
      return;
    }
    if (turns >= maxTurns) { say('The demo call limit has been reached. Please hang up and pair again.', g); return; }
    turns++;
    busy = true;
    abort = new AbortController();
    try {
      const authorized = await validateCall(callSid);
      if (!current(g)) return;
      if (!authorized) { terminate(); return; }
      // Deliberately bounded conversational context: no implicit execution or stale parameter reuse.
      const normalized = speech.toLowerCase().replace(/[?.!]+$/g, '').trim();
      const statusQuestion = /^(?:status|(?:what is|what's) the (?:current )?(?:implant |record |workspace )?status|(?:tell me|show me) the (?:current )?(?:implant |record |workspace )?status)$/.test(normalized);
      if (statusQuestion) {
        const summary = readStatus ? await readStatus(callSid) : null;
        say(summary ? summary + ' This is a read-only status report. No approval is required to read it.' : 'Workspace status is unavailable. No record was changed.', g);
        return;
      }
      if (/^(what (now|next|happened|did you do)|did you (save|change) it)$/.test(normalized)) {
        say(staged ? 'A proposal was prepared earlier in this call. ' + guidance :
          lastOutcome === 'clarify' ? 'Please repeat one complete instruction, with size and lot when needed.' :
          'Nova is ready for synthetic documentation instructions. ' + guidance, g);
        return;
      }
      if (/^(cancel|stop|never mind|scratch that)$/.test(normalized)) {
        lastOutcome = null;
        say('No new instruction was submitted. ' + (staged ? 'Reject any pending proposal on your dashboard if you no longer want it.' : 'Please speak a new complete instruction.'), g);
        return;
      }
      const intent = await interpret(speech, { signal: abort.signal });
      if (!current(g)) return;
      if (!intent || typeof intent.intent !== 'string') throw new Error('INVALID_INTENT');
      lastOutcome = intent.intent;
      if (!actions.has(intent.intent)) {
        const summary = intent.intent === 'query_status' && readStatus ? await readStatus(callSid) : null;
        say(summary ? summary + ' This is a read-only status report. No approval is required to read it.' : intent.intent === 'query_status' ? 'Workspace status is unavailable. No record was changed.' : format(intent), g);
        return;
      }
      // Recheck after the model returns. The bridge also reauthorizes and validates revision/role.
      if (!await validateCall(callSid)) { if (current(g)) terminate(); return; }
      if (!current(g)) return;
      const result = await stage(callSid, intent);
      if (result?.staged === true && result.executed === false) staged = true;
      if (!current(g)) return;
      if (result?.staged === true && result.executed === false) {
        say('Your instruction is prepared. ' + guidance, g);
      } else {
        say((replies[result?.code] ?? 'The instruction could not be prepared under the current safety rules.') + ' No new record change was authorized by this call.', g);
      }
    } catch {
      say('Intelligence is temporarily unavailable. Check your dashboard for any pending proposal before retrying.', g);
    } finally {
      busy = false; abort = null;
      const next = queued; queued = null;
      if (next && phase === 'ready') await receive(next);
    }
  }
  return { receive, finish, isReady: () => phase === 'ready' };
}
