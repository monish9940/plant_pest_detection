# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Risk Predictor

Uses a variational quantum circuit to assess disease outbreak risk
based on weather and environmental features.
"""

from typing import Any, Dict, List

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .embeddings import pad_features
from .utils import classify_risk_level, generate_random_weights


class QuantumRiskPredictor:
    """Quantum-enhanced environmental risk predictor.

    Encodes normalised weather features into a quantum circuit and
    derives a risk score (0–100) with an associated risk level.

    Parameters
    ----------
    n_qubits : int
        Number of qubits (default 4).
    n_layers : int
        Number of variational layers (default 2).
    """

    def __init__(self, n_qubits: int = 4, n_layers: int = 2) -> None:
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = DeviceFactory.get_device(n_qubits)
        self._qnode = build_qnode(n_qubits, n_layers, device=self.dev)
        shape = get_weight_shape(n_layers, n_qubits)
        self.weights = generate_random_weights(shape)

    def predict_risk(self, weather_features) -> Dict[str, Any]:
        """Predict disease risk from weather feature vector.

        Parameters
        ----------
        weather_features : array-like
            Normalised weather features (e.g. temperature, humidity,
            wind, rainfall — already scaled to ``[0, π]``).

        Returns
        -------
        dict
            ``risk_score`` (0–100), ``risk_level`` (str), and
            ``quantum_features`` (list of expectation values).
        """
        padded = pad_features(weather_features, self.n_qubits)
        result = self._qnode(padded, self.weights)
        result = np.asarray(result)

        risk_score = float((np.mean(result) + 1) / 2 * 100)
        risk_level = classify_risk_level(risk_score)

        return {
            "risk_score": risk_score,
            "risk_level": risk_level,
            "quantum_features": result.tolist(),
        }
