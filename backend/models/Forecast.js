const mongoose = require('mongoose');

const ForecastSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  disease: { type: String, required: true },
  location: {
    lat: { type: Number },
    lon: { type: Number },
    name: { type: String }
  },
  weather: {
    temperature: { type: Number },
    humidity: { type: Number },
    rainfall: { type: Number },
    wind: { type: Number }
  },
  spreadProbability: {
    days3: { type: Number },
    days7: { type: Number },
    days14: { type: Number }
  },
  riskTrajectory: [{ type: Number }],
  peakRiskDay: { type: Number },
  quantumData: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Forecast', ForecastSchema);
