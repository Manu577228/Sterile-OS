import { betterAuth } from 'better-auth';
import type pg from 'pg';

export function createAuth(pool: pg.Pool, environment = process.env) {
  const secret = environment.BETTER_AUTH_SECRET;

  const baseURL = environment.BETTER_AUTH_URL;

  if (!secret || secret.length < 32) {
    throw new Error('A secure BETTER_AUTH_SECRET is required');
  }

  if (!baseURL) {
    throw new Error('BETTER_AUTH_URL is required');
  }

  const url = new URL(baseURL);

  const production = environment.NODE_ENV === 'production';

  if (production && url.protocol !== 'https:') {
    throw new Error('Production authentication requires HTTPS');
  }

  return betterAuth({
    appName: 'STERILE OS',

    database: pool,

    secret,

    baseURL: url.origin,

    basePath: '/api/auth',

    trustedOrigins: [url.origin],

    emailAndPassword: {
      enabled: true,

      disableSignUp: true,

      minPasswordLength: 12,

      maxPasswordLength: 128,

      autoSignIn: false,
    },

    session: {
      expiresIn: 60 * 60 * 24,

      updateAge: 60 * 60,

      cookieCache: {
        enabled: false,
      },
    },

    advanced: {
      useSecureCookies: production,
    },
  });
}

export type SterileAuth = ReturnType<typeof createAuth>;
