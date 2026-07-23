const pool = require('../config/database');
const { hashSecret, compareSecret, maskCodeValue } = require('../services/codeService');

function isProtectedAdminCode(codeName) {
  return /^admin(?:-\d{4})?$/i.test(String(codeName || ''));
}

async function listCodes(req, res) {
  try {
    const { code_name } = req.query;
    let query = `SELECT id, code_name, code_value, created_by, created_at, updated_at
                 FROM apprentice_codes`;
    let params = [];

    if (code_name) {
      query += ` WHERE code_name = $1`;
      params = [code_name];
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, params);

    const codes = result.rows.map((row) => ({
      ...row,
      code_value: row.code_value ? maskCodeValue(row.code_value) : null,
    }));

    res.json({ success: true, data: codes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function createCode(req, res) {
  try {
    const { code_name, code_value, created_by } = req.body;

    if (!code_name || !code_value || !created_by) {
      return res.status(400).json({ success: false, error: 'code_name, code_value, and created_by are required' });
    }

    const hashedValue = await hashSecret(code_value);
    const result = await pool.query(
      `INSERT INTO apprentice_codes (code_name, code_value, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING id, code_name, created_by, created_at, updated_at`,
      [code_name, hashedValue, created_by]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error(error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, error: 'code_name already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
}

async function verifyCode(req, res) {
  try {
    const { code_name, code_value } = req.body;

    if (!code_name || !code_value) {
      return res.status(400).json({ success: false, error: 'code_name and code_value are required' });
    }

    const result = await pool.query(
      `SELECT id, code_name, code_value, created_by
       FROM apprentice_codes
       WHERE code_name = $1`,
      [code_name]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'code not found' });
    }

    const isMatch = await compareSecret(code_value, result.rows[0].code_value);

    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'invalid code' });
    }

    res.json({ success: true, data: { id: result.rows[0].id, code_name: result.rows[0].code_name, created_by: result.rows[0].created_by } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function updateCode(req, res) {
  try {
    const { id } = req.params;
    const { code_name, code_value, updated_by } = req.body;

    if ((!code_name && !code_value) || !updated_by) {
      return res.status(400).json({ success: false, error: 'updated_by and at least one of code_name or code_value are required' });
    }

    const fields = [];
    const params = [];
    let idx = 1;

    if (code_name) {
      fields.push(`code_name = $${idx++}`);
      params.push(code_name);
    }
    if (code_value) {
      const hashedValue = await hashSecret(code_value);
      fields.push(`code_value = $${idx++}`);
      params.push(hashedValue);
    }

    fields.push(`updated_at = NOW()`);
    fields.push(`updated_by = $${idx++}`);
    params.push(updated_by);

    params.push(id);

    const result = await pool.query(
      `UPDATE apprentice_codes
       SET ${fields.join(', ')}
       WHERE id = $${idx}
       RETURNING id, code_name, created_by, updated_by, updated_at`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'code not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error(error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, error: 'code_name already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
}

async function deleteCode(req, res) {
  try {
    const { id } = req.params;
    const { code_name } = req.query;

    if (!id && !code_name) {
      return res.status(400).json({ success: false, error: 'id or code_name is required to delete a code' });
    }

    let selectQuery = `SELECT id, code_name FROM apprentice_codes WHERE`;
    let selectParams = [];

    if (code_name) {
      selectQuery += ` code_name = $1`;
      selectParams = [code_name];
    } else {
      selectQuery += ` id = $1`;
      selectParams = [id];
    }

    const existing = await pool.query(selectQuery, selectParams);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'code not found' });
    }

    const codeToDelete = existing.rows[0];
    if (isProtectedAdminCode(codeToDelete.code_name)) {
      return res.status(403).json({ success: false, error: 'Protected admin code cannot be deleted' });
    }

    const deleteQuery = `DELETE FROM apprentice_codes WHERE id = $1 RETURNING id, code_name`;
    const result = await pool.query(deleteQuery, [codeToDelete.id]);

    res.json({ success: true, data: { id: result.rows[0].id, deleted: true, code_name: result.rows[0].code_name } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  listCodes,
  createCode,
  verifyCode,
  updateCode,
  deleteCode,
};
