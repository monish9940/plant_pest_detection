# -*- coding: utf-8 -*-
"""Tests for QuantumSeverityPredictor and QuantumSeverityOptimizer."""

import pytest

from pennylane_qv import QuantumSeverityPredictor, QuantumSeverityOptimizer


class TestQuantumSeverityPredictor:
    def setup_method(self):
        self.predictor = QuantumSeverityPredictor(n_qubits=2, n_layers=2)

    def test_predict_severity_returns_keys(self):
        result = self.predictor.predict_severity(35.0)
        assert "severity_percentage" in result
        assert "severity_level" in result
        assert "quantum_adjustment_factor" in result

    def test_severity_percentage_range(self):
        result = self.predictor.predict_severity(50.0)
        assert 0.0 <= result["severity_percentage"] <= 100.0

    def test_severity_level_valid(self):
        result = self.predictor.predict_severity(30.0)
        valid_levels = {"Healthy", "Mild", "Moderate", "Severe", "Critical"}
        assert result["severity_level"] in valid_levels

    def test_adjustment_factor_near_one(self):
        result = self.predictor.predict_severity(45.0)
        # Factor should be in [0.9, 1.1]
        assert 0.85 <= result["quantum_adjustment_factor"] <= 1.15

    def test_zero_severity(self):
        result = self.predictor.predict_severity(0.0)
        assert result["severity_percentage"] >= 0.0

    def test_full_severity(self):
        result = self.predictor.predict_severity(100.0)
        assert result["severity_percentage"] <= 110.0  # max with adjustment


class TestQuantumSeverityOptimizer:
    def setup_method(self):
        self.optimizer = QuantumSeverityOptimizer(n_qubits=3, n_layers=2)

    def test_optimize_returns_keys(self):
        result = self.optimizer.optimize_severity(
            severity_percentage=30.0,
            diseased_pixel_ratio=0.15,
            contour_count=5,
            avg_contour_area=120.0,
        )
        assert "optimized_severity" in result
        assert "optimized_percentage" in result
        assert "confidence" in result
        assert "quantum_adjustment" in result

    def test_optimized_percentage_clamped(self):
        result = self.optimizer.optimize_severity(50.0, 0.2, 10, 200.0)
        assert 0.0 <= result["optimized_percentage"] <= 100.0

    def test_confidence_range(self):
        result = self.optimizer.optimize_severity(25.0, 0.1, 3, 80.0)
        assert 0.0 <= result["confidence"] <= 1.0

    def test_optimized_severity_valid(self):
        result = self.optimizer.optimize_severity(60.0, 0.3, 8, 150.0)
        valid_levels = {"Very Low", "Low", "Moderate", "High", "Critical"}
        assert result["optimized_severity"] in valid_levels
