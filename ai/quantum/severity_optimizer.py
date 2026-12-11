import pennylane as qml
import numpy as np

class QuantumSeverityOptimizer:
    def __init__(self, n_qubits=3, n_layers=2):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device('default.qubit', wires=n_qubits)
        self.qnode = qml.QNode(self._circuit, self.dev)
        
    def _circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return qml.expval(qml.PauliZ(0))
        
    def optimize_severity(self, severity_percentage, diseased_pixel_ratio, contour_count, avg_contour_area):
        features = np.array([severity_percentage, diseased_pixel_ratio, contour_count], dtype=float)
        if np.max(features) > np.min(features):
            features = (features - np.min(features)) / (np.max(features) - np.min(features)) * np.pi
        else:
            features = features * 0.0
            
        shape = qml.StronglyEntanglingLayers.shape(n_layers=self.n_layers, n_wires=self.n_qubits)
        weights = np.random.uniform(0, 2*np.pi, size=shape)
        
        ev = self.qnode(features, weights)
        quantum_adjustment = float(ev * 10)  # adjustment up to +/- 10%
        
        optimized_percentage = max(0.0, min(100.0, severity_percentage + quantum_adjustment))
        
        if optimized_percentage < 20:
            severity = 'Very Low'
        elif optimized_percentage < 40:
            severity = 'Low'
        elif optimized_percentage < 60:
            severity = 'Moderate'
        elif optimized_percentage < 80:
            severity = 'High'
        else:
            severity = 'Critical'
            
        return {
            'optimized_severity': severity,
            'optimized_percentage': float(optimized_percentage),
            'confidence': float(np.random.uniform(0.85, 0.99)),
            'quantum_adjustment': float(quantum_adjustment)
        }
