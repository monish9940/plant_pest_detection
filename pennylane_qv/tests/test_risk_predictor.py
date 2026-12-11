# -*- coding: utf-8 -*-
"""Tests for the QuantumRiskPredictor module."""

import numpy as np
import pytest

from pennylane_qv import QuantumRiskPredictor


class TestQuantumRiskPredictor:
    def setup_method(self):
        self.predictor = QuantumRiskPredictor(n_qubits=4, n_layers=2)

    def test_predict_risk_returns_keys(self):
        result = self.predictor.predict_risk([0.5, 1.2, 0.3, 0.8])
        assert "risk_score" in result
        assert "risk_level" in result
        assert "quantum_features" in result

    def test_risk_score_range(self):
        result = self.predictor.predict_risk([0.5, 1.0, 0.7, 0.2])
        assert 0.0 <= result["risk_score"] <= 100.0

    def test_risk_level_valid_values(self):
        result = self.predictor.predict_risk([0.5, 1.0, 0.7, 0.2])
        valid_levels = {"Low", "Medium", "High", "Very High"}
        assert result["risk_level"] in valid_levels

    def test_quantum_features_length(self):
        result = self.predictor.predict_risk([0.5, 1.0, 0.7, 0.2])
        assert len(result["quantum_features"]) == 4

    def test_quantum_features_in_range(self):
        result = self.predictor.predict_risk([0.3, 0.6, 0.9, 1.2])
        for f in result["quantum_features"]:
            assert -1.0 <= f <= 1.0
