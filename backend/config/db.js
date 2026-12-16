import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const query = (text, params = []) => pool.query(text, params);

const connectDB = async () => {
  await pool.query('SELECT 1');
  console.log('PostgreSQL (Neon DB) connected');
};

export { pool, query, connectDB };
export default pool;
