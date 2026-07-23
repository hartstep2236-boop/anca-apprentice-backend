require('dotenv').config();
const pool = require('./database');
const { hashSecret } = require('../services/codeService');

async function initializeDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS apprentice_codes (
        id SERIAL PRIMARY KEY,
        code_name TEXT NOT NULL UNIQUE,
        code_value TEXT NOT NULL,
        created_by TEXT NOT NULL,
        updated_by TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS apprentice_profiles (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        profile_password TEXT NOT NULL,
        name TEXT NOT NULL,
        position TEXT NOT NULL,
        year INTEGER NOT NULL,
        department TEXT NOT NULL,
        area TEXT NOT NULL,
        start_date DATE NOT NULL,
        age INTEGER NOT NULL,
        supervisor TEXT NOT NULL,
        photo TEXT,
        bio TEXT,
        skills JSONB DEFAULT '[]',
        files JSONB DEFAULT '[]',
        notes JSONB DEFAULT '[]',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS portal_requests (
        id SERIAL PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        sender TEXT NOT NULL,
        assigned_to TEXT,
        status TEXT NOT NULL DEFAULT 'NON START',
        request_date DATE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS portal_take5 (
        id SERIAL PRIMARY KEY,
        area TEXT NOT NULL,
        task TEXT NOT NULL,
        hazard TEXT NOT NULL,
        risk TEXT NOT NULL DEFAULT 'Low',
        control TEXT NOT NULL DEFAULT '',
        user_name TEXT NOT NULL,
        recorded_date DATE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS portal_five_s (
        id SERIAL PRIMARY KEY,
        area TEXT NOT NULL,
        auditor TEXT NOT NULL,
        scored_by TEXT,
        score INTEGER NOT NULL DEFAULT 0,
        comment TEXT NOT NULL DEFAULT '',
        audit_date DATE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );
    `);

    const adminCodeName = process.env.ADMIN_CODE_NAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const adminCreatedBy = process.env.ADMIN_CREATED_BY || 'system';
    const hashedAdminPassword = await hashSecret(adminPassword);

    await pool.query(
      `INSERT INTO apprentice_codes (code_name, code_value, created_by, updated_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       ON CONFLICT (code_name) DO UPDATE
       SET code_value = EXCLUDED.code_value,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW();`,
      [adminCodeName, hashedAdminPassword, adminCreatedBy, adminCreatedBy]
    );

    console.log(`✅ Database initialized successfully and admin code '${adminCodeName}' is seeded`);
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
}

module.exports = { initializeDatabase }; 
