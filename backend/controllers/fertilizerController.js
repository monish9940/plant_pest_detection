const axios = require('axios');
const Recommendation = require('../models/Recommendation');

exports.recommendFertilizer = async (req, res, next) => {
  try {
    const { crop, growth_stage, disease, soil_condition } = req.body;

    const flaskAiUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000/predict';
    const baseUrl = flaskAiUrl.replace('/predict', '');
    const fertilizerUrl = `${baseUrl}/fertilizer/recommend`;

    const response = await axios.post(fertilizerUrl, {
      crop,
      growth_stage,
      disease,
      soil_condition
    });

    const data = response.data;

    const recommendation = await Recommendation.create({
      userId: req.user.id,
      type: 'fertilizer',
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
