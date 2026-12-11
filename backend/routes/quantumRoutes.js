const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const quantumController = require('../controllers/quantumController');

router.get('/visualize/:scanId', protect, quantumController.getQuantumVisualization);
router.get('/results', protect, quantumController.getQuantumResults);

module.exports = router;
