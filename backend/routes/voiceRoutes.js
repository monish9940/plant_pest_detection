const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const voiceController = require('../controllers/voiceController');

router.post('/chat', protect, voiceController.voiceChat);
router.post('/tts', protect, voiceController.generateTts);
router.get('/sessions', protect, voiceController.getVoiceSessions);

module.exports = router;
