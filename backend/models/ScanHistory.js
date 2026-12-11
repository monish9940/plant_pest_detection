const mongoose = require('mongoose');

const ScanHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  crop: {
    type: String,
    required: true,
    trim: true
  },
  disease: {
    type: String,
    required: true,
    trim: true
  },
  confidence: {
    type: Number,
    required: true
  },
  severity: {
    type: String,
    required: true
  },
  affectedArea: {
    type: String,
    required: true
  },
  detectionTimeMs: {
    type: Number,
    default: 120
  },
  quantumMetrics: { type: mongoose.Schema.Types.Mixed },
  diseaseFamily: { type: String },
  affectedRegion: { type: String },
  severityPercentage: { type: Number },
  heatmapImage: { type: String },
  pestData: { type: mongoose.Schema.Types.Mixed },
  treatmentDetails: {
    chemical: { type: String },
    organic: { type: String },
    fertilizer: { type: String },
    recoveryTime: { type: String },
    prevention: { type: String }
  },
  spots: [
    {
      x: { type: Number },
      y: { type: Number },
      w: { type: Number },
      h: { type: Number }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ScanHistory', ScanHistorySchema);
