import dotenv from 'dotenv';
import pg from 'pg';

import { createHash } from 'node:crypto';

import {
  readdir,
  readFile,
} from 'node:fs/promises';

import {
  fileURLToPath,
} from 'node:url';

dotenv.config({
  path: fileURLToPath(
    new URL('../../../.env', import.meta.url),
  ),
  quiet: true,
});

const connectionString =
  process.env.DATABASE_DIRECT_URL;

if (!connectionString) {
  console.error('DATABASE_DIRECT_URL is required');
  process.exit(1);
}

const databaseUrl = new URL(connectionString);

if (
  databaseUrl.searchParams.get('sslmode')
  !== 'verify-full'
) {
  console.error('Strict TLS configuration required');
  process.exit(1);
}

const migrationDirectory = new URL(
  '../db/migrations/',
  import.meta.url,
);

const client = new pg.Client({
  connectionString,
  connectionTimeoutMillis: 15000,
});

let connected = false;
let inTransaction = false;

function checksum(source) {
  return createHash('sha256')
    .update(source)
    .digest('hex');
}

try {
  await client.connect();

  connected = true;

  await client.query('BEGIN');
  inTransaction = true;

  // Serialize all migrations for this application.
  await client.query(
    'SELECT pg_advisory_xact_lock($1)',
    [7310042],
  );

  await client.query(`
    CREATE SCHEMA IF NOT EXISTS sterile;

    CREATE TABLE IF NOT EXISTS sterile.schema_migrations (
      filename TEXT PRIMARY KEY,
      checksum TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = (
    await readdir(migrationDirectory)
  )
    .filter((file) =>
      /^\d{3}_[a-z0-9_]+\.sql$/.test(file),
    )
    .sort();

  const existing = await client.query(`
    SELECT filename, checksum
    FROM sterile.schema_migrations
    ORDER BY filename
  `);

  const applied = new Map(
    existing.rows.map((row) => [
      row.filename,
      row.checksum,
    ]),
  );

  for (const filename of applied.keys()) {
    if (!files.includes(filename)) {
      throw new Error(
        `Missing historical migration: ${filename}`,
      );
    }
  }

  let count = 0;

  console.log('\nSTERILE OS / DATABASE MIGRATIONS\n');

  for (const filename of files) {
    const source = await readFile(
      new URL(filename, migrationDirectory),
      'utf8',
    );

    const hash = checksum(source);

    if (applied.has(filename)) {
      if (applied.get(filename) !== hash) {
        throw new Error(
          `Historical migration modified: ${filename}`,
        );
      }

      console.log(`SKIP  ${filename}`);
      continue;
    }

    const latest = existing.rows.at(-1)?.filename;

    if (latest && filename < latest) {
      throw new Error(
        `Out-of-order migration: ${filename}`,
      );
    }

    console.log(`APPLY ${filename}`);

    await client.query(source);

    await client.query(`
      INSERT INTO sterile.schema_migrations
        (filename, checksum)
      VALUES ($1, $2)
    `, [filename, hash]);

    count++;
  }

  await client.query('COMMIT');

  inTransaction = false;

  console.log(
    `\nSUCCESS: ${count} new migration(s) applied.`,
  );

} catch (error) {
  if (inTransaction) {
    await client.query('ROLLBACK')
      .catch(() => {});
  }

  console.error('\nFAILED: Migration aborted.');

  console.error({
    name: error.name,
    code: error.code ?? 'MIGRATION_ERROR',
  });

  process.exitCode = 1;

} finally {
  if (connected) {
    await client.end();
  }
}
