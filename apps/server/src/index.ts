import { createDatabaseAuthorization } from './twilio/database-authorization.js';
import { WorkspaceAccess } from './auth/workspace-access.js';
import { createAuth } from './auth/auth.js';
import { PostgresLedgerReader } from './repositories/postgres-ledger-reader.js';

import { createDatabasePool } from './database/pool.js';

import { PostgresSessionRepository } from './repositories/postgres-session-repository.js';

import dotenv from 'dotenv';

import { createApplication } from './app.js';

import { simulationEnabled } from './security/simulation-identity.js';

dotenv.config({
  path: '../../.env',
});

dotenv.config();

const port = Number(process.env.PORT || 4000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid server port');
}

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

const { server, io } = createApplication({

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

server.listen(port, '127.0.0.1', () => {
  console.log(`STERILE OS API: http://127.0.0.1:${port}`);

  console.log(`Local simulation: ${simulationEnabled() ? 'enabled' : 'disabled'}`);

  console.log(`Persistence: ${persistenceMode}`);
});

let shuttingDown = false;

function shutdown() {
  if (shuttingDown) return;

  shuttingDown = true;

  io.close(() => {
    void (async () => {
      try {
        if (pool) {
          await pool.end();
        }

        process.exit(0);
      } catch {
        process.exit(1);
      }
    })();
  });

  const deadline = setTimeout(() => {
    process.exit(1);
  }, 10000);

  deadline.unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
