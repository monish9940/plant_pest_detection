# -*- coding: utf-8 -*-
"""Tests for the QuantumSpreadPredictor module."""

import pytest

from pennylane_qv import QuantumSpreadPredictor


class TestQuantumSpreadPredictor:
    def setup_method(self):
        self.predictor = QuantumSpreadPredictor(n_qubits=6, n_layers=2)

    def test_predict_spread_returns_keys(self):
        result = self.predictor.predict_spread(
            current_severity=30.0, temperature=28.0,
            humidity=80.0, rainfall=10.0,
            wind=15.0, days_since_onset=5.0,
        )
        expected_keys = {
            "spread_3d", "spread_7d", "spread_14d",
            "risk_trajectory", "peak_risk_day", "quantum_confidence",
        }
        assert expected_keys.issubset(result.keys())

    def test_trajectory_length_14(self):
        result = self.predictor.predict_spread(20.0, 25.0, 70.0, 5.0, 10.0, 3.0)
        assert len(result["risk_trajectory"]) == 14

    def test_spread_values_range(self):
        result = self.predictor.predict_spread(40.0, 30.0, 90.0, 15.0, 20.0, 7.0)
        assert 0.0 <= result["spread_3d"] <= 1.0
        assert 0.0 <= result["spread_7d"] <= 1.0
        assert 0.0 <= result["spread_14d"] <= 1.0

    def test_peak_risk_day_valid(self):
        result = self.predictor.predict_spread(25.0, 27.0, 75.0, 8.0, 12.0, 4.0)
        assert 1 <= result["peak_risk_day"] <= 14

    def test_quantum_confidence_range(self):
        result = self.predictor.predict_spread(50.0, 32.0, 95.0, 20.0, 25.0, 10.0)
        assert 0.0 <= result["quantum_confidence"] <= 1.0
