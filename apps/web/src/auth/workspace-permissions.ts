import type { WorkspaceRole } from './workspace-service';
import type { WorkspaceCommand } from './workspace-transactions';

const permissions: Record<WorkspaceRole, readonly WorkspaceCommand[]> = {
  surgeon: ['capture', 'correct', 'verify', 'confirm', 'dispatch'],
  nurse: ['acknowledge'],
  admin: ['reset'],
  observer: [],
};

export function canExecuteCommand(
  role: WorkspaceRole | undefined,
  command: WorkspaceCommand,
): boolean {
  return role ? permissions[role].includes(command) : false;
}
