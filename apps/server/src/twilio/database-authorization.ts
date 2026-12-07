import type pg from 'pg';

import type {
  CallAuthorizationDependencies,
} from './call-authorization.js';

import type {
  WorkspaceAccess,
} from '../auth/workspace-access.js';

export function createDatabaseAuthorization(
  pool: pg.Pool,
  access: WorkspaceAccess,
): CallAuthorizationDependencies {

  return {
    async isSessionActive(
      sessionId: string,
      userId: string,
    ): Promise<boolean> {

      const result = await pool.query(
        `
        SELECT 1
        FROM public."session"
        WHERE "id" = $1
          AND "userId" = $2
          AND "expiresAt" > CURRENT_TIMESTAMP
        LIMIT 1
        `,
        [sessionId, userId],
      );

      return result.rowCount === 1;
    },

    async getMembership(
      workspaceId: string,
      userId: string,
    ) {
      return access.getMembership(
        workspaceId,
        userId,
      );
    },
  };
}
