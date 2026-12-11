# -*- coding: utf-8 -*-
"""Legacy setup.py for backward compatibility with older pip versions."""
from setuptools import setup, find_packages

setup(
    name="pennylane-qv",
    version="1.0.0",
    description="PennyLane Quantum Computing Package for Quantum Vision Agriculture Platform",
    author="Quantum Vision Team",
    license="MIT",
    packages=find_packages(),
    python_requires=">=3.9",
    install_requires=[
        "pennylane>=0.45.0",
        "numpy>=1.21.0",
    ],
    extras_require={
        "lightning": ["pennylane-lightning>=0.45.0"],
        "keras": ["tensorflow>=2.10.0"],
        "dev": ["pytest>=7.0", "pytest-cov"],
    },
)
