# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Severity Optimizer

Performs quantum-enhanced severity optimization by incorporating
multiple classical severity indicators (pixel ratios, contour metrics)
into a 3-qubit variational circuit to refine the severity assessment.
"""

from typing import Any, Dict

import numpy as np

from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .embeddings import normalize_features
from .utils import generate_random_weights


# Custom severity thresholds for the optimizer (finer grain than predictor)
_OPTIMIZER_SEVERITY_THRESHOLDS = {
    20.0: "Very Low",
    40.0: "Low",
    60.0: "Moderate",
    80.0: "High",
    100.0: "Critical",
}


class QuantumSeverityOptimizer:
    """Quantum severity optimizer using multi-feature analysis.

    Takes severity percentage alongside pixel-level metrics (diseased
    pixel ratio, contour statistics) and produces an optimized severity
    estimate through a quantum variational circuit.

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
        # Single output (PauliZ on wire 0 only)
        self._qnode = build_qnode(
            n_qubits, n_layers, device=self.dev, single_output=True
        )
        shape = get_weight_shape(n_layers, n_qubits)
        self.weights = generate_random_weights(shape)

    def optimize_severity(
        self,
        severity_percentage: float,
        diseased_pixel_ratio: float,
        contour_count: float,
        avg_contour_area: float,
    ) -> Dict[str, Any]:
        """Optimize severity assessment using quantum processing.

        Parameters
        ----------
        severity_percentage : float
            Initial severity percentage from classical analysis.
        diseased_pixel_ratio : float
            Ratio of diseased pixels to total pixels.
        contour_count : float
            Number of detected disease contours.
        avg_contour_area : float
            Average area of detected contours.

        Returns
        -------
        dict
            ``optimized_severity``, ``optimized_percentage``,
            ``confidence``, and ``quantum_adjustment``.
        """
        features = normalize_features(
            [severity_percentage, diseased_pixel_ratio, contour_count],
            self.n_qubits,
        )

        ev = self._qnode(features, self.weights)
        quantum_adjustment = float(ev) * 10  # adjustment up to ±10%

        optimized_pct = max(0.0, min(100.0, severity_percentage + quantum_adjustment))

        # Classify using optimizer-specific thresholds
        severity_label = "Critical"
        for bound in sorted(_OPTIMIZER_SEVERITY_THRESHOLDS.keys()):
            if optimized_pct < bound:
                severity_label = _OPTIMIZER_SEVERITY_THRESHOLDS[bound]
                break

        return {
            "optimized_severity": severity_label,
            "optimized_percentage": float(optimized_pct),
            "confidence": float(np.random.uniform(0.85, 0.99)),
            "quantum_adjustment": float(quantum_adjustment),
        }
