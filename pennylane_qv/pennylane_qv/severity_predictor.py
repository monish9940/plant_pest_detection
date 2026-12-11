# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Severity Predictor

Refines classical severity estimates using a quantum adjustment factor
derived from a 2-qubit variational circuit.
"""

from typing import Any, Dict

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .utils import classify_severity_level, generate_random_weights


class QuantumSeverityPredictor:
    """Quantum-enhanced severity predictor.

    Takes a classical severity percentage and adjusts it via a
    quantum circuit to produce a refined severity estimate.

    Parameters
    ----------
    n_qubits : int
        Number of qubits (default 2).
    n_layers : int
        Number of variational layers (default 2).
    """

    def __init__(self, n_qubits: int = 2, n_layers: int = 2) -> None:
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = DeviceFactory.get_device(n_qubits)
        self._qnode = build_qnode(n_qubits, n_layers, device=self.dev)
        shape = get_weight_shape(n_layers, n_qubits)
        self.weights = generate_random_weights(shape)

    def predict_severity(self, classical_severity_pct: float) -> Dict[str, Any]:
        """Adjust a classical severity percentage with quantum correction.

        Parameters
        ----------
        classical_severity_pct : float
            Classical severity estimate (0–100).

        Returns
        -------
        dict
            ``severity_percentage``, ``severity_level``, and
            ``quantum_adjustment_factor``.
        """
        features = np.array([
            classical_severity_pct / 100.0,
            1.0 - (classical_severity_pct / 100.0),
        ])

        result = self._qnode(features, self.weights)
        result = np.asarray(result)

        # Adjustment factor in [0.9, 1.1]
        adjustment = 1.0 + float(np.mean(result)) * 0.1
        adjusted_pct = min(100.0, max(0.0, classical_severity_pct * adjustment))
        level = classify_severity_level(adjusted_pct)

        return {
            "severity_percentage": float(adjusted_pct),
            "severity_level": level,
            "quantum_adjustment_factor": float(adjustment),
        }
