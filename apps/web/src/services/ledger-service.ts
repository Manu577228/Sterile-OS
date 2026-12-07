import type { LedgerSnapshot } from '@sterile/core';

const api = import.meta.env.VITE_API_URL || '';

export async function fetchLedger(
  sessionId: string,
  signal?: AbortSignal,
): Promise<LedgerSnapshot> {
  const response = await fetch(`${api}/api/workspaces/${encodeURIComponent(sessionId)}/ledger`, {
    signal,
    cache: 'no-store',
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'Unable to retrieve persistent ledger');
  }

  if (
    result.sessionId !== sessionId ||
    !Number.isSafeInteger(result.revision) ||
    result.revision < 0 ||
    !Array.isArray(result.implants) ||
    !Array.isArray(result.staffRequests) ||
    !Array.isArray(result.runs) ||
    !Array.isArray(result.notifications)
  ) {
    throw new Error('Invalid ledger response');
  }

  return result as LedgerSnapshot;
}
