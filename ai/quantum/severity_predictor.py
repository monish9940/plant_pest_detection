import pennylane as qml
from pennylane import numpy as np

class QuantumSeverityPredictor:
    def __init__(self, n_qubits=2, n_layers=2):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device("default.qubit", wires=self.n_qubits)
        self.weights = np.random.uniform(low=0, high=2 * np.pi, size=(self.n_layers, self.n_qubits, 3))

    def _quantum_circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return [qml.expval(qml.PauliZ(i)) for i in range(self.n_qubits)]

    def predict_severity(self, classical_severity_pct):
        # features: [classical_severity_pct, 1.0 - classical_severity_pct]
        features = np.array([classical_severity_pct / 100.0, 1.0 - (classical_severity_pct / 100.0)])
        
        @qml.qnode(self.dev)
        def circuit(f, w):
            return self._quantum_circuit(f, w)
            
        result = circuit(features, self.weights)
        
        # Adjust severity based on quantum circuit output
        # Expectation is [-1, 1], map to [0.9, 1.1] as an adjustment factor
        adjustment = 1.0 + (np.mean(result) * 0.1)
        
        adjusted_pct = min(100.0, max(0.0, classical_severity_pct * adjustment))
        
        if adjusted_pct <= 10:
            level = "Healthy"
        elif adjusted_pct <= 25:
            level = "Mild"
        elif adjusted_pct <= 50:
            level = "Moderate"
        elif adjusted_pct <= 75:
            level = "Severe"
        else:
            level = "Critical"
            
        return {
            "severity_percentage": float(adjusted_pct),
            "severity_level": level,
            "quantum_adjustment_factor": float(adjustment)
        }
