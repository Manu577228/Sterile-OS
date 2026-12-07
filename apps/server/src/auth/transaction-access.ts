import type pg from 'pg';
import type { Actor } from '@sterile/core';

export async function lockWorkspaceActor(
  client: pg.PoolClient,
  sessionId: string,
  userId: string,
): Promise<Actor | null> {
  const result = await client.query(
    `
    SELECT role
    FROM sterile.workspace_memberships
    WHERE session_id = $1
      AND user_id = $2
      AND active = TRUE
    FOR SHARE
    `,
    [sessionId, userId],
  );

  const role = result.rows[0]?.role;

  if (role !== 'surgeon' && role !== 'nurse' && role !== 'admin' && role !== 'observer') {
    return null;
  }

  return {
    id: userId,
    role,
  };
}
