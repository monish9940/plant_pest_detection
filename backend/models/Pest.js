const mongoose = require('mongoose');

const pestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  imageUrl: {
    type: String,
    required: false
  },
  pestName: {
    type: String,
    required: true
  },
  confidence: {
    type: Number
  },
  description: {
    type: String
  },
  lifecycle: {
    type: String
  },
  organicTreatment: [{
    type: String
  }],
  chemicalTreatment: [{
    type: String
  }],
  preventiveMethods: [{
    type: String
  }],
  scanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ScanHistory'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: false });

module.exports = mongoose.model('Pest', pestSchema);
