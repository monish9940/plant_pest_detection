const mongoose = require('mongoose');

const VoiceSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  language: { type: String, default: 'en' },
  messages: [{
    role: { type: String },
    content: { type: String },
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('VoiceSession', VoiceSessionSchema);
