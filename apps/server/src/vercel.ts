import { bootstrap } from './bootstrap.js';

if (
  process.env.ENABLE_AUTH !== 'true' ||
  process.env.PERSISTENCE_MODE !== 'postgres' ||
  process.env.ENABLE_LOCAL_SIMULATION !== 'false'
) {
  throw new Error('Invalid hosted security configuration');
}

const { app } = bootstrap();

export default app;
