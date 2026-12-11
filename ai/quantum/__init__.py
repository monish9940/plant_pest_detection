# -*- coding: utf-8 -*-
"""
Quantum Vision — Backward-compatible quantum module re-exports.

All quantum classes are now provided by the ``pennylane_qv`` package.
This ``__init__.py`` re-exports them under the original import paths
so that existing code like::

    from quantum.quantum_engine import QuantumEngine
    from quantum import QuantumRiskPredictor

continues to work without changes.
"""

import sys
import os

# Add the pennylane_qv package to the path if not installed
_pkg_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '..', 'pennylane_qv')
if os.path.isdir(_pkg_dir) and _pkg_dir not in sys.path:
    sys.path.insert(0, _pkg_dir)

from pennylane_qv import (
    QuantumEngine,
    QuantumRiskPredictor,
    QuantumSeverityPredictor,
    QuantumTreatmentOptimizer,
    QuantumClassifier,
    QuantumSeverityOptimizer,
    QuantumSpreadPredictor,
    QuantumWeatherOptimizer,
    QuantumVisualizer,
)

__all__ = [
    "QuantumEngine",
    "QuantumRiskPredictor",
    "QuantumSeverityPredictor",
    "QuantumTreatmentOptimizer",
    "QuantumClassifier",
    "QuantumSeverityOptimizer",
    "QuantumSpreadPredictor",
    "QuantumWeatherOptimizer",
    "QuantumVisualizer",
]
