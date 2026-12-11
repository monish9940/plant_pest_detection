const axios = require('axios');
const Recommendation = require('../models/Recommendation');

exports.recommendTreatment = async (req, res, next) => {
  try {
    const { disease, crop, severity, severity_percentage } = req.body;

    const flaskAiUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000/predict';
    const baseUrl = flaskAiUrl.replace('/predict', '');
    const treatmentUrl = `${baseUrl}/treatment/recommend`;

    const response = await axios.post(treatmentUrl, {
      disease,
      crop,
      severity,
      severity_percentage
    });

    const data = response.data;

    const recommendation = await Recommendation.create({
      userId: req.user.id,
      type: 'treatment',
      crop,
      disease,
      details: data,
      quantumOptimized: data.quantum_optimized || data.quantumOptimized || false
    });

    res.json({ success: true, data: recommendation });
  } catch (error) {
    next(error);
  }
};

exports.getTreatmentHistory = async (req, res, next) => {
  try {
    const history = await Recommendation.find({ userId: req.user.id, type: 'treatment' }).sort({ createdAt: -1 });
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};
