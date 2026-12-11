# -*- coding: utf-8 -*-
"""
Quantum Vision — Hybrid Quantum-Classical Keras Integration

Provides factory functions to build PennyLane KerasLayers and complete
hybrid MobileNetV2 + Quantum Neural Network models for disease
classification training.
"""

from typing import Any

import numpy as np
import pennylane as qml

from .devices import DeviceFactory


def build_quantum_layer(n_qubits: int = 4, n_layers: int = 2) -> Any:
    """Build a PennyLane ``KerasLayer`` for hybrid QNN models.

    The layer wraps a variational quantum circuit (``AngleEmbedding`` +
    ``StronglyEntanglingLayers``) and can be inserted into any Keras
    ``Sequential`` or functional model.

    Parameters
    ----------
    n_qubits : int
        Number of qubits (default 4).
    n_layers : int
        Number of variational layers (default 2).

    Returns
    -------
    qml.qnn.KerasLayer
        A Keras-compatible quantum layer.

    Raises
    ------
    ImportError
        If TensorFlow is not installed.
    """
    try:
        import tensorflow as tf
        from tensorflow.keras.layers import Layer
    except ImportError as exc:
        raise ImportError(
            "TensorFlow >= 2.10 is required for Keras integration. "
            "Install it with: pip install 'pennylane-qv[keras]'"
        ) from exc

    dev = DeviceFactory.get_device(n_wires=n_qubits)

    @qml.qnode(dev, interface="tf")
    def quantum_circuit(inputs, weights):
        qml.AngleEmbedding(inputs, wires=range(n_qubits))
        qml.StronglyEntanglingLayers(weights, wires=range(n_qubits))
        return [qml.expval(qml.PauliZ(i)) for i in range(n_qubits)]

    class QuantumKerasLayer(Layer):
        def __init__(self, output_dim, n_layers, **kwargs):
            super(QuantumKerasLayer, self).__init__(**kwargs)
            self.output_dim = output_dim
            self.n_layers = n_layers

        def build(self, input_shape):
            self.quantum_weights = self.add_weight(
                name="quantum_weights",
                shape=(self.n_layers, self.output_dim, 3),
                initializer=tf.keras.initializers.RandomUniform(minval=0.0, maxval=2*np.pi),
                trainable=True,
            )
            super(QuantumKerasLayer, self).build(input_shape)

        def call(self, inputs):
            # Ensure consistent dtypes
            inputs_tf = tf.cast(inputs, tf.float32)
            weights_tf = tf.cast(self.quantum_weights, tf.float32)
            
            def _call_qnode(x):
                # Force a static shape so PennyLane's AngleEmbedding doesn't fail during Keras tracing
                x_static = tf.reshape(x, [self.output_dim])
                return tf.stack(quantum_circuit(x_static, weights_tf))
                
            return tf.map_fn(_call_qnode, inputs_tf, fn_output_signature=tf.float32)

        def compute_output_shape(self, input_shape):
            return (input_shape[0], self.output_dim)

    return QuantumKerasLayer(output_dim=n_qubits, n_layers=n_layers)


def build_hybrid_model(
    num_classes: int,
    n_qubits: int = 4,
    n_layers: int = 2,
    learning_rate: float = 0.01,
) -> Any:
    """Build a complete hybrid MobileNetV2 + Quantum classification model.

    Architecture::

        Input (224×224×3)
        → MobileNetV2 (frozen, ImageNet weights)
        → GlobalAveragePooling2D
        → Dense(n_qubits, sigmoid) → ×π
        → KerasLayer (Quantum Circuit)
        → Dense(num_classes, softmax)

    Parameters
    ----------
    num_classes : int
        Number of output disease classes.
    n_qubits : int
        Number of qubits in the quantum layer (default 4).
    n_layers : int
        Number of variational layers (default 2).
    learning_rate : float
        Adam optimizer learning rate (default 0.01).

    Returns
    -------
    tf.keras.Model
        Compiled hybrid quantum-classical model.

    Raises
    ------
    ImportError
        If TensorFlow is not installed.
    """
    try:
        import tensorflow as tf
        from tensorflow.keras import layers, models
    except ImportError as exc:
        raise ImportError(
            "TensorFlow >= 2.10 is required for hybrid model building. "
            "Install it with: pip install 'pennylane-qv[keras]'"
        ) from exc

    # Classical feature extractor
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    # Quantum layer
    qlayer = build_quantum_layer(n_qubits, n_layers)

    # Assemble hybrid model
    inputs = layers.Input(shape=(224, 224, 3))
    x = base_model(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(n_qubits, activation="sigmoid")(x)
    x = x * np.pi  # Scale to [0, π] for AngleEmbedding
    quantum_features = qlayer(x)
    outputs = layers.Dense(num_classes, activation="softmax")(quantum_features)

    model = models.Model(inputs, outputs, name="Quantum_Vision_HQNN")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=learning_rate),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )

    return model
