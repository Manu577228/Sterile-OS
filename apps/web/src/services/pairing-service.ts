export interface TelephonePairing {
  code: string;
  expiresAt: number;
  expiresIn: number;
}

export async function createTelephonePairing(
  workspaceId: string,
): Promise<TelephonePairing> {
  const response = await fetch(
    `/api/workspaces/${encodeURIComponent(workspaceId)}/twilio/pairing`,
    {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
      },
      body: '{}',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  );

  if (response.status === 429) {
    throw new Error(
      'Please wait 30 seconds before requesting another code.',
    );
  }

  if (!response.ok) {
    throw new Error(
      `Pairing request failed: HTTP ${response.status}`,
    );
  }

  const result = await response.json();

  if (
    typeof result.code !== 'string' ||
    !/^\d{6}$/.test(result.code) ||
    !Number.isFinite(result.expiresAt) ||
    result.expiresAt <= Date.now() ||
    result.expiresIn !== 120
  ) {
    throw new Error('Invalid pairing response.');
  }

  return result;
}


export interface PairingStatus {
  status: 'connected' | 'pending' | 'disconnected';
  expiresAt: number | null;
}

async function pairingRequest(
  workspaceId: string,
  operation: 'status' | 'disconnect',
  signal?: AbortSignal,
): Promise<PairingStatus> {
  const response = await fetch(
    `/api/workspaces/${encodeURIComponent(workspaceId)}/twilio/pairing/${operation}`,
    {
      method: operation === 'status' ? 'GET' : 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(5000)])
        : AbortSignal.timeout(5000),
      ...(operation === 'disconnect'
        ? {
            headers: { 'Content-Type': 'application/json' },
            body: '{}',
          }
        : {}),
    },
  );

  if (!response.ok) {
    throw new Error(`Pairing status unavailable: HTTP ${response.status}`);
  }

  const result = await response.json();

  if (!['connected', 'pending', 'disconnected'].includes(result.status)) {
    throw new Error('Invalid pairing status.');
  }

  return result;
}

export function getPairingStatus(
  workspaceId: string,
  signal?: AbortSignal,
) {
  return pairingRequest(workspaceId, 'status', signal);
}

export function disconnectTelephone(workspaceId: string) {
  return pairingRequest(workspaceId, 'disconnect');
}
