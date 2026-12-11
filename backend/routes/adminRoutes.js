const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const { getAdminStats, deleteUser } = require('../controllers/adminController');

router.get('/stats', protect, admin, getAdminStats);
router.delete('/users/:id', protect, admin, deleteUser);

module.exports = router;
