# -*- coding: utf-8 -*-
"""
Quantum Vision — Reusable Quantum Circuit Templates (Ansatz Library)

Every quantum module in the project uses the same circuit pattern:
  AngleEmbedding → StronglyEntanglingLayers → PauliZ measurements

This module provides that pattern as composable building blocks and a
ready-made QNode factory so individual modules never duplicate circuit code.
"""

from typing import Any, List, Optional, Sequence, Union

import numpy as np
import pennylane as qml

from .devices import DeviceFactory


# ---------------------------------------------------------------------------
# Low-level circuit building blocks
# ---------------------------------------------------------------------------

def angle_embedding(features: np.ndarray, n_qubits: int) -> None:
    """Apply ``AngleEmbedding`` on wires ``0 .. n_qubits-1``.

    Parameters
    ----------
    features : array-like, shape (n_qubits,)
        Feature values to encode as rotation angles.
    n_qubits : int
        Number of qubits to embed into.
    """
    qml.AngleEmbedding(features, wires=range(n_qubits))


def strongly_entangling_layers(weights: np.ndarray, n_qubits: int) -> None:
    """Apply ``StronglyEntanglingLayers`` on wires ``0 .. n_qubits-1``.

    Parameters
    ----------
    weights : array-like, shape (n_layers, n_qubits, 3)
        Trainable rotation parameters.
    n_qubits : int
        Number of qubits.
    """
    qml.StronglyEntanglingLayers(weights, wires=range(n_qubits))


def strongly_entangling_circuit(
    features: np.ndarray,
    weights: np.ndarray,
    n_qubits: int,
) -> None:
    """Standard variational circuit: AngleEmbedding + StronglyEntanglingLayers.

    This is the canonical circuit used throughout Quantum Vision.
    It does **not** include measurements — append your own after calling this.
    """
    angle_embedding(features, n_qubits)
    strongly_entangling_layers(weights, n_qubits)


# ---------------------------------------------------------------------------
# Measurement helpers
# ---------------------------------------------------------------------------

def measurement_z(wires: Sequence[int]) -> List:
    """Return ``⟨Z⟩`` expectation values for each wire in *wires*.

    Returns
    -------
    list
        A list of ``qml.expval(qml.PauliZ(w))`` for each wire.
    """
    return [qml.expval(qml.PauliZ(w)) for w in wires]


def measurement_z_single(wire: int = 0):
    """Return a single ``⟨Z⟩`` expectation value on *wire*."""
    return qml.expval(qml.PauliZ(wire))


# ---------------------------------------------------------------------------
# QNode factory
# ---------------------------------------------------------------------------

def get_weight_shape(n_layers: int, n_qubits: int):
    """Return the weight tensor shape for ``StronglyEntanglingLayers``.

    Returns
    -------
    tuple
        ``(n_layers, n_qubits, 3)``
    """
    return qml.StronglyEntanglingLayers.shape(n_layers=n_layers, n_wires=n_qubits)


def build_qnode(
    n_qubits: int,
    n_layers: int,
    device: Any = None,
    measurement_wires: Optional[Sequence[int]] = None,
    single_output: bool = False,
):
    """Build a ready-to-use QNode with the standard variational circuit.

    Parameters
    ----------
    n_qubits : int
        Number of qubits.
    n_layers : int
        Number of strongly-entangling layers.
    device : pennylane.Device or None
        PennyLane device to use. If ``None``, one is obtained from
        :class:`DeviceFactory`.
    measurement_wires : sequence of int or None
        Which wires to measure. ``None`` → measure all qubits.
    single_output : bool
        If ``True``, only measure qubit 0 (returns a scalar).

    Returns
    -------
    qml.QNode
        A callable QNode that accepts ``(features, weights)``.
    """
    if device is None:
        device = DeviceFactory.get_device(n_qubits)

    if single_output:
        @qml.qnode(device)
        def circuit(features, weights):
            strongly_entangling_circuit(features, weights, n_qubits)
            return measurement_z_single(0)
    elif measurement_wires is not None:
        @qml.qnode(device)
        def circuit(features, weights):
            strongly_entangling_circuit(features, weights, n_qubits)
            return measurement_z(measurement_wires)
    else:
        @qml.qnode(device)
        def circuit(features, weights):
            strongly_entangling_circuit(features, weights, n_qubits)
            return measurement_z(range(n_qubits))

    return circuit
