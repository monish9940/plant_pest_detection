const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const fertilizerController = require('../controllers/fertilizerController');

router.post('/recommend', protect, fertilizerController.recommendFertilizer);

module.exports = router;
