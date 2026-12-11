const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const forecastController = require('../controllers/forecastController');

router.post('/spread', protect, forecastController.forecastSpread);
router.get('/history', protect, forecastController.getForecastHistory);

module.exports = router;
