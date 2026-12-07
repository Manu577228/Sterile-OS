import dotenv from 'dotenv';
import pg from 'pg';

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

const pool = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
    })
  : null;

const { server, io } = createApplication({
  origin: process.env.WEB_ORIGIN || 'http://localhost:5173',

  databaseProbe: pool ? () => pool.query('select 1') : undefined,
});

server.listen(port, '127.0.0.1', () => {
  console.log(`STERILE OS API: http://127.0.0.1:${port}`);

  console.log(`Local simulation: ${simulationEnabled() ? 'enabled' : 'disabled'}`);

  console.log('Persistence: in-memory');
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
