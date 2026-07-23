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

function normalizeRequestPayload(payload = {}) {
  return {
    type: payload.type || 'General',
    title: payload.title || '',
    description: payload.description || '',
    sender: payload.sender || 'Guest',
    assigned_to: payload.assignedTo || payload.assigned_to || '',
    status: payload.status || 'NON START',
    request_date: payload.date || payload.request_date || new Date().toISOString().slice(0, 10),
  };
}

function normalizeTake5Payload(payload = {}) {
  return {
    area: payload.area || '',
    task: payload.task || '',
    hazard: payload.hazard || '',
    risk: payload.risk || 'Low',
    control: payload.control || '',
    user: payload.user || 'Guest',
    recorded_date: payload.date || payload.recorded_date || new Date().toISOString().slice(0, 10),
  };
}

function normalizeFiveSPayload(payload = {}) {
  return {
    area: payload.area || '',
    auditor: payload.auditor || '',
    scored_by: payload.scoredBy || payload.scored_by || '',
    score: Number.isFinite(Number(payload.score)) ? Math.max(0, Math.min(100, Number(payload.score))) : 0,
    comment: payload.comment || '',
    audit_date: payload.date || payload.audit_date || new Date().toISOString().slice(0, 10),
  };
}

async function listRequests(req, res) {
  try {
    const result = await pool.query(`
      SELECT id, type, title, description, sender, assigned_to, status, request_date, created_at, updated_at
      FROM portal_requests
      ORDER BY id DESC
    `);
    res.json({ success: true, data: result.rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      description: row.description,
      sender: row.sender,
      assignedTo: row.assigned_to,
      status: row.status,
      date: row.request_date ? row.request_date.toISOString().slice(0, 10) : row.request_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) });
  } catch (error) {
    console.error('[PORTAL] list requests error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function createRequest(req, res) {
  try {
    const normalized = normalizeRequestPayload(req.body);
    const result = await pool.query(`
      INSERT INTO portal_requests (type, title, description, sender, assigned_to, status, request_date, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING id, type, title, description, sender, assigned_to, status, request_date, created_at, updated_at
    `, [normalized.type, normalized.title, normalized.description, normalized.sender, normalized.assigned_to, normalized.status, normalized.request_date]);
    const row = result.rows[0];
    res.status(201).json({ success: true, data: { id: row.id, type: row.type, title: row.title, description: row.description, sender: row.sender, assignedTo: row.assigned_to, status: row.status, date: row.request_date ? row.request_date.toISOString().slice(0, 10) : row.request_date, createdAt: row.created_at, updatedAt: row.updated_at } });
  } catch (error) {
    console.error('[PORTAL] create request error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function updateRequest(req, res) {
  try {
    const { id } = req.params;
    const normalized = normalizeRequestPayload(req.body);
    const result = await pool.query(`
      UPDATE portal_requests
      SET type = $1, title = $2, description = $3, sender = $4, assigned_to = $5, status = $6, request_date = $7, updated_at = NOW()
      WHERE id = $8
      RETURNING id, type, title, description, sender, assigned_to, status, request_date, created_at, updated_at
    `, [normalized.type, normalized.title, normalized.description, normalized.sender, normalized.assigned_to, normalized.status, normalized.request_date, id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Request not found' });
    const row = result.rows[0];
    res.json({ success: true, data: { id: row.id, type: row.type, title: row.title, description: row.description, sender: row.sender, assignedTo: row.assigned_to, status: row.status, date: row.request_date ? row.request_date.toISOString().slice(0, 10) : row.request_date, createdAt: row.created_at, updatedAt: row.updated_at } });
  } catch (error) {
    console.error('[PORTAL] update request error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function deleteRequest(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM portal_requests WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Request not found' });
    res.json({ success: true, data: { id: Number(id) } });
  } catch (error) {
    console.error('[PORTAL] delete request error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function listTake5(req, res) {
  try {
    const result = await pool.query(`
      SELECT id, area, task, hazard, risk, control, user_name, recorded_date, created_at, updated_at
      FROM portal_take5
      ORDER BY id DESC
    `);
    res.json({ success: true, data: result.rows.map((row) => ({
      id: row.id,
      area: row.area,
      task: row.task,
      hazard: row.hazard,
      risk: row.risk,
      control: row.control,
      user: row.user_name,
      date: row.recorded_date ? row.recorded_date.toISOString().slice(0, 10) : row.recorded_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) });
  } catch (error) {
    console.error('[PORTAL] list take5 error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function createTake5(req, res) {
  try {
    const normalized = normalizeTake5Payload(req.body);
    const result = await pool.query(`
      INSERT INTO portal_take5 (area, task, hazard, risk, control, user_name, recorded_date, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING id, area, task, hazard, risk, control, user_name, recorded_date, created_at, updated_at
    `, [normalized.area, normalized.task, normalized.hazard, normalized.risk, normalized.control, normalized.user, normalized.recorded_date]);
    const row = result.rows[0];
    res.status(201).json({ success: true, data: { id: row.id, area: row.area, task: row.task, hazard: row.hazard, risk: row.risk, control: row.control, user: row.user_name, date: row.recorded_date ? row.recorded_date.toISOString().slice(0, 10) : row.recorded_date, createdAt: row.created_at, updatedAt: row.updated_at } });
  } catch (error) {
    console.error('[PORTAL] create take5 error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function updateTake5(req, res) {
  try {
    const { id } = req.params;
    const normalized = normalizeTake5Payload(req.body);
    const result = await pool.query(`
      UPDATE portal_take5
      SET area = $1, task = $2, hazard = $3, risk = $4, control = $5, user_name = $6, recorded_date = $7, updated_at = NOW()
      WHERE id = $8
      RETURNING id, area, task, hazard, risk, control, user_name, recorded_date, created_at, updated_at
    `, [normalized.area, normalized.task, normalized.hazard, normalized.risk, normalized.control, normalized.user, normalized.recorded_date, id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Take 5 record not found' });
    const row = result.rows[0];
    res.json({ success: true, data: { id: row.id, area: row.area, task: row.task, hazard: row.hazard, risk: row.risk, control: row.control, user: row.user_name, date: row.recorded_date ? row.recorded_date.toISOString().slice(0, 10) : row.recorded_date, createdAt: row.created_at, updatedAt: row.updated_at } });
  } catch (error) {
    console.error('[PORTAL] update take5 error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function deleteTake5(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM portal_take5 WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Take 5 record not found' });
    res.json({ success: true, data: { id: Number(id) } });
  } catch (error) {
    console.error('[PORTAL] delete take5 error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function listFiveS(req, res) {
  try {
    const result = await pool.query(`
      SELECT id, area, auditor, scored_by, score, comment, audit_date, created_at, updated_at
      FROM portal_five_s
      ORDER BY id DESC
    `);
    res.json({ success: true, data: result.rows.map((row) => ({
      id: row.id,
      area: row.area,
      auditor: row.auditor,
      scoredBy: row.scored_by,
      score: row.score,
      comment: row.comment,
      date: row.audit_date ? row.audit_date.toISOString().slice(0, 10) : row.audit_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })) });
  } catch (error) {
    console.error('[PORTAL] list fiveS error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function createFiveS(req, res) {
  try {
    const normalized = normalizeFiveSPayload(req.body);
    const result = await pool.query(`
      INSERT INTO portal_five_s (area, auditor, scored_by, score, comment, audit_date, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING id, area, auditor, scored_by, score, comment, audit_date, created_at, updated_at
    `, [normalized.area, normalized.auditor, normalized.scored_by, normalized.score, normalized.comment, normalized.audit_date]);
    const row = result.rows[0];
    res.status(201).json({ success: true, data: { id: row.id, area: row.area, auditor: row.auditor, scoredBy: row.scored_by, score: row.score, comment: row.comment, date: row.audit_date ? row.audit_date.toISOString().slice(0, 10) : row.audit_date, createdAt: row.created_at, updatedAt: row.updated_at } });
  } catch (error) {
    console.error('[PORTAL] create fiveS error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function updateFiveS(req, res) {
  try {
    const { id } = req.params;
    const normalized = normalizeFiveSPayload(req.body);
    const result = await pool.query(`
      UPDATE portal_five_s
      SET area = $1, auditor = $2, scored_by = $3, score = $4, comment = $5, audit_date = $6, updated_at = NOW()
      WHERE id = $8
      RETURNING id, area, auditor, scored_by, score, comment, audit_date, created_at, updated_at
    `, [normalized.area, normalized.auditor, normalized.scored_by, normalized.score, normalized.comment, normalized.audit_date, id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: '5S audit not found' });
    const row = result.rows[0];
    res.json({ success: true, data: { id: row.id, area: row.area, auditor: row.auditor, scoredBy: row.scored_by, score: row.score, comment: row.comment, date: row.audit_date ? row.audit_date.toISOString().slice(0, 10) : row.audit_date, createdAt: row.created_at, updatedAt: row.updated_at } });
  } catch (error) {
    console.error('[PORTAL] update fiveS error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function deleteFiveS(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM portal_five_s WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: '5S audit not found' });
    res.json({ success: true, data: { id: Number(id) } });
  } catch (error) {
    console.error('[PORTAL] delete fiveS error', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  normalizeRequestPayload,
  normalizeTake5Payload,
  normalizeFiveSPayload,
  listRequests,
  createRequest,
  updateRequest,
  deleteRequest,
  listTake5,
  createTake5,
  updateTake5,
  deleteTake5,
  listFiveS,
  createFiveS,
  updateFiveS,
  deleteFiveS,
};
