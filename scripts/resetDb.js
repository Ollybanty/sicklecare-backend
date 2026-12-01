// Deletes every table and all data, then runs every migration again. For your laptop only:
// handy after changing a migration that has already run there.
//   npm run db:reset
import { execFileSync } from 'node:child_process';
import { env } from '../src/config/env.js';
import { pool } from '../src/config/db.js';

if (env.isProduction) {
  console.error('db:reset is refused when NODE_ENV=production.');
  process.exit(1);
}

try {
  // The public schema holds all our tables. Dropping it with CASCADE removes them all,
  // together with their indexes, triggers and data.
  await pool.query('DROP SCHEMA public CASCADE');
  await pool.query('CREATE SCHEMA public');
  console.log('All tables deleted.');
} finally {
  await pool.end();
}

execFileSync(process.execPath, [new URL('./migrate.js', import.meta.url).pathname], {
  stdio: 'inherit',
});
