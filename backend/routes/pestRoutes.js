const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const pestController = require('../controllers/pestController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir)
  },
  filename: function (req, file, cb) {
    cb(null, `pest_${Date.now()}${path.extname(file.originalname)}`)
  }
});
const upload = multer({ storage: storage });

router.post('/identify', protect, upload.single('image'), pestController.identifyPest);
router.get('/history', protect, pestController.getPestHistory);

module.exports = router;
