import pg from 'pg';
import { env } from './env.js';

const { Pool, types } = pg;

// By default pg turns some Postgres types into awkward JavaScript values. These fix the three
// that bite most often. The numbers are Postgres's own ids for each type.
//   DATE (1082): kept as the text '2026-12-01'. Otherwise it becomes a Date at local midnight,
//   which can show up as the day before once it's turned into JSON.
types.setTypeParser(1082, (value) => value);
//   NUMERIC (1700): e.g. temperature 38.5. pg returns a string to avoid losing precision,
//   which doesn't matter for our values, so we use a normal number.
types.setTypeParser(1700, (value) => Number(value));
//   BIGINT (20): what COUNT(*) returns. Our counts are small, so a number is safe.
types.setTypeParser(20, (value) => Number(value));

// A pool keeps a few connections open and lends one to each query, instead of connecting
// every time. Ten is plenty for this app.
export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseSsl ? { rejectUnauthorized: false } : false,
  max: 10,
});

// Run one SQL statement. Always pass values as params, never inside the SQL text:
//   query('SELECT * FROM users WHERE email = $1', [email])
// pg sends them separately, which is what stops SQL injection.
export function query(text, params) {
  return pool.query(text, params);
}

// For several statements that must all succeed or all be undone, e.g. creating a user and
// their profile together. Use the client it gives you, not query(), inside the function:
//   await withTransaction(async (client) => {
//     const { rows } = await client.query('INSERT INTO users ... RETURNING id', [...]);
//     await client.query('INSERT INTO profiles ...', [rows[0].id, ...]);
//   });
export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    // Always hand the connection back, or the pool runs out
    client.release();
  }
}

// Called once at startup, so a wrong DATABASE_URL fails straight away
export async function connectDB() {
  const { rows } = await pool.query('SELECT current_database() AS name');
  console.log(`PostgreSQL connected: ${rows[0].name}`);
}
