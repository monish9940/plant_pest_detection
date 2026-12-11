import pennylane as qml
from pennylane import numpy as np

class QuantumTreatmentOptimizer:
    def __init__(self, n_qubits=3, n_layers=2):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device("default.qubit", wires=self.n_qubits)
        self.weights = np.random.uniform(low=0, high=2 * np.pi, size=(self.n_layers, self.n_qubits, 3))

    def _quantum_circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return [qml.expval(qml.PauliZ(i)) for i in range(self.n_qubits)]

    def optimize_treatment(self, severity_pct, confidence):
        features = np.array([severity_pct / 100.0, confidence, 0.5])
        
        @qml.qnode(self.dev)
        def circuit(f, w):
            return self._quantum_circuit(f, w)
            
        result = circuit(features, self.weights)
        
        # Rank organic vs chemical
        organic_score = float((result[0] + 1) / 2)
        chemical_score = float((result[1] + 1) / 2)
        
        return {
            "organic_preference_score": organic_score,
            "chemical_preference_score": chemical_score,
            "recommended_primary": "Organic" if organic_score >= chemical_score else "Chemical"
        }
