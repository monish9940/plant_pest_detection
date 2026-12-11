# -*- coding: utf-8 -*-
"""Tests for the QuantumClassifier module."""

import numpy as np
import pytest

from pennylane_qv import QuantumClassifier


class TestQuantumClassifier:
    def setup_method(self):
        self.classifier = QuantumClassifier(n_qubits=4, n_layers=2)

    def test_classify_returns_expected_keys(self):
        result = self.classifier.classify([0.5, 0.3, 0.8, 0.1])
        expected_keys = {
            "quantum_confidence", "quantum_probabilities", "qubit_states",
            "bloch_coordinates", "qubit_fidelity", "entanglement_entropy",
            "state_coherence", "optimization_gain",
        }
        assert expected_keys.issubset(result.keys())

    def test_classify_deterministic(self):
        features = [0.5, 0.3, 0.8, 0.1]
        r1 = self.classifier.classify(features)
        r2 = self.classifier.classify(features)
        assert r1["quantum_confidence"] == r2["quantum_confidence"]
        assert r1["qubit_states"] == r2["qubit_states"]

    def test_classify_confidence_range(self):
        result = self.classifier.classify([0.1, 0.9, 0.4, 0.6])
        assert 0.0 <= result["quantum_confidence"] <= 1.0

    def test_classify_probabilities_range(self):
        result = self.classifier.classify([0.2, 0.4, 0.6, 0.8])
        for p in result["quantum_probabilities"]:
            assert 0.0 <= p <= 1.0

    def test_bloch_coordinates_valid(self):
        result = self.classifier.classify([0.5, 0.5, 0.5, 0.5])
        for coord in result["bloch_coordinates"]:
            x, y, z = coord
            norm_sq = x**2 + y**2 + z**2
            assert norm_sq <= 1.01, f"Bloch coord {coord} has norm^2 = {norm_sq} > 1"

    def test_classify_with_shorter_features(self):
        result = self.classifier.classify([0.5, 0.3])
        assert "quantum_confidence" in result

    def test_classify_with_longer_features(self):
        result = self.classifier.classify([0.1, 0.2, 0.3, 0.4, 0.5, 0.6])
        assert "quantum_confidence" in result

    def test_get_bloch_coordinates(self):
        states = [0.5, -0.3, 0.9, -0.7]
        coords = self.classifier.get_bloch_coordinates(states)
        assert len(coords) == 4
        for coord in coords:
            assert len(coord) == 3
