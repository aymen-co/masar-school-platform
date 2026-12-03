// Central configuration. Values come from the environment; a local .env file
// is loaded by the npm scripts (see .env.example). Never commit real secrets.

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  // ':memory:' is used by the test suite.
  dbPath: process.env.DATABASE_PATH || path.join(here, 'data', 'masar.db'),
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
};

if (!config.jwtSecret) {
  if (config.env === 'production') {
    throw new Error('JWT_SECRET must be set in production. See .env.example.');
  }
  // Development-only fallback so the demo runs out of the box.
  config.jwtSecret = 'development-only-insecure-secret';
  console.warn('[config] JWT_SECRET is not set; using an insecure development fallback.');
}
