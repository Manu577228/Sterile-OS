import type pg from 'pg';

import type { Actor } from '@sterile/core';

import { parseSessionId } from '../security/session-id.js';

export type WorkspaceRole = 'surgeon' | 'nurse' | 'admin' | 'observer';

export interface WorkspaceMembership {
  id: string;
  sessionId: string;
  userId: string;
  role: WorkspaceRole;
  active: boolean;
}

function isWorkspaceRole(value: unknown): value is WorkspaceRole {
  return value === 'surgeon' || value === 'nurse' || value === 'admin' || value === 'observer';
}

export class WorkspaceAccess {
  constructor(private readonly pool: pg.Pool) {}

  async getMembership(sessionId: string, userId: string): Promise<WorkspaceMembership | null> {
    const id = parseSessionId(sessionId);

    if (typeof userId !== 'string' || userId.trim().length === 0 || userId.length > 128) {
      return null;
    }

    const result = await this.pool.query<WorkspaceMembership>(
      `
        SELECT
          id,
          session_id AS "sessionId",
          user_id AS "userId",
          role,
          active
        FROM sterile.workspace_memberships
        WHERE session_id = $1
          AND user_id = $2
          AND active = TRUE
        `,
      [id, userId],
    );

    const membership = result.rows[0];

    if (!membership || !isWorkspaceRole(membership.role) || membership.active !== true) {
      return null;
    }

    return membership;
  }

  async listMemberships(userId: string): Promise<WorkspaceMembership[]> {
    if (typeof userId !== 'string' || userId.trim().length === 0 || userId.length > 128) {
      return [];
    }

    const result = await this.pool.query<WorkspaceMembership>(
      `
      SELECT
        id,
        session_id AS "sessionId",
        user_id AS "userId",
        role,
        active
      FROM sterile.workspace_memberships
      WHERE user_id = $1
        AND active = TRUE
      ORDER BY created_at DESC, id
      LIMIT 100
      `,
      [userId],
    );

    return result.rows.filter(
      (membership) => membership.active === true && isWorkspaceRole(membership.role),
    );
  }

  async resolveActor(sessionId: string, userId: string): Promise<Actor | null> {
    const membership = await this.getMembership(sessionId, userId);

    if (!membership) {
      return null;
    }

    return {
      id: membership.userId,
      role: membership.role,
    };
  }
}
