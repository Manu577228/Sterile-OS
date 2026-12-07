import pg from 'pg';

export function createDatabasePool(connectionString = process.env.DATABASE_URL): pg.Pool {
  if (!connectionString) {
    throw new Error('DATABASE_URL is required');
  }

  const url = new URL(connectionString);

  if (url.protocol !== 'postgresql:' && url.protocol !== 'postgres:') {
    throw new Error('Invalid PostgreSQL protocol');
  }

  if (url.searchParams.get('sslmode') !== 'verify-full') {
    throw new Error('Strict TLS verification is required');
  }

  const pool = new pg.Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
  });

  pool.on('error', (error) => {
    console.error('Database pool error:', error.name);
  });

  return pool;
}
