# -*- coding: utf-8 -*-
"""Tests for the QuantumTreatmentOptimizer module."""

import pytest

from pennylane_qv import QuantumTreatmentOptimizer


class TestQuantumTreatmentOptimizer:
    def setup_method(self):
        self.optimizer = QuantumTreatmentOptimizer(n_qubits=3, n_layers=2)

    def test_optimize_returns_keys(self):
        result = self.optimizer.optimize_treatment(severity_pct=45.0, confidence=0.9)
        assert "organic_preference_score" in result
        assert "chemical_preference_score" in result
        assert "recommended_primary" in result

    def test_recommended_primary_values(self):
        result = self.optimizer.optimize_treatment(severity_pct=30.0, confidence=0.85)
        assert result["recommended_primary"] in {"Organic", "Chemical"}

    def test_scores_range(self):
        result = self.optimizer.optimize_treatment(severity_pct=60.0, confidence=0.95)
        assert 0.0 <= result["organic_preference_score"] <= 1.0
        assert 0.0 <= result["chemical_preference_score"] <= 1.0

    def test_low_severity(self):
        result = self.optimizer.optimize_treatment(severity_pct=5.0, confidence=0.99)
        assert "recommended_primary" in result

    def test_high_severity(self):
        result = self.optimizer.optimize_treatment(severity_pct=95.0, confidence=0.7)
        assert "recommended_primary" in result
