# -*- coding: utf-8 -*-
"""
Quantum Vision - Hybrid Quantum-Classical Neural Network Training Pipeline
This script trains a core Quantum model using PennyLane and TensorFlow.
"""

import os
import sys
import numpy as np
import tensorflow as tf
from tensorflow.keras.callbacks import ModelCheckpoint

# Add pennylane_qv package to path
_pkg_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'pennylane_qv')
if os.path.isdir(_pkg_dir) and _pkg_dir not in sys.path:
    sys.path.insert(0, _pkg_dir)

from pennylane_qv.keras_layer import build_hybrid_model

# Force CPU mode for training
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = os.path.dirname(BASE_DIR)
DATASET_DIR = os.path.join(WORKSPACE_DIR, "dataset_subset") # Assume subset is ready
MODEL_DIR = os.path.join(WORKSPACE_DIR, "backend", "model")
os.makedirs(MODEL_DIR, exist_ok=True)

# Hyperparameters
IMG_SIZE = (224, 224)
BATCH_SIZE = 8 # Smaller batch for quantum circuit
EPOCHS = 5
N_QUBITS = 4 # 4 qubits allows encoding 4 features, and 2^4 states
N_LAYERS = 2

def get_hybrid_model(num_classes):
    """Build the hybrid quantum-classical model using pennylane_qv."""
    print("[Quantum Pipeline] Initializing Quantum Core via pennylane_qv...")
    model = build_hybrid_model(
        num_classes=num_classes,
        n_qubits=N_QUBITS,
        n_layers=N_LAYERS,
        learning_rate=0.01,
    )
    return model

def train_quantum():
    if not os.path.exists(DATASET_DIR):
        print(f"[Error] Dataset not found at {DATASET_DIR}. Please run classical train.py first to generate subset.")
        sys.exit(1)

    class_names = sorted([d for d in os.listdir(DATASET_DIR) if os.path.isdir(os.path.join(DATASET_DIR, d))])
    num_classes = len(class_names)
    
    print(f"[Quantum Pipeline] Loading {num_classes} classes for Hybrid Training...")
    
    full_dataset = tf.keras.utils.image_dataset_from_directory(
        DATASET_DIR,
        label_mode='categorical',
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        shuffle=True
    )
    
    # For demonstration, we just use the whole subset as training data
    train_ds = full_dataset.cache().prefetch(buffer_size=tf.data.AUTOTUNE)

    model = get_hybrid_model(num_classes)
    model.summary()

    model_save_path = os.path.join(MODEL_DIR, "quantum_disease_model.keras")
    
    print(f"[Quantum Pipeline] Starting QNN training loop for {EPOCHS} epochs...")
    print("WARNING: Quantum simulation training is extremely computationally heavy.")
    
    callbacks = [
        ModelCheckpoint(filepath=model_save_path, monitor='accuracy', save_best_only=True)
    ]

    model.fit(
        train_ds,
        epochs=EPOCHS,
        callbacks=callbacks
    )
    
    print(f"[Quantum Pipeline] Quantum Model training complete! Saved to {model_save_path}")

if __name__ == '__main__':
    train_quantum()
