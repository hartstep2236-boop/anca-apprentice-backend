const express = require('express');
const router = express.Router();
const {
  listCodes,
  createCode,
  verifyCode,
  updateCode,
  deleteCode,
} = require('../controllers/codeController');

router.get('/codes', listCodes);
router.post('/codes', createCode);
router.post('/codes/verify', verifyCode);
router.put('/codes/:id', updateCode);
router.delete('/codes/:id', deleteCode);
router.delete('/codes', deleteCode);

module.exports = router;
