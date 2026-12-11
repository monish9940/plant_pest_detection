# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Weather Optimizer

Assesses agricultural disease risk from weather conditions using a
4-qubit variational circuit with a single PauliZ output.
"""

from typing import Any, Dict, List

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .embeddings import normalize_features
from .utils import classify_risk_level, generate_random_weights


class QuantumWeatherOptimizer:
    """Quantum-enhanced weather-based disease risk analyzer.

    Encodes temperature, humidity, wind, and rainfall into a 4-qubit
    quantum circuit and produces a disease risk assessment.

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
        # Single scalar output (PauliZ on wire 0)
        self._qnode = build_qnode(
            n_qubits, n_layers, device=self.dev, single_output=True
        )
        shape = get_weight_shape(n_layers, n_qubits)
        self.weights = generate_random_weights(shape)

    def analyze_weather_risk(
        self,
        temperature: float,
        humidity: float,
        wind: float,
        rainfall: float,
    ) -> Dict[str, Any]:
        """Analyse weather-driven disease risk.

        Parameters
        ----------
        temperature : float
            Temperature in °C.
        humidity : float
            Relative humidity (%).
        wind : float
            Wind speed in km/h.
        rainfall : float
            Rainfall in mm.

        Returns
        -------
        dict
            ``disease_risk`` (str), ``risk_score`` (0–100),
            ``risk_factors``, ``preventive_actions``, and
            ``optimal_conditions``.
        """
        features = normalize_features(
            [temperature, humidity, wind, rainfall],
            self.n_qubits,
        )

        ev = self._qnode(features, self.weights)
        score = (1 - float(ev)) / 2
        risk_score = score * 100

        risk_level = classify_risk_level(risk_score)

        risk_factors: List[str] = (
            ["High Humidity", "Optimal Temperature Window"]
            if humidity > 70
            else ["Normal"]
        )

        return {
            "disease_risk": risk_level,
            "risk_score": risk_score,
            "risk_factors": risk_factors,
            "preventive_actions": [
                "Monitor crops daily",
                "Apply preventive fungicide",
            ],
            "optimal_conditions": {
                "temp_range": "20-25C",
                "humidity_max": "65%",
            },
        }
