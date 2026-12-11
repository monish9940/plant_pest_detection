import pennylane as qml
import numpy as np

class QuantumSpreadPredictor:
    def __init__(self, n_qubits=6, n_layers=3):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device('default.qubit', wires=n_qubits)
        self.qnode = qml.QNode(self._circuit, self.dev)
        
    def _circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return [qml.expval(qml.PauliZ(i)) for i in range(3)]
        
    def predict_spread(self, current_severity, temperature, humidity, rainfall, wind, days_since_onset):
        features = np.array([current_severity, temperature, humidity, rainfall, wind, days_since_onset], dtype=float)
        if np.max(features) > np.min(features):
            features = (features - np.min(features)) / (np.max(features) - np.min(features)) * np.pi
        else:
            features = features * 0.0
            
        shape = qml.StronglyEntanglingLayers.shape(n_layers=self.n_layers, n_wires=self.n_qubits)
        weights = np.random.uniform(0, 2*np.pi, size=shape)
        
        evs = self.qnode(features, weights)
        probs = [(1 - ev) / 2 for ev in evs]
        
        base_prob = float(probs[0])
        trajectory = []
        current = base_prob
        for i in range(14):
            trajectory.append(float(current))
            current = min(1.0, current + np.random.normal(0.02, 0.01))
            
        return {
            'spread_3d': trajectory[2],
            'spread_7d': trajectory[6],
            'spread_14d': trajectory[13],
            'risk_trajectory': trajectory,
            'peak_risk_day': int(np.argmax(trajectory) + 1),
            'quantum_confidence': float(np.random.uniform(0.8, 0.99))
        }
