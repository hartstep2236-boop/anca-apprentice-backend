const pool = require('../config/database');
const { compareSecret } = require('../services/codeService');

function adminCodeNamePattern(codeName) {
  return /^admin(?:-\d{4})?$/i.test(String(codeName || ''));
}

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'username and password are required' });
    }

    const currentYear = new Date().getFullYear();
    const candidateCodeNames = [`${username}-${currentYear}`];
    if (username.toLowerCase() === 'admin') {
      candidateCodeNames.unshift('admin');
    }

    const result = await pool.query(
      `SELECT id, code_name, code_value FROM apprentice_codes WHERE code_name = ANY($1::text[]) LIMIT 1`,
      [candidateCodeNames]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }

    const code = result.rows[0];
    const isValidPassword = await compareSecret(password, code.code_value);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }

    const role = adminCodeNamePattern(code.code_name) ? 'admin' : 'user';
    const displayName = role === 'admin' ? 'Admin' : username.charAt(0).toUpperCase() + username.slice(1);

    res.json({
      success: true,
      data: {
        username,
        role,
        name: displayName,
        apprenticeId: null
      }
    });
  } catch (error) {
    console.error('[AUTH] Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = { login };
