const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeRequestPayload,
  normalizeTake5Payload,
  normalizeFiveSPayload,
} = require('../src/controllers/portalController');

test('normalizeRequestPayload maps form values to database-safe fields', () => {
  const payload = normalizeRequestPayload({
    type: 'Training',
    title: 'Need PLC',
    description: 'Learn PLC basics',
    assignedTo: 'Admin',
    sender: 'Jessada',
    status: 'IN PROGRESS',
    date: '2026-06-15',
  });

  assert.equal(payload.type, 'Training');
  assert.equal(payload.title, 'Need PLC');
  assert.equal(payload.description, 'Learn PLC basics');
  assert.equal(payload.assigned_to, 'Admin');
  assert.equal(payload.sender, 'Jessada');
  assert.equal(payload.status, 'IN PROGRESS');
  assert.equal(payload.request_date, '2026-06-15');
});

test('normalizeTake5Payload and normalizeFiveSPayload apply defaults', () => {
  const take5 = normalizeTake5Payload({ area: 'Assembly', task: 'Inspect', hazard: 'Risk' });
  const fiveS = normalizeFiveSPayload({ area: 'Area A', score: 88, auditor: 'Admin' });

  assert.equal(take5.area, 'Assembly');
  assert.equal(take5.task, 'Inspect');
  assert.equal(take5.hazard, 'Risk');
  assert.equal(take5.risk, 'Low');
  assert.equal(take5.control, '');
  assert.equal(fiveS.area, 'Area A');
  assert.equal(fiveS.score, 88);
  assert.equal(fiveS.auditor, 'Admin');
  assert.equal(fiveS.scored_by, '');
  assert.equal(fiveS.comment, '');
});
