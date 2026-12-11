const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const weatherController = require('../controllers/weatherController');

router.get('/risk', protect, weatherController.getWeatherRisk);

module.exports = router;
