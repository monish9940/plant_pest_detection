import pennylane as qml
import numpy as np

class QuantumWeatherOptimizer:
    def __init__(self, n_qubits=4, n_layers=2):
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = qml.device('default.qubit', wires=n_qubits)
        self.qnode = qml.QNode(self._circuit, self.dev)
        
    def _circuit(self, features, weights):
        qml.AngleEmbedding(features, wires=range(self.n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(self.n_qubits))
        return qml.expval(qml.PauliZ(0))
        
    def analyze_weather_risk(self, temperature, humidity, wind, rainfall):
        features = np.array([temperature, humidity, wind, rainfall], dtype=float)
        if np.max(features) > np.min(features):
            features = (features - np.min(features)) / (np.max(features) - np.min(features)) * np.pi
        else:
            features = features * 0.0
            
        shape = qml.StronglyEntanglingLayers.shape(n_layers=self.n_layers, n_wires=self.n_qubits)
        weights = np.random.uniform(0, 2*np.pi, size=shape)
        
        ev = self.qnode(features, weights)
        score = (1 - ev) / 2
        risk_score = float(score * 100)
        
        if risk_score < 25:
            risk_level = 'Low'
        elif risk_score < 50:
            risk_level = 'Medium'
        elif risk_score < 75:
            risk_level = 'High'
        else:
            risk_level = 'Very High'
            
        return {
            'disease_risk': risk_level,
            'risk_score': risk_score,
            'risk_factors': ['High Humidity', 'Optimal Temperature Window'] if humidity > 70 else ['Normal'],
            'preventive_actions': ['Monitor crops daily', 'Apply preventive fungicide'],
            'optimal_conditions': {'temp_range': '20-25C', 'humidity_max': '65%'}
        }
