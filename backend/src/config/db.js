import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool, types } = pkg;

// Return DATE (OID 1082) columns as plain 'YYYY-MM-DD' strings instead of JS
// Date objects. This avoids timezone shifts (e.g. dob appearing a day earlier).
types.setTypeParser(1082, (value) => value);

if (!process.env.DATABASE_URL) {
  // Fail fast with a clear message instead of an obscure connection error later.
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and configure it.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Managed Postgres providers (Render external URLs, Neon, Supabase, Heroku)
  // require SSL. Enable it by setting DATABASE_SSL=true in the environment.
  // Render's *internal* connection string does not need this.
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  // eslint-disable-next-line no-console
  console.error('Unexpected error on idle PostgreSQL client', err);
});

/**
 * Run a parameterized query against the pool.
 * @param {string} text - SQL with $1, $2 ... placeholders
 * @param {Array} [params] - bound values
 */
export const query = (text, params) => pool.query(text, params);

/**
 * Acquire a dedicated client (used for transactions). Caller must release().
 */
export const getClient = () => pool.connect();

export default pool;
