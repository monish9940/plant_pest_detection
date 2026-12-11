# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Engine (Core)

Lightweight quantum processing engine that feeds classical features through
a variational circuit and returns quantum-enhanced confidence scores.
"""

from typing import Any

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .embeddings import pad_features
from .utils import generate_random_weights


class QuantumEngine:
    """Core quantum processing engine.

    Provides the fundamental ``process_features`` → ``get_quantum_confidence``
    pipeline used by the main prediction module.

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

    def process_features(self, features) -> np.ndarray:
        """Run *features* through the quantum circuit.

        Parameters
        ----------
        features : array-like
            Classical feature vector (will be padded/truncated to
            ``n_qubits`` length).

        Returns
        -------
        np.ndarray
            PauliZ expectation values, shape ``(n_qubits,)``.
        """
        padded = pad_features(features, self.n_qubits)
        result = self._qnode(padded, self.weights)
        return np.asarray(result)

    def get_quantum_confidence(self, features) -> float:
        """Compute a quantum-enhanced confidence score in ``[0, 1]``.

        Parameters
        ----------
        features : array-like
            Classical feature vector.

        Returns
        -------
        float
            Confidence score normalised to ``[0, 1]``.
        """
        processed = self.process_features(features)
        confidence = (np.mean(processed) + 1) / 2
        return float(confidence)
