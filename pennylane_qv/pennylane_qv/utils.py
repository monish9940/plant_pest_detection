# -*- coding: utf-8 -*-
"""
Quantum Vision — Shared Helper Utilities

Reusable functions consumed by multiple quantum domain modules:
  • Bloch-sphere coordinate generation
  • Expectation-value ↔ probability conversions
  • Risk / severity level classification
  • Deterministic and random weight initialisation
"""

from typing import Dict, List, Optional, Sequence, Tuple

import numpy as np


# ---------------------------------------------------------------------------
# Bloch sphere helpers
# ---------------------------------------------------------------------------

def compute_bloch_coordinates(expectation_values: Sequence[float]) -> List[List[float]]:
    """Compute Bloch-sphere ``[x, y, z]`` coordinates from PauliZ expectations.

    Since only ``⟨Z⟩`` is measured, the X and Y components are estimated by
    placing the state on the surface of the Bloch sphere at a random azimuth
    consistent with the measured Z value.

    Parameters
    ----------
    expectation_values : sequence of float
        ``⟨Z⟩`` values in ``[-1, 1]``, one per qubit.

    Returns
    -------
    list of [float, float, float]
        Bloch coordinates ``[[x, y, z], …]``.
    """
    coords: List[List[float]] = []
    for z in expectation_values:
        z = float(np.clip(z, -1.0, 1.0))
        xy_norm = np.sqrt(max(0.0, 1.0 - z ** 2))
        angle = np.random.uniform(0, 2 * np.pi)
        x = float(xy_norm * np.cos(angle))
        y = float(xy_norm * np.sin(angle))
        coords.append([x, y, z])
    return coords


# ---------------------------------------------------------------------------
# Probability conversions
# ---------------------------------------------------------------------------

def expectation_to_probability(ev: float) -> float:
    """Map a PauliZ expectation ``[-1, 1]`` → probability ``[0, 1]``.

    Uses the standard mapping ``p = (1 - ⟨Z⟩) / 2``.
    """
    return (1.0 - float(ev)) / 2.0


def probability_to_percentage(prob: float) -> float:
    """Convert a probability ``[0, 1]`` to a percentage ``[0, 100]``."""
    return float(prob) * 100.0


# ---------------------------------------------------------------------------
# Risk / Severity level classification
# ---------------------------------------------------------------------------

_DEFAULT_RISK_THRESHOLDS: Dict[float, str] = {
    25.0: "Low",
    50.0: "Medium",
    75.0: "High",
    100.0: "Very High",
}

_DEFAULT_SEVERITY_THRESHOLDS: Dict[float, str] = {
    10.0: "Healthy",
    25.0: "Mild",
    50.0: "Moderate",
    75.0: "Severe",
    100.0: "Critical",
}


def classify_risk_level(
    score: float,
    thresholds: Optional[Dict[float, str]] = None,
) -> str:
    """Classify a score into a risk level using ordered thresholds.

    Parameters
    ----------
    score : float
        A numeric score (typically 0–100).
    thresholds : dict or None
        ``{upper_bound: label}`` mapping.  If ``None``, uses the default
        risk thresholds (Low / Medium / High / Very High).

    Returns
    -------
    str
        The risk level label.
    """
    if thresholds is None:
        thresholds = _DEFAULT_RISK_THRESHOLDS
    for bound in sorted(thresholds.keys()):
        if score < bound:
            return thresholds[bound]
    # Above all thresholds → return last label
    return list(thresholds.values())[-1]


def classify_severity_level(
    percentage: float,
    thresholds: Optional[Dict[float, str]] = None,
) -> str:
    """Classify a severity percentage into a human-readable level.

    Parameters
    ----------
    percentage : float
        Severity percentage (0–100).
    thresholds : dict or None
        ``{upper_bound: label}`` mapping.  If ``None``, uses the default
        severity thresholds.

    Returns
    -------
    str
        The severity level label.
    """
    if thresholds is None:
        thresholds = _DEFAULT_SEVERITY_THRESHOLDS
    for bound in sorted(thresholds.keys()):
        if percentage <= bound:
            return thresholds[bound]
    return list(thresholds.values())[-1]


# ---------------------------------------------------------------------------
# Weight initialisation
# ---------------------------------------------------------------------------

def generate_deterministic_weights(seed: int, shape: Tuple[int, ...]) -> np.ndarray:
    """Generate reproducible random weights in ``[0, 2π]``.

    Parameters
    ----------
    seed : int
        NumPy random seed.
    shape : tuple of int
        Desired weight tensor shape.

    Returns
    -------
    np.ndarray
        Weights uniformly sampled from ``[0, 2π]``.
    """
    rng = np.random.RandomState(seed)
    return rng.uniform(0, 2 * np.pi, size=shape)


def generate_random_weights(shape: Tuple[int, ...]) -> np.ndarray:
    """Generate random weights in ``[0, 2π]`` without seeding.

    Parameters
    ----------
    shape : tuple of int
        Desired weight tensor shape.

    Returns
    -------
    np.ndarray
        Weights uniformly sampled from ``[0, 2π]``.
    """
    return np.random.uniform(0, 2 * np.pi, size=shape)
