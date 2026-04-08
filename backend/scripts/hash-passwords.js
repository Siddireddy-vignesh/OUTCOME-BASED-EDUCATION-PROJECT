/**
 * One-time migration script: hashes all plaintext passwords in the database.
 *
 * Run ONCE after setting up .env:
 *   node scripts/hash-passwords.js
 *
 * Safe to run multiple times — skips already-hashed rows.
 */

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const bcrypt = require("bcrypt");
const { Pool } = require("pg");

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || "5432"),
});

async function hashPlaintextPasswords() {
  const client = await pool.connect();
  try {
    console.log("🔐 Starting password migration...\n");

    // ── 1. users table ──────────────────────────────────────────────
    const users = await client.query("SELECT id, username, password FROM users");
    let usersUpdated = 0;

    for (const user of users.rows) {
      // bcrypt hashes always start with $2b$ — skip if already hashed
      if (user.password && user.password.startsWith("$2")) {
        console.log(`  ✅ users/${user.username} — already hashed, skipped`);
        continue;
      }
      const hashed = await bcrypt.hash(user.password, 10);
      await client.query("UPDATE users SET password = $1 WHERE id = $2", [hashed, user.id]);
      console.log(`  🔒 users/${user.username} — hashed`);
      usersUpdated++;
    }

    // ── 2. faculty_assignments table ────────────────────────────────
    let facultyUpdated = 0;
    try {
      const faculty = await client.query(
        "SELECT id, faculty_name, password FROM faculty_assignments"
      );

      for (const row of faculty.rows) {
        if (row.password && row.password.startsWith("$2")) {
          console.log(`  ✅ faculty/${row.faculty_name} — already hashed, skipped`);
          continue;
        }
        const hashed = await bcrypt.hash(row.password, 10);
        await client.query(
          "UPDATE faculty_assignments SET password = $1 WHERE id = $2",
          [hashed, row.id]
        );
        console.log(`  🔒 faculty/${row.faculty_name} — hashed`);
        facultyUpdated++;
      }
    } catch (err) {
      if (err.message.includes("does not exist")) {
        console.log("  ℹ️  faculty_assignments table not found — skipping");
      } else {
        throw err;
      }
    }

    console.log(`\n✅ Migration complete.`);
    console.log(`   users updated:   ${usersUpdated}`);
    console.log(`   faculty updated: ${facultyUpdated}`);
  } finally {
    client.release();
    await pool.end();
  }
}

hashPlaintextPasswords().catch((err) => {
  console.error("❌ Migration failed:", err.message);
  process.exit(1);
});
