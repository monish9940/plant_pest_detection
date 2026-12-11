import pennylane as qml
from pennylane import numpy as np

class QuantumEngine:
    def __init__(self, n_qubits=4, n_layers=2):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device("default.qubit", wires=self.n_qubits)
        self.weights = np.random.uniform(low=0, high=2 * np.pi, size=(self.n_layers, self.n_qubits, 3))

    def _quantum_circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return [qml.expval(qml.PauliZ(i)) for i in range(self.n_qubits)]

    def process_features(self, features):
        padded_features = np.zeros(self.n_qubits)
        for i in range(min(len(features), self.n_qubits)):
            padded_features[i] = features[i]
        
        @qml.qnode(self.dev)
        def circuit(f, w):
            return self._quantum_circuit(f, w)
            
        result = circuit(padded_features, self.weights)
        return np.array(result)

    def get_quantum_confidence(self, features):
        processed = self.process_features(features)
        # Normalize to 0-1
        confidence = (np.mean(processed) + 1) / 2
        return float(confidence)
