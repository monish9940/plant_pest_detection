const mongoose = require('mongoose');

const TreatmentDatabaseSchema = new mongoose.Schema({
  diseaseId: {
    type: String,
    required: true,
    unique: true
  },
  organicTreatment: {
    type: String,
    required: true
  },
  chemicalTreatment: {
    type: String,
    required: true
  },
  fertilizer: {
    type: String,
    required: true
  },
  recoveryTime: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TreatmentDatabase', TreatmentDatabaseSchema);
