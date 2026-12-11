# -*- coding: utf-8 -*-
"""Tests for the reusable quantum circuit templates."""

import numpy as np
import pennylane as qml
import pytest

from pennylane_qv.circuits import (
    build_qnode,
    get_weight_shape,
)
from pennylane_qv.devices import DeviceFactory


class TestCircuits:
    def setup_method(self):
        DeviceFactory.clear_cache()

    def test_get_weight_shape(self):
        shape = get_weight_shape(n_layers=2, n_qubits=4)
        assert shape == (2, 4, 3)

    def test_build_qnode_all_wires(self):
        n_qubits, n_layers = 3, 2
        qnode = build_qnode(n_qubits, n_layers)
        features = np.random.uniform(0, np.pi, n_qubits)
        weights = np.random.uniform(0, 2 * np.pi, size=get_weight_shape(n_layers, n_qubits))
        result = qnode(features, weights)
        # Should return one value per qubit
        assert len(result) == n_qubits

    def test_build_qnode_single_output(self):
        n_qubits, n_layers = 4, 2
        qnode = build_qnode(n_qubits, n_layers, single_output=True)
        features = np.random.uniform(0, np.pi, n_qubits)
        weights = np.random.uniform(0, 2 * np.pi, size=get_weight_shape(n_layers, n_qubits))
        result = qnode(features, weights)
        # Single output should be a scalar
        assert np.isscalar(result) or (hasattr(result, 'shape') and result.shape == ())

    def test_build_qnode_subset_wires(self):
        n_qubits, n_layers = 6, 2
        measurement_wires = [0, 1, 2]
        qnode = build_qnode(n_qubits, n_layers, measurement_wires=measurement_wires)
        features = np.random.uniform(0, np.pi, n_qubits)
        weights = np.random.uniform(0, 2 * np.pi, size=get_weight_shape(n_layers, n_qubits))
        result = qnode(features, weights)
        assert len(result) == 3

    def test_expectation_values_in_range(self):
        n_qubits, n_layers = 4, 2
        qnode = build_qnode(n_qubits, n_layers)
        features = np.random.uniform(0, np.pi, n_qubits)
        weights = np.random.uniform(0, 2 * np.pi, size=get_weight_shape(n_layers, n_qubits))
        result = qnode(features, weights)
        for ev in result:
            assert -1.0 <= float(ev) <= 1.0, f"Expectation value {ev} out of [-1, 1]"
