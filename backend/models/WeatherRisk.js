const mongoose = require('mongoose');

const WeatherRiskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    lat: { type: Number },
    lon: { type: Number },
    name: { type: String }
  },
  temperature: { type: Number },
  humidity: { type: Number },
  wind: { type: Number },
  rainfall: { type: Number },
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Very High'] },
  riskScore: { type: Number },
  preventiveActions: [{ type: String }],
  riskFactors: [{ type: mongoose.Schema.Types.Mixed }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WeatherRisk', WeatherRiskSchema);
