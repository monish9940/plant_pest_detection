# -*- coding: utf-8 -*-
"""Tests for the Keras integration layer."""

import pytest
import numpy as np


class TestKerasLayer:
    def test_build_quantum_layer_returns_layer(self):
        """Test that build_quantum_layer returns a KerasLayer."""
        try:
            import tensorflow  # noqa: F401
            from pennylane_qv.keras_layer import build_quantum_layer
            layer = build_quantum_layer(n_qubits=2, n_layers=1)
            assert layer is not None
        except ImportError:
            pytest.skip("TensorFlow not installed — skipping Keras tests")

    def test_build_quantum_layer_output_dim(self):
        """Test that the KerasLayer output dimension matches n_qubits."""
        try:
            import tensorflow as tf
            from pennylane_qv.keras_layer import build_quantum_layer
            layer = build_quantum_layer(n_qubits=3, n_layers=1)
            # Feed a batch through the layer
            test_input = tf.constant(np.random.uniform(0, np.pi, (1, 3)), dtype=tf.float64)
            output = layer(test_input)
            assert output.shape[-1] == 3
        except ImportError:
            pytest.skip("TensorFlow not installed — skipping Keras tests")

    def test_build_hybrid_model_compiles(self):
        """Test that the hybrid model compiles without errors."""
        try:
            import tensorflow  # noqa: F401
            from pennylane_qv.keras_layer import build_hybrid_model
            model = build_hybrid_model(num_classes=5, n_qubits=2, n_layers=1)
            assert model is not None
            assert model.name == "Quantum_Vision_HQNN"
        except ImportError:
            pytest.skip("TensorFlow not installed — skipping Keras tests")
