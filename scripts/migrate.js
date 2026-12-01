// Runs the SQL files in migrations/ that haven't run on this database yet, in number order.
//   npm run db:migrate            run the new ones
//   npm run db:migrate -- --status   only list which have run
//
// Each file runs inside a transaction together with the line that records it, so a file
// with an error changes nothing and can be fixed and run again.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pool } from '../src/config/db.js';

const DIR = path.resolve(import.meta.dirname, '../migrations');
const statusOnly = process.argv.includes('--status');

async function main() {
  // IF NOT EXISTS, so this is safe to run every time
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);

  const files = (await fs.readdir(DIR)).filter((name) => name.endsWith('.sql')).sort();
  const { rows } = await pool.query('SELECT name FROM schema_migrations');
  const done = new Set(rows.map((row) => row.name));
  const pending = files.filter((name) => !done.has(name));

  if (statusOnly) {
    for (const name of files) console.log(`${done.has(name) ? 'done   ' : 'pending'}  ${name}`);
    return;
  }

  if (pending.length === 0) {
    console.log('The database is up to date.');
    return;
  }

  for (const name of pending) {
    const sql = await fs.readFile(path.join(DIR, name), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
      await client.query('COMMIT');
      console.log(`Ran ${name}`);
    } catch (err) {
      await client.query('ROLLBACK');
      // Postgres says which line, which is the quickest way to find the mistake
      const where = err.position ? ` (near character ${err.position})` : '';
      throw new Error(`${name} failed${where}: ${err.message}`);
    } finally {
      client.release();
    }
  }
  console.log(`Done. ${pending.length} migration${pending.length === 1 ? '' : 's'} ran.`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
