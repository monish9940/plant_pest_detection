# -*- coding: utf-8 -*-
"""
Quantum Vision — Quantum Visualizer

Generates visualization data for the quantum circuits used in disease
classification, including circuit diagrams, Bloch-sphere coordinates,
probability distributions, and gate statistics.
"""

from typing import Any, Dict, List, Optional

import pennylane as qml
import numpy as np

from .circuits import build_qnode, get_weight_shape
from .devices import DeviceFactory
from .utils import generate_random_weights


class QuantumVisualizer:
    """Generate quantum circuit visualizations and statistics.

    Produces data suitable for rendering Bloch spheres, circuit diagrams,
    and measurement probability charts in the frontend.
    """

    def __init__(self) -> None:
        pass

    def generate_visualization(self, classifier_result: Dict[str, Any]) -> Dict[str, Any]:
        """Generate full visualization payload from classifier output.

        Parameters
        ----------
        classifier_result : dict
            Output from :meth:`QuantumClassifier.classify`.

        Returns
        -------
        dict
            Visualization data with ``bloch_sphere``, ``circuit_diagram``,
            ``measurement_states``, ``probability_distribution``,
            ``circuit_depth``, ``gate_count``, and ``qubit_count``.
        """
        qubit_states = classifier_result.get("qubit_states", [0, 0, 0, 0])
        qubit_count = len(qubit_states)

        # Generate circuit diagram
        circuit_diagram = self._generate_circuit_diagram(qubit_count)

        # Build probability distribution labels
        prob_dist = {}
        for i, p in enumerate(
            classifier_result.get("quantum_probabilities", [])
        ):
            label = f"|{bin(i)[2:].zfill(qubit_count)}>"
            prob_dist[label] = p

        return {
            "bloch_sphere": classifier_result.get("bloch_coordinates", []),
            "circuit_diagram": circuit_diagram,
            "measurement_states": qubit_states,
            "probability_distribution": prob_dist,
            "circuit_depth": 5,
            "gate_count": qubit_count * 3,
            "qubit_count": qubit_count,
        }

    def get_circuit_description(
        self, n_qubits: int, n_layers: int
    ) -> Dict[str, Any]:
        """Return a metadata description of the circuit architecture.

        Parameters
        ----------
        n_qubits : int
            Number of qubits.
        n_layers : int
            Number of variational layers.

        Returns
        -------
        dict
            Architecture description including gate list.
        """
        return {
            "n_qubits": n_qubits,
            "n_layers": n_layers,
            "gates": [
                "AngleEmbedding",
                "StronglyEntanglingLayers",
                "Measurement(PauliZ)",
            ],
        }

    def draw_circuit(self, n_qubits: int = 4, n_layers: int = 2) -> str:
        """Return a text-rendered circuit diagram using PennyLane's drawer.

        Parameters
        ----------
        n_qubits : int
            Number of qubits.
        n_layers : int
            Number of layers.

        Returns
        -------
        str
            ASCII circuit diagram.
        """
        try:
            dev = DeviceFactory.get_device(n_qubits)
            qnode = build_qnode(n_qubits, n_layers, device=dev)
            features = np.zeros(n_qubits)
            weights = generate_random_weights(get_weight_shape(n_layers, n_qubits))
            drawer = qml.draw(qnode)
            return drawer(features, weights)
        except Exception:
            return self._generate_circuit_diagram(n_qubits)

    @staticmethod
    def _generate_circuit_diagram(n_qubits: int) -> str:
        """Fallback ASCII circuit diagram."""
        lines = []
        for i in range(n_qubits):
            gate = f"RX(θ{i})"
            line = f"q{i}: ──{gate}──"
            if i < n_qubits - 1:
                line += "╭●──"
            else:
                line += "────"
            line += f"┤  <Z>"
            lines.append(line)
        return "\n".join(lines)
