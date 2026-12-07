export interface ProposalMetadata {
  id: string;
  createdAt: number;
  expiresAt: number;
  expectedVersion: number;
}

export interface ApprovalResult {
  proposalId: string;
  status: 'approved' | 'rejected';
  executed: boolean;
  replayed?: boolean;
  state?: unknown;
}

export async function resolveProposal(
  workspaceId: string,
  proposalId: string,
  operation: 'approve' | 'reject',
): Promise<ApprovalResult> {
  const response = await fetch(
    `/api/workspaces/${encodeURIComponent(workspaceId)}/ai/${operation}`,
    {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ proposalId }),
      signal: AbortSignal.timeout(25000),
    },
  );

  const raw = await response.text();

  let result;

  try {
    result = JSON.parse(raw);
  } catch {
    throw new Error(
      `HTTP ${response.status}: Server returned a non-JSON response.`,
    );
  }

  if (!response.ok) {
    const detail =
      result?.error?.message ??
      result?.message ??
      (typeof result?.error === 'string'
        ? result.error
        : null) ??
      'Unknown server error';

    const code =
      result?.error?.code ??
      result?.code ??
      'UNKNOWN';

    console.error('[Approval API]', {
      status: response.status,
      code,
      detail,
    });

    throw new Error(
      `HTTP ${response.status} | ${code} | ${detail}`,
    );
  }

  const expectedStatus = operation === 'approve' ? 'approved' : 'rejected';

  if (
    result.proposalId !== proposalId ||
    result.status !== expectedStatus ||
    result.executed !== (operation === 'approve')
  ) {
    throw new Error('Unexpected approval response.');
  }

  return result;
}
