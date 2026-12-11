const axios = require('axios');
const QuantumResult = require('../models/QuantumResult');

exports.getQuantumVisualization = async (req, res, next) => {
  try {
    const { scanId } = req.params;

    // Check ownership — only return results belonging to this user
    let quantumResult = await QuantumResult.findOne({ scanId, userId: req.user.id });

    if (!quantumResult) {
      const flaskAiUrl = process.env.FLASK_AI_URL || 'http://127.0.0.1:8000/predict';
      const baseUrl = flaskAiUrl.replace('/predict', '');
      const quantumUrl = `${baseUrl}/quantum/visualize`;

      let data;
      try {
        const response = await axios.post(quantumUrl, { scan_id: scanId }, { timeout: 15000 });
        data = response.data;
      } catch (flaskErr) {
        // Flask quantum endpoint unavailable — return a clear error instead of crashing
        console.error(`[QuantumController] Flask quantum endpoint error: ${flaskErr.message}`);
        return res.status(502).json({
          success: false,
          error: 'Quantum AI service is unavailable. Please ensure the Flask AI service is running on port 8000.'
        });
      }

      quantumResult = await QuantumResult.create({
        userId: req.user.id,
        scanId,
        blochSphere: data.bloch_sphere || data.blochSphere || [],
        circuitDiagram: data.circuit_diagram || data.circuitDiagram,
        measurements: data.measurements || [],
        probabilities: data.probabilities,
        circuitDepth: data.circuit_depth || data.circuitDepth,
        gateCount: data.gate_count || data.gateCount,
        qubitCount: data.qubit_count || data.qubitCount,
        quantumConfidence: data.quantum_confidence || data.quantumConfidence,
        qubitFidelity: data.qubit_fidelity || data.qubitFidelity,
        entanglementEntropy: data.entanglement_entropy || data.entanglementEntropy,
        stateCoherence: data.state_coherence || data.stateCoherence,
        optimizationGain: data.optimization_gain || data.optimizationGain,
      });
    }

    res.json({ success: true, data: quantumResult });
  } catch (error) {
    next(error);
  }
};

exports.getQuantumResults = async (req, res, next) => {
  try {
    // Only return results for the authenticated user
    const results = await QuantumResult.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};
