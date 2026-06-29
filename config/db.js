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

// === UPDATED INITIALIZATION BLOCK ===
const initDbTables = async () => {
  try {
    // 1. Verify Users Table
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

    // === TEMPORARILY ADD THIS DROP LINE TO RESET THE TABLE LAYOUT ===
    //await pool.query('DROP TABLE IF EXISTS products CASCADE;');
    // ==============================================================

    // 2. Verify Products Table (Re-creates it with the right columns)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
        stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
        image_url VARCHAR(512),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('[ShopGo DB] Products table verified/checked successfully.');

  } catch (err) {
    console.error('[ShopGo DB] Failed to verify database tables:', err);
  }
};

// Execute the check immediately
initDbTables();
// ===================================

module.exports = {
  query: (text, params) => pool.query(text, params),
};