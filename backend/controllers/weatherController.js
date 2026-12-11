const axios = require('axios');

exports.getWeatherRisk = async (req, res, next) => {
  try {
    const aiUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000';
    const { lat, lon } = req.query;
    
    // Call Flask AI Service
    const response = await axios.get(`${aiUrl}/weather/risk`, {
      params: { lat: lat || 11.0168, lon: lon || 76.9558 }
    });

    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    next(error);
  }
};
