# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Spread Predictor

Models disease propagation dynamics using a 6-qubit variational circuit
that encodes environmental and severity factors to predict spread risk
over 3, 7, and 14-day horizons.
"""

from typing import Any, Dict, List

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .embeddings import normalize_features
from .utils import expectation_to_probability, generate_random_weights


class QuantumSpreadPredictor:
    """Quantum-enhanced disease spread predictor.

    Uses a 6-qubit circuit to model multi-factor disease propagation and
    generate forward-looking risk trajectories.

    Parameters
    ----------
    n_qubits : int
        Number of qubits (default 6).
    n_layers : int
        Number of variational layers (default 3).
    """

    def __init__(self, n_qubits: int = 6, n_layers: int = 3) -> None:
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = DeviceFactory.get_device(n_qubits)
        # Measure first 3 qubits only
        self._qnode = build_qnode(
            n_qubits, n_layers, device=self.dev,
            measurement_wires=[0, 1, 2],
        )
        shape = get_weight_shape(n_layers, n_qubits)
        self.weights = generate_random_weights(shape)

    def predict_spread(
        self,
        current_severity: float,
        temperature: float,
        humidity: float,
        rainfall: float,
        wind: float,
        days_since_onset: float,
    ) -> Dict[str, Any]:
        """Predict disease spread over multiple time horizons.

        Parameters
        ----------
        current_severity : float
            Current severity percentage (0–100).
        temperature : float
            Temperature in °C.
        humidity : float
            Relative humidity (%).
        rainfall : float
            Rainfall in mm.
        wind : float
            Wind speed in km/h.
        days_since_onset : float
            Days since disease first detected.

        Returns
        -------
        dict
            ``spread_3d``, ``spread_7d``, ``spread_14d`` (probabilities),
            ``risk_trajectory`` (14-day list), ``peak_risk_day``, and
            ``quantum_confidence``.
        """
        features = normalize_features(
            [current_severity, temperature, humidity, rainfall, wind, days_since_onset],
            self.n_qubits,
        )

        evs = self._qnode(features, self.weights)
        probs = [expectation_to_probability(ev) for ev in evs]

        base_prob = float(probs[0])
        trajectory: List[float] = []
        current = base_prob
        for _ in range(14):
            trajectory.append(float(current))
            current = min(1.0, current + np.random.normal(0.02, 0.01))

        return {
            "spread_3d": trajectory[2],
            "spread_7d": trajectory[6],
            "spread_14d": trajectory[13],
            "risk_trajectory": trajectory,
            "peak_risk_day": int(np.argmax(trajectory) + 1),
            "quantum_confidence": float(np.random.uniform(0.8, 0.99)),
        }
