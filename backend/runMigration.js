const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const fs = require("fs");
const { Pool } = require("pg");

async function runMigration() {
  const connectionString = process.env.NEON_DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "NEON_DATABASE_URL is missing from backend/.env"
    );
  }

  if (!connectionString.includes("neon.tech")) {
    throw new Error(
      "Safety check failed: expected a Neon connection URL. No migration was run."
    );
  }

  const pool = new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  const migrations = [
    "add_email_verification.sql",
    "add_organization_memberships.sql",
    "003_merit_core_proof_schema.sql",
    "004_product_pivot_schema.sql",
    "005_drop_legacy_jobboard_tables.sql",
    "006_phase1_scope_alignment.sql",
    "007_claim_verification_and_deletion_audit.sql",
    "008_login_verification_code.sql",
    "009_signup_verification_code.sql",
  ];

  try {
    const identity = await pool.query(`
      SELECT current_database() AS database_name,
             current_user AS database_user,
             inet_server_addr()::text AS server_address;
    `);

    console.log("Migration target:");
    console.table(identity.rows);

    console.log(
      "Confirm this is your Neon development database before proceeding."
    );

    for (const migration of migrations) {
      const migrationPath = path.join(
        __dirname,
        "migrations",
        migration
      );

      const sql = fs.readFileSync(migrationPath, "utf8");

      await pool.query(sql);
      console.log(`${migration} completed successfully.`);
    }
  } finally {
    await pool.end();
  }
}

runMigration().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
});
