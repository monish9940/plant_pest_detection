const mongoose = require('mongoose');

const DiseaseDatabaseSchema = new mongoose.Schema({
  diseaseId: {
    type: String,
    required: true,
    unique: true
  },
  crop: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    required: true
  },
  scientificName: {
    type: String,
    required: true
  },
  symptoms: {
    type: String,
    required: true
  },
  prevention: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DiseaseDatabase', DiseaseDatabaseSchema);
