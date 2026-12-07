import dotenv from 'dotenv';

import { bootstrap } from './bootstrap.js';
import { simulationEnabled } from './security/simulation-identity.js';

dotenv.config({
  path: '../../.env',
});

dotenv.config();

const port = Number(process.env.PORT || 4000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid server port');
}

const { server, io, pool, persistenceMode } = bootstrap();

server.listen(
  port,
  process.env.RENDER === 'true' ? '0.0.0.0' : '127.0.0.1', () => {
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
