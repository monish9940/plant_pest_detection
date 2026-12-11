const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const treatmentController = require('../controllers/treatmentController');

router.post('/recommend', protect, treatmentController.recommendTreatment);
router.get('/history', protect, treatmentController.getTreatmentHistory);

module.exports = router;
