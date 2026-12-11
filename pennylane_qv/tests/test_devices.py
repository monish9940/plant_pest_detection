# -*- coding: utf-8 -*-
"""Tests for the DeviceFactory centralized device management."""

import pytest
from pennylane_qv.devices import DeviceFactory


class TestDeviceFactory:
    def setup_method(self):
        DeviceFactory.clear_cache()

    def test_get_device_returns_device(self):
        dev = DeviceFactory.get_device(n_wires=4)
        assert dev is not None
        assert len(dev.wires) == 4

    def test_device_caching_same_config(self):
        dev1 = DeviceFactory.get_device(n_wires=4, backend="default.qubit")
        dev2 = DeviceFactory.get_device(n_wires=4, backend="default.qubit")
        assert dev1 is dev2

    def test_different_configs_different_devices(self):
        dev_4 = DeviceFactory.get_device(n_wires=4)
        dev_6 = DeviceFactory.get_device(n_wires=6)
        assert dev_4 is not dev_6

    def test_different_wire_counts(self):
        dev2 = DeviceFactory.get_device(n_wires=2)
        dev3 = DeviceFactory.get_device(n_wires=3)
        assert len(dev2.wires) == 2
        assert len(dev3.wires) == 3

    def test_list_available_backends(self):
        backends = DeviceFactory.list_available_backends()
        assert isinstance(backends, list)
        assert len(backends) > 0

    def test_clear_cache(self):
        DeviceFactory.get_device(n_wires=2)
        assert len(DeviceFactory._cache) > 0
        DeviceFactory.clear_cache()
        assert len(DeviceFactory._cache) == 0

    def test_lightning_fallback(self):
        dev = DeviceFactory.get_lightning_device(n_wires=3)
        assert dev is not None
        assert len(dev.wires) == 3
