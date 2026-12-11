# -*- coding: utf-8 -*-
"""Tests for the QuantumWeatherOptimizer module."""

import pytest

from pennylane_qv import QuantumWeatherOptimizer


class TestQuantumWeatherOptimizer:
    def setup_method(self):
        self.optimizer = QuantumWeatherOptimizer(n_qubits=4, n_layers=2)

    def test_analyze_returns_keys(self):
        result = self.optimizer.analyze_weather_risk(
            temperature=28.0, humidity=85.0, wind=12.0, rainfall=5.0,
        )
        expected_keys = {
            "disease_risk", "risk_score", "risk_factors",
            "preventive_actions", "optimal_conditions",
        }
        assert expected_keys.issubset(result.keys())

    def test_risk_score_range(self):
        result = self.optimizer.analyze_weather_risk(25.0, 60.0, 10.0, 0.0)
        assert 0.0 <= result["risk_score"] <= 100.0

    def test_risk_level_valid(self):
        result = self.optimizer.analyze_weather_risk(30.0, 90.0, 20.0, 15.0)
        valid_levels = {"Low", "Medium", "High", "Very High"}
        assert result["disease_risk"] in valid_levels

    def test_high_humidity_risk_factors(self):
        result = self.optimizer.analyze_weather_risk(28.0, 85.0, 12.0, 5.0)
        assert "High Humidity" in result["risk_factors"]

    def test_low_humidity_risk_factors(self):
        result = self.optimizer.analyze_weather_risk(22.0, 40.0, 8.0, 0.0)
        assert "Normal" in result["risk_factors"]

    def test_optimal_conditions_present(self):
        result = self.optimizer.analyze_weather_risk(25.0, 60.0, 10.0, 0.0)
        assert "temp_range" in result["optimal_conditions"]
        assert "humidity_max" in result["optimal_conditions"]
