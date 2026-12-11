import { randomUUID } from 'node:crypto';
import { initial } from '@sterile/core';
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

  async createSimulation(sourceId: string, userId: string): Promise<string | null> {
    const id = parseSessionId(sourceId);
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      // Serialize creation per administrator and recheck membership inside the transaction.
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [userId]);
      const members = await client.query<{userId: string; role: WorkspaceRole}>(
        'SELECT user_id AS "userId", role FROM sterile.workspace_memberships WHERE session_id = $1 AND active = TRUE FOR SHARE', [id]);
      if (!members.rows.some(m => m.userId === userId && m.role === 'admin')) {
        await client.query('ROLLBACK');
        return null;
      }
      const recent = await client.query(
        "SELECT 1 FROM sterile.workspace_memberships WHERE user_id = $1 AND role = 'admin' AND created_at > NOW() - INTERVAL '30 seconds' LIMIT 1", [userId]);
      if (recent.rowCount) {
        await client.query('ROLLBACK');
        throw new Error('SIMULATION_RATE_LIMITED');
      }
      const workspaceId = randomUUID();
      await client.query('INSERT INTO sterile.simulation_sessions (id, revision, state) VALUES ($1, 0, $2::jsonb)', [workspaceId, JSON.stringify(initial())]);
      await client.query('INSERT INTO sterile.simulation_runs (session_id, start_revision) VALUES ($1, 0) ON CONFLICT DO NOTHING', [workspaceId]);
      for (const member of members.rows) {
        await client.query('INSERT INTO sterile.workspace_memberships (session_id, user_id, role) VALUES ($1, $2, $3)', [workspaceId, member.userId, member.role]);
      }
      await client.query('COMMIT');
      return workspaceId;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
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
