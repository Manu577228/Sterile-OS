import dotenv from 'dotenv';
import pg from 'pg';
import { TLSSocket } from 'node:tls';
import { fileURLToPath } from 'node:url';

dotenv.config({
  path: fileURLToPath(
    new URL('../../../.env', import.meta.url),
  ),
  quiet: true,
});

async function verify(label, variable) {
  const connectionString = process.env[variable];

  if (!connectionString) {
    console.error(`${label}: Missing configuration`);
    return false;
  }

  let client;

  try {
    const url = new URL(connectionString);

    if (url.searchParams.get('sslmode') !== 'verify-full') {
      throw new Error('Strict TLS verification required');
    }

    client = new pg.Client({
      connectionString,
      connectionTimeoutMillis: 15000,
    });

    const start = performance.now();

    await client.connect();

    const socket = client.connection.stream;

    const encrypted =
      socket instanceof TLSSocket &&
      socket.encrypted === true;

    const certificateVerified =
      encrypted &&
      socket.authorized === true;

    const result = await client.query(`
      SELECT
        current_database() AS database,
        current_setting('server_version') AS version
    `);

    console.log(`\n${label}`);

    console.log({
      connected: true,
      database: result.rows[0].database,
      postgresVersion: result.rows[0].version,
      sslMode: 'verify-full',
      tlsEnabled: encrypted,
      certificateVerified,
      tlsProtocol: encrypted
        ? socket.getProtocol()
        : null,
      latencyMs: Math.round(
        performance.now() - start
      ),
    });

    return encrypted && certificateVerified;

  } catch (error) {
    console.error(`${label}: Verification failed`);

    console.error({
      name: error.name,
      code: error.code ?? 'UNKNOWN',
    });

    return false;

  } finally {
    if (client) await client.end();
  }
}

console.log('\nSTERILE OS / NEON SECURE CONNECTIVITY');

const pooled = await verify(
  'POOLED CONNECTION',
  'DATABASE_URL',
);

const direct = await verify(
  'DIRECT CONNECTION',
  'DATABASE_DIRECT_URL',
);

if (pooled && direct) {
  console.log('\nSUCCESS: Both secure Neon connections verified.');
} else {
  console.error('\nFAILED: Secure database verification incomplete.');
  process.exitCode = 1;
}
