function bridgeUrl(path) {
  const port = process.env.RENDER === 'true' ? Number(process.env.PORT) : 4000;
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('INVALID_BRIDGE_PORT');
  return `http://127.0.0.1:${port}/internal/twilio/${path}`;
}

export async function redeemTelephoneCode(callSid, code) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    throw new Error('BRIDGE_NOT_CONFIGURED');
  }

  if (
    typeof callSid !== 'string' ||
    !/^CA[a-fA-F0-9]{32}$/.test(callSid) ||
    typeof code !== 'string' ||
    !/^\d{6}$/.test(code)
  ) {
    return false;
  }

  const response = await fetch(
    bridgeUrl('redeem'),
    {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(1500),
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Secret': secret
      },
      body: JSON.stringify({ callSid, code })
    }
  );

  if (response.status === 401) {
    return false;
  }

  if (!response.ok) {
    throw new Error('BRIDGE_UNAVAILABLE');
  }

  const result = await response.json();

  return result.paired === true;
}


export async function validateTelephoneCall(callSid) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret) ||
    typeof callSid !== 'string' ||
    !/^CA[a-fA-F0-9]{32}$/.test(callSid)
  ) {
    return false;
  }

  try {
    const response = await fetch(
      bridgeUrl('validate'),
      {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(1000),
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': secret
        },
        body: JSON.stringify({ callSid })
      }
    );

    if (!response.ok) return false;

    const result = await response.json();

    return result.paired === true;

  } catch {
    return false;
  }
}


export async function submitTelephoneProposal(callSid, intent) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    throw new Error('BRIDGE_NOT_CONFIGURED');
  }

  const response = await fetch(
    bridgeUrl('proposal'),
    {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(1500),
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Secret': secret
      },
      body: JSON.stringify({ callSid, intent })
    }
  );

  if (!response.ok) {
    throw new Error('PROPOSAL_BRIDGE_UNAVAILABLE');
  }

  const result = await response.json();

  if (
    typeof result.staged !== 'boolean' ||
    result.executed !== false
  ) {
    throw new Error('INVALID_BRIDGE_RESPONSE');
  }

  return result;
}

export async function readTelephoneStatus(callSid) {
  const secret = process.env.TWILIO_INTERNAL_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret) || !/^CA[a-fA-F0-9]{32}$/.test(callSid)) {
    throw new Error('STATUS_NOT_AUTHORIZED');
  }
  const response = await fetch(bridgeUrl('status'), {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(1500),
    headers:{'Content-Type':'application/json','X-Internal-Secret':secret},
    body:JSON.stringify({callSid}),
  });
  if (!response.ok) throw new Error('STATUS_UNAVAILABLE');
  const data = await response.json();
  const statuses = new Map([
    ['none','No current implant draft'],['draft','A draft is awaiting verification'],
    ['review_required','The synthetic record requires review'],
    ['pending_confirmation','The synthetic record awaits human confirmation'],
    ['documented','The synthetic record is documented'],
  ]);
  if (!statuses.has(data.draftStatus) || !Number.isSafeInteger(data.pendingRequests) || data.pendingRequests < 0) {
    throw new Error('INVALID_STATUS');
  }
  return statuses.get(data.draftStatus) + '. Pending staff requests: ' + data.pendingRequests + '.';
}
