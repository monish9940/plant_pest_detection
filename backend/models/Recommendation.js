const mongoose = require('mongoose');

const RecommendationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scanId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScanHistory' },
  type: { type: String, enum: ['treatment', 'fertilizer'], required: true },
  crop: { type: String },
  disease: { type: String },
  details: { type: mongoose.Schema.Types.Mixed },
  quantumOptimized: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Recommendation', RecommendationSchema);
