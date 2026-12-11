console.log('[AuthRoutes] Loaded');
const express = require('express');
const router = express.Router();
const { register, login, getProfile, forgotPassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.post('/forgot-password', forgotPassword);

module.exports = router;
