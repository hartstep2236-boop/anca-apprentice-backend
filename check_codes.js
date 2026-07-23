require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function checkCodes() {
  try {
    const result = await pool.query("SELECT * FROM apprentice_codes ORDER BY created_at DESC;");
    console.log("\n📊 apprentice_codes table contents:");
    console.log(JSON.stringify(result.rows, null, 2));
    
    if (result.rows.length === 0) {
      console.log("\n⚠️  ตารางว่างเปล่า - ไม่มีรหัสใดๆ");
    } else {
      console.log(`\n✅ มี ${result.rows.length} รหัส ใน database`);
    }
  } catch (err) {
    console.error("❌ Database error:", err.message);
  } finally {
    await pool.end();
  }
}

checkCodes();
