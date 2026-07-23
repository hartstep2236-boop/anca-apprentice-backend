const express = require('express');
const router = express.Router();
const {
  listApprentices,
  createApprentice,
  updateApprentice,
  deleteApprentice,
} = require('../controllers/apprenticeController');

router.get('/apprentices', listApprentices);
router.post('/apprentices', createApprentice);
router.put('/apprentices/:id', updateApprentice);
router.delete('/apprentices/:id', deleteApprentice);

module.exports = router;
