export type WorkspaceRole = 'surgeon' | 'nurse' | 'admin' | 'observer';

export interface AuthenticatedWorkspace {
  id: string;
  role: WorkspaceRole;
}

function isWorkspace(value: unknown): value is AuthenticatedWorkspace {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.id) &&
    (item.role === 'surgeon' ||
      item.role === 'nurse' ||
      item.role === 'admin' ||
      item.role === 'observer')
  );
}

export async function fetchWorkspaces(signal?: AbortSignal): Promise<AuthenticatedWorkspace[]> {
  const response = await fetch('/api/workspaces', {
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
  });

  if (response.status === 401) {
    throw new Error('Authentication required');
  }

  if (!response.ok) {
    throw new Error('Workspace access unavailable');
  }

  const result = await response.json();

  if (!Array.isArray(result.workspaces) || !result.workspaces.every(isWorkspace)) {
    throw new Error('Invalid workspace response');
  }

  return result.workspaces;
}
