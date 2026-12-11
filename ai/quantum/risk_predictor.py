import pennylane as qml
from pennylane import numpy as np

class QuantumRiskPredictor:
    def __init__(self, n_qubits=4, n_layers=2):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device("default.qubit", wires=self.n_qubits)
        self.weights = np.random.uniform(low=0, high=2 * np.pi, size=(self.n_layers, self.n_qubits, 3))

    def _quantum_circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return [qml.expval(qml.PauliZ(i)) for i in range(self.n_qubits)]

    def predict_risk(self, weather_features):
        padded_features = np.zeros(self.n_qubits)
        for i in range(min(len(weather_features), self.n_qubits)):
            padded_features[i] = weather_features[i]
            
        @qml.qnode(self.dev)
        def circuit(f, w):
            return self._quantum_circuit(f, w)
            
        result = circuit(padded_features, self.weights)
        
        # Calculate risk score (0-100) based on quantum expectation values
        risk_score = float((np.mean(result) + 1) / 2 * 100)
        
        if risk_score < 25:
            risk_level = "Low"
        elif risk_score < 50:
            risk_level = "Medium"
        elif risk_score < 75:
            risk_level = "High"
        else:
            risk_level = "Very High"
            
        return {
            "risk_score": risk_score,
            "risk_level": risk_level,
            "quantum_features": result.tolist()
        }
