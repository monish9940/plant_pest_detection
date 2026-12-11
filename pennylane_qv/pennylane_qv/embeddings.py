# -*- coding: utf-8 -*-
"""
Quantum Vision — Feature Encoding & Normalization Utilities

Provides the shared preprocessing pipeline that every quantum module needs:
  1. Pad or truncate a classical feature vector to ``n_qubits`` length.
  2. Normalize values into an angle range suitable for ``AngleEmbedding``.
"""

import numpy as np


def pad_features(features, n_qubits: int) -> np.ndarray:
    """Pad (with zeros) or truncate *features* to length *n_qubits*.

    Parameters
    ----------
    features : array-like
        Input feature vector of arbitrary length.
    n_qubits : int
        Target length.

    Returns
    -------
    np.ndarray
        Feature vector of shape ``(n_qubits,)``.
    """
    features = np.asarray(features, dtype=np.float64)
    if len(features) < n_qubits:
        return np.pad(features, (0, n_qubits - len(features)))
    return features[:n_qubits].copy()


def normalize_features(
    features,
    n_qubits: int,
    range_min: float = 0.0,
    range_max: float = np.pi,
) -> np.ndarray:
    """Pad/truncate *features* to *n_qubits* and normalize to ``[range_min, range_max]``.

    If the feature vector is constant (max == min), returns an array of zeros
    to avoid division-by-zero.

    Parameters
    ----------
    features : array-like
        Raw classical feature vector.
    n_qubits : int
        Target qubit count (output length).
    range_min : float
        Lower bound of the output range.
    range_max : float
        Upper bound of the output range.

    Returns
    -------
    np.ndarray
        Normalized feature vector of shape ``(n_qubits,)``.
    """
    arr = pad_features(features, n_qubits)
    v_min, v_max = float(np.min(arr)), float(np.max(arr))
    if v_max > v_min:
        arr = (arr - v_min) / (v_max - v_min) * (range_max - range_min) + range_min
    else:
        arr = np.zeros(n_qubits)
    return arr


def encode_classical_features(feature_vector, n_qubits: int) -> np.ndarray:
    """Convenience wrapper: pad + normalize to ``[0, π]``.

    This is the most common preprocessing used across the Quantum Vision
    quantum modules before feeding data into ``AngleEmbedding``.

    Parameters
    ----------
    feature_vector : array-like
        Raw feature values.
    n_qubits : int
        Number of qubits.

    Returns
    -------
    np.ndarray
        Encoded feature vector of shape ``(n_qubits,)``.
    """
    return normalize_features(feature_vector, n_qubits, range_min=0.0, range_max=np.pi)
