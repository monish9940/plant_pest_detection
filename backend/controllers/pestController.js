const Pest = require('../models/Pest');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

exports.identifyPest = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload an image file.' });
    }

    const aiUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000';
    
    // Call Flask AI Service
    const formData = new FormData();
    formData.append('image', fs.createReadStream(req.file.path));

    const response = await axios.post(`${aiUrl}/pest/identify`, formData, {
      headers: { ...formData.getHeaders() }
    });

    const aiData = response.data;
    
    // Store result if pest detected
    let pestRecord = null;
    if (aiData.detected) {
      pestRecord = await Pest.create({
        user: req.user._id,
        imageUrl: `/uploads/${req.file.filename}`,
        pestName: aiData.pest_name,
        confidence: aiData.confidence,
        description: aiData.description,
        lifecycle: aiData.lifecycle,
        organicTreatment: aiData.organic_treatment,
        chemicalTreatment: aiData.chemical_treatment,
        preventiveMethods: aiData.prevention
      });
    }

    res.json({
      success: true,
      data: {
        ...aiData,
        record: pestRecord
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getPestHistory = async (req, res, next) => {
  try {
    const history = await Pest.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    next(error);
  }
};
