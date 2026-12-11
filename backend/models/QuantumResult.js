const mongoose = require('mongoose');

const QuantumResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scanId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScanHistory' },
  blochSphere: [{ type: mongoose.Schema.Types.Mixed }],
  circuitDiagram: { type: String },
  measurements: [{ type: mongoose.Schema.Types.Mixed }],
  probabilities: { type: mongoose.Schema.Types.Mixed },
  circuitDepth: { type: Number },
  gateCount: { type: Number },
  qubitCount: { type: Number },
  quantumConfidence: { type: Number },
  qubitFidelity: { type: Number },
  entanglementEntropy: { type: Number },
  stateCoherence: { type: Number },
  optimizationGain: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuantumResult', QuantumResultSchema);
