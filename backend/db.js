const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const { Pool } = require("pg");

// Environment detection:
// Explicit override via DATABASE_TARGET ('neon' | 'render')
// or based on NODE_ENV ('production' -> Render, otherwise -> Neon for testing/dev)
const isProduction = process.env.NODE_ENV === "production" || process.env.DATABASE_TARGET === "render";

const rawConnectionString = isProduction
  ? (process.env.RENDER_DATABASE_URL || process.env.DATABASE_URL)
  : (process.env.NEON_DATABASE_URL || process.env.DATABASE_URL);

if (!rawConnectionString || !rawConnectionString.trim()) {
  throw new Error(
    isProduction
      ? "Production database URL (DATABASE_URL / RENDER_DATABASE_URL) is missing from backend/.env"
      : "Testing/Dev database URL (NEON_DATABASE_URL) is missing from backend/.env"
  );
}

const connectionString = rawConnectionString.trim();
const dbTarget = isProduction ? "Render (Production)" : "Neon (Testing / Development)";

console.log(`[Database] Initializing connection to: ${dbTarget}`);

const pool = new Pool({
  connectionString,
  max: isProduction ? 20 : 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("error", (err) => {
  console.error(`[Database Error] Idle client exception on ${dbTarget}:`, err.message);
});

module.exports = pool;

