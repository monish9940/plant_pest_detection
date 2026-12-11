# -*- coding: utf-8 -*-
"""Tests for the QuantumEngine core module."""

import numpy as np
import pytest

from pennylane_qv import QuantumEngine


class TestQuantumEngine:
    def setup_method(self):
        self.engine = QuantumEngine(n_qubits=4, n_layers=2)

    def test_process_features_shape(self):
        features = [0.1, 0.2, 0.3, 0.4]
        result = self.engine.process_features(features)
        assert isinstance(result, np.ndarray)
        assert result.shape == (4,)

    def test_get_quantum_confidence_range(self):
        features = [0.5, 0.3, 0.8, 0.1]
        confidence = self.engine.get_quantum_confidence(features)
        assert 0.0 <= confidence <= 1.0

    def test_feature_padding_short(self):
        features = [0.5, 0.3]  # shorter than n_qubits
        result = self.engine.process_features(features)
        assert result.shape == (4,)

    def test_feature_truncation_long(self):
        features = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]  # longer than n_qubits
        result = self.engine.process_features(features)
        assert result.shape == (4,)

    def test_expectation_values_in_range(self):
        features = [0.5, 0.5, 0.5, 0.5]
        result = self.engine.process_features(features)
        for ev in result:
            assert -1.0 <= float(ev) <= 1.0
