#!/usr/bin/env node
/**
 * Prints SQL that seeds the single admin row (aqpf_admin, id = 1).
 *
 * Usage:
 *   ADMIN_USERNAME=ameerqasim115@gmail.com ADMIN_PASSWORD='...' \
 *     node scripts/seed-admin.mjs > /tmp/admin.sql
 *   npx wrangler d1 execute portfolio10-db --local  --file=/tmp/admin.sql
 *   npx wrangler d1 execute portfolio10-db --remote --file=/tmp/admin.sql
 *
 * The password is read ONLY from the environment. This script prints a
 * PBKDF2-SHA256 hash + salt (base64, separate columns, matching the Worker);
 * the plaintext password is never written to any file or printed.
 * Re-running replaces the admin row (id = 1), i.e. it resets the password.
 */
import { pbkdf2Sync, randomBytes } from 'node:crypto';

const username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';

if (!username) {
  console.error('ERROR: ADMIN_USERNAME env var is required.');
  process.exit(1);
}
if (!password || password.length < 8) {
  console.error('ERROR: ADMIN_PASSWORD env var is required (min 8 characters).');
  process.exit(1);
}

const ITERATIONS = 100_000; // must match PBKDF2_ITERATIONS in worker/src/index.ts
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');

const esc = (s) => s.replace(/'/g, "''");

console.log(
  `INSERT OR REPLACE INTO aqpf_admin (id, username, password_hash, salt) VALUES ` +
    `(1, '${esc(username)}', '${hash.toString('base64')}', '${salt.toString('base64')}');`,
);
