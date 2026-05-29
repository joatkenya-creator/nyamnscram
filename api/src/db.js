import pg from 'pg';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // allow self-signed in some managed setups; harmless for local docker
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

export const query = (text, params) => pool.query(text, params);

/** Run schema (idempotent) and seed once if the DB is empty. Retries while Postgres boots. */
export async function initDb() {
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
  const seed = readFileSync(join(__dirname, 'seed.sql'), 'utf8');

  for (let attempt = 1; attempt <= 15; attempt++) {
    try {
      await pool.query(schema);
      const { rows } = await pool.query('SELECT count(*)::int AS n FROM categories');
      if (rows[0].n === 0) {
        await pool.query(seed);
        console.log('[db] seeded initial data');
      }
      console.log('[db] ready');
      return;
    } catch (err) {
      if (attempt === 15) throw err;
      console.log(`[db] not ready (${err.code || err.message}), retry ${attempt}/15…`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

export default pool;
