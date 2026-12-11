# -*- coding: utf-8 -*-
"""
pennylane-qv — PennyLane Quantum Computing Package for Quantum Vision
=====================================================================

A unified quantum computing library for the Quantum Vision Agricultural
Monitoring Platform.  Consolidates all PennyLane quantum functionality
into a single installable package with shared device management, circuit
templates, and domain-specific quantum modules.

Quick Start
-----------
::

    from pennylane_qv import QuantumClassifier, QuantumEngine

    # Classify features
    classifier = QuantumClassifier(n_qubits=4, n_layers=3)
    result = classifier.classify([0.5, 0.3, 0.8, 0.1])

    # Get quantum confidence
    engine = QuantumEngine(n_qubits=4, n_layers=2)
    confidence = engine.get_quantum_confidence(features)
"""

__version__ = "1.0.0"

# Core infrastructure
from .devices import DeviceFactory
from .circuits import build_qnode, get_weight_shape
from .embeddings import normalize_features, encode_classical_features, pad_features

# Domain modules
from .classifier import QuantumClassifier
from .engine import QuantumEngine
from .risk_predictor import QuantumRiskPredictor
from .severity_predictor import QuantumSeverityPredictor
from .severity_optimizer import QuantumSeverityOptimizer
from .spread_predictor import QuantumSpreadPredictor
from .treatment_optimizer import QuantumTreatmentOptimizer
from .weather_optimizer import QuantumWeatherOptimizer
from .visualizer import QuantumVisualizer

# Utility functions
from .utils import (
    compute_bloch_coordinates,
    expectation_to_probability,
    probability_to_percentage,
    classify_risk_level,
    classify_severity_level,
    generate_deterministic_weights,
    generate_random_weights,
)

__all__ = [
    # Version
    "__version__",
    # Core
    "DeviceFactory",
    "build_qnode",
    "get_weight_shape",
    "normalize_features",
    "encode_classical_features",
    "pad_features",
    # Domain modules
    "QuantumClassifier",
    "QuantumEngine",
    "QuantumRiskPredictor",
    "QuantumSeverityPredictor",
    "QuantumSeverityOptimizer",
    "QuantumSpreadPredictor",
    "QuantumTreatmentOptimizer",
    "QuantumWeatherOptimizer",
    "QuantumVisualizer",
    # Utilities
    "compute_bloch_coordinates",
    "expectation_to_probability",
    "probability_to_percentage",
    "classify_risk_level",
    "classify_severity_level",
    "generate_deterministic_weights",
    "generate_random_weights",
]
