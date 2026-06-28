const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('connect', () => {
  console.log('[ShopGo DB] Database connection pool initialized successfully.');
});

pool.on('error', (err) => {
  console.error('[ShopGo DB] Unexpected error on idle database client:', err);
  process.exit(-1);
});

// === ADD THIS BLOCK HERE ===
const initDbTables = async () => {
  try {
    // 1. REMOVE OR COMMENT OUT THE DROP TABLE LINE:
    // await pool.query(`DROP TABLE IF EXISTS users CASCADE;`);
    
    // 2. MAKE SURE IT USES "IF NOT EXISTS":
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('[ShopGo DB] Users table verified/checked successfully.');
  } catch (err) {
    console.error('[ShopGo DB] Failed to verify users table:', err);
  }
};
// Execute the check immediately
initDbTables();
// ===========================

module.exports = {
  query: (text, params) => pool.query(text, params),
};