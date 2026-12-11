const axios = require('axios');
const Forecast = require('../models/Forecast');

exports.forecastSpread = async (req, res, next) => {
  try {
    const { disease, location, temperature, humidity, rainfall, wind, severity, days_since_onset } = req.body;

    const flaskAiUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000/predict';
    const baseUrl = flaskAiUrl.replace('/predict', '');
    const forecastUrl = `${baseUrl}/forecast/spread`;

    const response = await axios.post(forecastUrl, {
      disease,
      location,
      temperature,
      humidity,
      rainfall,
      wind,
      severity,
      days_since_onset
    });

    const data = response.data;

    const forecastRecord = await Forecast.create({
      userId: req.user.id,
      disease,
      location,
      weather: { temperature, humidity, rainfall, wind },
      spreadProbability: data.spread_probability || data.spreadProbability,
      riskTrajectory: data.risk_trajectory || data.riskTrajectory,
      peakRiskDay: data.peak_risk_day || data.peakRiskDay,
      quantumData: data.quantum_data || data.quantumData
    });

    res.json({ success: true, data: forecastRecord });
  } catch (error) {
    next(error);
  }
};

exports.getForecastHistory = async (req, res, next) => {
  try {
    const history = await Forecast.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};
