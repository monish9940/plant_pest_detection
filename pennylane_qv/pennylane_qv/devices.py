# -*- coding: utf-8 -*-
"""
Quantum Vision — Centralized PennyLane Device Factory

Provides a thread-safe, caching device factory so that every quantum module
in the project shares device instances instead of each creating its own.
"""

import threading
from typing import Any, Dict, List, Optional, Tuple

import pennylane as qml


class DeviceFactory:
    """Thread-safe factory for PennyLane quantum devices with instance caching.

    Ensures that identical device configurations reuse the same device object,
    reducing memory overhead and improving consistency across quantum modules.

    Usage::

        dev = DeviceFactory.get_device(n_wires=4)
        dev_fast = DeviceFactory.get_lightning_device(n_wires=4)
    """

    _cache: Dict[Tuple, Any] = {}
    _lock: threading.Lock = threading.Lock()

    @classmethod
    def get_device(
        cls,
        n_wires: int,
        backend: str = "default.qubit",
        shots: Optional[int] = None,
    ) -> Any:
        """Return a cached PennyLane device for the given configuration.

        Parameters
        ----------
        n_wires : int
            Number of qubits (wires) for the device.
        backend : str
            PennyLane device backend name (e.g. ``"default.qubit"``).
        shots : int or None
            Number of measurement shots. ``None`` for analytic simulation.

        Returns
        -------
        pennylane.Device
            A PennyLane device instance.
        """
        key = (n_wires, backend, shots)
        with cls._lock:
            if key not in cls._cache:
                kwargs: Dict[str, Any] = {"wires": n_wires}
                if shots is not None:
                    kwargs["shots"] = shots
                cls._cache[key] = qml.device(backend, **kwargs)
            return cls._cache[key]

    @classmethod
    def get_lightning_device(cls, n_wires: int, shots: Optional[int] = None) -> Any:
        """Convenience method for the C++-optimised ``lightning.qubit`` backend.

        Falls back to ``default.qubit`` if PennyLane-Lightning is not installed.
        """
        try:
            return cls.get_device(n_wires, backend="lightning.qubit", shots=shots)
        except Exception:
            return cls.get_device(n_wires, backend="default.qubit", shots=shots)

    @classmethod
    def list_available_backends(cls) -> List[str]:
        """List PennyLane device backends available in the current environment."""
        try:
            # PennyLane >= 0.36
            return list(qml.plugin_devices.keys())
        except AttributeError:
            return ["default.qubit", "default.mixed", "lightning.qubit"]

    @classmethod
    def clear_cache(cls) -> None:
        """Remove all cached device instances (useful for testing)."""
        with cls._lock:
            cls._cache.clear()
