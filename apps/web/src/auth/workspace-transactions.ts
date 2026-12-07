import type { State } from '@sterile/core';

export type WorkspaceCommand =
  'capture' | 'correct' | 'verify' | 'confirm' | 'dispatch' | 'acknowledge' | 'reset';

export class WorkspaceRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'WorkspaceRequestError';
  }
}

async function readResponse(response: Response): Promise<State> {
  if (!response.ok) {
    const messages: Record<number, string> = {
      401: 'Your session has expired.',
      403: 'Your workspace role does not permit this operation.',
      409: 'Workspace state changed. Refresh and retry.',
      429: 'Too many requests. Try again shortly.',
    };

    throw new WorkspaceRequestError(
      response.status,
      messages[response.status] ?? 'Workspace operation failed.',
    );
  }

  const state = await response.json();

  if (
    !state ||
    !Number.isSafeInteger(state.revision) ||
    state.revision < 0 ||
    !Array.isArray(state.events)
  ) {
    throw new Error('Invalid workspace state.');
  }

  return state;
}

export async function readWorkspaceState(
  workspaceId: string,
  signal?: AbortSignal,
): Promise<State> {
  const response = await fetch(`/api/workspaces/${encodeURIComponent(workspaceId)}`, {
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
  });

  return readResponse(response);
}

export async function executeWorkspaceCommand(
  workspaceId: string,
  type: WorkspaceCommand,
  expectedVersion: number,
  requestKey: string,
  signal?: AbortSignal,
): Promise<State> {
  const response = await fetch(`/api/workspaces/${encodeURIComponent(workspaceId)}/commands`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': requestKey,
    },
    body: JSON.stringify({
      type,
      expectedVersion,
    }),
    signal,
  });

  return readResponse(response);
}
