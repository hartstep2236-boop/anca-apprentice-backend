const pool = require('../config/database');

function parseJsonField(value) {
  if (value === null || value === undefined) return [];
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch (err) {
      return [];
    }
  }
  return value;
}

async function listApprentices(req, res) {
  try {
    const result = await pool.query(
      `SELECT id,
              username,
              profile_password,
              name,
              position,
              year,
              department,
              area,
              start_date,
              age,
              supervisor,
              photo,
              bio,
              skills,
              files,
              notes,
              created_at,
              updated_at
       FROM apprentice_profiles
       ORDER BY id ASC`
    );

    const apprentices = result.rows.map((row) => ({
      id: row.id,
      username: row.username,
      profilePassword: row.profile_password,
      name: row.name,
      position: row.position,
      year: row.year,
      department: row.department,
      area: row.area,
      startDate: row.start_date ? row.start_date.toISOString().slice(0, 10) : null,
      age: row.age,
      supervisor: row.supervisor,
      photo: row.photo,
      bio: row.bio,
      skills: parseJsonField(row.skills),
      files: parseJsonField(row.files),
      notes: parseJsonField(row.notes),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    res.json({ success: true, data: apprentices });
  } catch (error) {
    console.error('[APPRENTICE] list error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function createApprentice(req, res) {
  try {
    const {
      username,
      profilePassword,
      name,
      position,
      year,
      department,
      area,
      startDate,
      age,
      supervisor,
      photo,
      bio,
      skills,
      files,
      notes,
    } = req.body;

    if (!username || !name || !position || !year || !department || !area || !startDate || !age || !supervisor) {
      return res.status(400).json({ success: false, error: 'Missing required apprentice fields' });
    }

    const result = await pool.query(
      `INSERT INTO apprentice_profiles
       (username, profile_password, name, position, year, department, area, start_date, age, supervisor, photo, bio, skills, files, notes, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
       RETURNING id, username, profile_password, name, position, year, department, area, start_date, age, supervisor, photo, bio, skills, files, notes, created_at, updated_at`,
      [
        username,
        profilePassword || '1234',
        name,
        position,
        year,
        department,
        area,
        startDate,
        age,
        supervisor,
        photo || '',
        bio || '',
        JSON.stringify(skills || []),
        JSON.stringify(files || []),
        JSON.stringify(notes || []),
      ]
    );

    const row = result.rows[0];
    const apprentice = {
      id: row.id,
      username: row.username,
      profilePassword: row.profile_password,
      name: row.name,
      position: row.position,
      year: row.year,
      department: row.department,
      area: row.area,
      startDate: row.start_date ? row.start_date.toISOString().slice(0, 10) : null,
      age: row.age,
      supervisor: row.supervisor,
      photo: row.photo,
      bio: row.bio,
      skills: parseJsonField(row.skills),
      files: parseJsonField(row.files),
      notes: parseJsonField(row.notes),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    res.status(201).json({ success: true, data: apprentice });
  } catch (error) {
    console.error('[APPRENTICE] create error', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, error: 'username already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
}

async function updateApprentice(req, res) {
  try {
    const { id } = req.params;
    const {
      username,
      profilePassword,
      name,
      position,
      year,
      department,
      area,
      startDate,
      age,
      supervisor,
      photo,
      bio,
      skills,
      files,
      notes,
    } = req.body;

    if (!username || !name || !position || !year || !department || !area || !startDate || !age || !supervisor) {
      return res.status(400).json({ success: false, error: 'Missing required apprentice fields' });
    }

    const result = await pool.query(
      `UPDATE apprentice_profiles
       SET username = $1,
           profile_password = $2,
           name = $3,
           position = $4,
           year = $5,
           department = $6,
           area = $7,
           start_date = $8,
           age = $9,
           supervisor = $10,
           photo = $11,
           bio = $12,
           skills = $13,
           files = $14,
           notes = $15,
           updated_at = NOW()
       WHERE id = $16
       RETURNING id, username, profile_password, name, position, year, department, area, start_date, age, supervisor, photo, bio, skills, files, notes, created_at, updated_at`,
      [
        username,
        profilePassword || '1234',
        name,
        position,
        year,
        department,
        area,
        startDate,
        age,
        supervisor,
        photo || '',
        bio || '',
        JSON.stringify(skills || []),
        JSON.stringify(files || []),
        JSON.stringify(notes || []),
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Apprentice not found' });
    }

    const row = result.rows[0];
    const apprentice = {
      id: row.id,
      username: row.username,
      profilePassword: row.profile_password,
      name: row.name,
      position: row.position,
      year: row.year,
      department: row.department,
      area: row.area,
      startDate: row.start_date ? row.start_date.toISOString().slice(0, 10) : null,
      age: row.age,
      supervisor: row.supervisor,
      photo: row.photo,
      bio: row.bio,
      skills: parseJsonField(row.skills),
      files: parseJsonField(row.files),
      notes: parseJsonField(row.notes),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    res.json({ success: true, data: apprentice });
  } catch (error) {
    console.error('[APPRENTICE] update error', error);
    if (error.code === '23505') {
      return res.status(409).json({ success: false, error: 'username already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
}

async function deleteApprentice(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `DELETE FROM apprentice_profiles WHERE id = $1 RETURNING id, username`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Apprentice not found' });
    }

    res.json({ success: true, data: { id: result.rows[0].id, username: result.rows[0].username } });
  } catch (error) {
    console.error('[APPRENTICE] delete error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  listApprentices,
  createApprentice,
  updateApprentice,
  deleteApprentice,
};
