require("dotenv").config();
const { Pool } = require("pg");
const { compareSecret } = require("./src/services/codeService");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function check() {
  try {
    const result = await pool.query("SELECT * FROM apprentice_codes WHERE code_name LIKE '%jessada%' OR code_name LIKE '%teerawat%';");
    console.log("Codes found:");
    result.rows.forEach(r => {
      console.log(`- ${r.code_name}: ${r.code_value}`);
    });
    
    // Test compare
    if(result.rows.length > 0) {
      const match = await compareSecret("112233", result.rows[0].code_value);
      console.log(`\nTest compare 112233: ${match}`);
    }
  } catch(err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

check();
