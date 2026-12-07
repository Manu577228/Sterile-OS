import { createDatabaseAuthorization } from './twilio/database-authorization.js';
import { WorkspaceAccess } from './auth/workspace-access.js';
import { createAuth } from './auth/auth.js';
import { PostgresLedgerReader } from './repositories/postgres-ledger-reader.js';

import { createDatabasePool } from './database/pool.js';

import { PostgresSessionRepository } from './repositories/postgres-session-repository.js';



import { createApplication } from './app.js';

export function bootstrap() {
  const persistenceMode = process.env.PERSISTENCE_MODE ?? 'memory';

  if (persistenceMode !== 'memory' && persistenceMode !== 'postgres') {
    throw new Error('Invalid persistence mode');
  }

  if (persistenceMode === 'postgres' && !process.env.DATABASE_URL) {
    throw new Error('PostgreSQL mode requires DATABASE_URL');
  }

  const pool = process.env.DATABASE_URL ? createDatabasePool() : null;

  const persistentRepository =
    persistenceMode === 'postgres' && pool ? new PostgresSessionRepository(pool) : undefined;

  const application = createApplication({

    // DATABASE_TELEPHONE_AUTH_V1
    telephoneAuthorization:
      process.env.ENABLE_AUTH === 'true' && pool
        ? createDatabaseAuthorization(
            pool,
            new WorkspaceAccess(pool)
          )
        : undefined,

    workspaceAccess:
      process.env.ENABLE_AUTH === 'true' && pool ? new WorkspaceAccess(pool) : undefined,

    auth:
      process.env.ENABLE_AUTH === 'true'
        ? createAuth(
            pool ??
              (() => {
                throw new Error('Authentication requires PostgreSQL');
              })(),
          )
        : undefined,

    ledgerReader: persistenceMode === 'postgres' && pool ? new PostgresLedgerReader(pool) : undefined,

    persistentRepository,
    origin: process.env.WEB_ORIGIN || 'http://localhost:5173',

    databaseProbe: pool ? () => pool.query('select 1') : undefined,
  });

  return { ...application, pool, persistenceMode };
}
