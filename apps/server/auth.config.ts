import dotenv from 'dotenv';
import pg from 'pg';

import { fileURLToPath } from 'node:url';

import { createAuth } from './src/auth/auth.js';

dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
  quiet: true,
});

const connectionString = process.env.DATABASE_DIRECT_URL;

if (!connectionString || new URL(connectionString).searchParams.get('sslmode') !== 'verify-full') {
  throw new Error('Secure direct database connection required');
}

const pool = new pg.Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 1000,
  allowExitOnIdle: true,
});

export const auth = createAuth(pool);
