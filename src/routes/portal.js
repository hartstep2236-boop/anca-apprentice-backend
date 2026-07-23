const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/portalController');

router.get('/requests', listRequests);
router.post('/requests', createRequest);
router.put('/requests/:id', updateRequest);
router.delete('/requests/:id', deleteRequest);

router.get('/take5', listTake5);
router.post('/take5', createTake5);
router.put('/take5/:id', updateTake5);
router.delete('/take5/:id', deleteTake5);

router.get('/five-s', listFiveS);
router.post('/five-s', createFiveS);
router.put('/five-s/:id', updateFiveS);
router.delete('/five-s/:id', deleteFiveS);

module.exports = router;
