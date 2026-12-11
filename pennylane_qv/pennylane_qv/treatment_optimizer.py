# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Treatment Optimizer

Uses a 3-qubit variational circuit to determine the optimal treatment
strategy (organic vs. chemical) based on disease severity and
classification confidence.
"""

from typing import Any, Dict

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .utils import expectation_to_probability, generate_random_weights


class QuantumTreatmentOptimizer:
    """Quantum-enhanced treatment strategy optimizer.

    Encodes severity and confidence into a 3-qubit circuit and derives
    preference scores for organic and chemical treatments.

    Parameters
    ----------
    n_qubits : int
        Number of qubits (default 3).
    n_layers : int
        Number of variational layers (default 2).
    """

    def __init__(self, n_qubits: int = 3, n_layers: int = 2) -> None:
        self.n_qubits = n_qubits
        self.n_layers = n_layers
        self.dev = DeviceFactory.get_device(n_qubits)
        self._qnode = build_qnode(n_qubits, n_layers, device=self.dev)
        shape = get_weight_shape(n_layers, n_qubits)
        self.weights = generate_random_weights(shape)

    def optimize_treatment(
        self,
        severity_pct: float,
        confidence: float,
    ) -> Dict[str, Any]:
        """Optimize treatment recommendation using quantum processing.

        Parameters
        ----------
        severity_pct : float
            Disease severity percentage (0–100).
        confidence : float
            Classification confidence (0–1).

        Returns
        -------
        dict
            ``organic_preference_score``, ``chemical_preference_score``,
            and ``recommended_primary`` (``"Organic"`` or ``"Chemical"``).
        """
        features = np.array([severity_pct / 100.0, confidence, 0.5])

        result = self._qnode(features, self.weights)
        result = np.asarray(result)

        organic_score = expectation_to_probability(float(result[0]))
        chemical_score = expectation_to_probability(float(result[1]))

        return {
            "organic_preference_score": organic_score,
            "chemical_preference_score": chemical_score,
            "recommended_primary": "Organic" if organic_score >= chemical_score else "Chemical",
        }
