# pennylane-qv — Quantum Vision PennyLane Package

A unified PennyLane quantum computing library for the **Quantum Vision Agricultural Monitoring Platform**. Consolidates all quantum functionality into a single installable package with shared device management, reusable circuit templates, and domain-specific quantum modules.

## Installation

```bash
# From the project root (editable/development install)
cd pennylane_qv
pip install -e .

# With all optional dependencies
pip install -e ".[all]"

# Individual extras
pip install -e ".[lightning]"   # C++ optimized simulator
pip install -e ".[keras]"      # TensorFlow/Keras integration
pip install -e ".[dev]"        # Testing tools
```

## Architecture

```
pennylane_qv/
├── devices.py              # Centralized device factory (singleton + caching)
├── circuits.py             # Reusable circuit templates (ansatz library)
├── embeddings.py           # Feature encoding & normalization
├── utils.py                # Shared helpers (Bloch coords, risk levels, weights)
├── classifier.py           # QuantumClassifier — feature classification
├── engine.py               # QuantumEngine — core confidence scoring
├── risk_predictor.py       # QuantumRiskPredictor — weather risk assessment
├── severity_predictor.py   # QuantumSeverityPredictor — severity refinement
├── severity_optimizer.py   # QuantumSeverityOptimizer — multi-feature severity
├── spread_predictor.py     # QuantumSpreadPredictor — disease propagation
├── treatment_optimizer.py  # QuantumTreatmentOptimizer — organic vs chemical
├── weather_optimizer.py    # QuantumWeatherOptimizer — weather-based risk
├── visualizer.py           # QuantumVisualizer — circuit diagrams & Bloch spheres
└── keras_layer.py          # Hybrid QNN Keras integration
```

## Quick Start

### Disease Classification
```python
from pennylane_qv import QuantumClassifier

classifier = QuantumClassifier(n_qubits=4, n_layers=3)
result = classifier.classify([0.5, 0.3, 0.8, 0.1])
print(f"Confidence: {result['quantum_confidence']:.2%}")
print(f"Bloch coordinates: {result['bloch_coordinates']}")
```

### Quantum Confidence Engine
```python
from pennylane_qv import QuantumEngine

engine = QuantumEngine(n_qubits=4, n_layers=2)
confidence = engine.get_quantum_confidence(prediction_vector)
```

### Weather Risk Assessment
```python
from pennylane_qv import QuantumRiskPredictor

predictor = QuantumRiskPredictor(n_qubits=4, n_layers=2)
risk = predictor.predict_risk([norm_temp, norm_humidity, norm_wind, norm_rain])
print(f"Risk: {risk['risk_level']} ({risk['risk_score']:.1f}/100)")
```

### Disease Spread Forecasting
```python
from pennylane_qv import QuantumSpreadPredictor

spreader = QuantumSpreadPredictor(n_qubits=6, n_layers=3)
forecast = spreader.predict_spread(
    current_severity=35.0, temperature=28.0,
    humidity=85.0, rainfall=12.0,
    wind=15.0, days_since_onset=5.0
)
print(f"7-day spread risk: {forecast['spread_7d']:.2%}")
```

### Treatment Optimization
```python
from pennylane_qv import QuantumTreatmentOptimizer

optimizer = QuantumTreatmentOptimizer(n_qubits=3, n_layers=2)
rec = optimizer.optimize_treatment(severity_pct=45.0, confidence=0.92)
print(f"Recommended: {rec['recommended_primary']}")
```

### Hybrid QNN Training
```python
from pennylane_qv.keras_layer import build_hybrid_model

model = build_hybrid_model(num_classes=38, n_qubits=4, n_layers=2)
model.summary()
model.fit(train_dataset, epochs=5)
```

## API Reference

| Module | Class/Function | Description |
|--------|---------------|-------------|
| `devices` | `DeviceFactory` | Thread-safe cached PennyLane device creation |
| `circuits` | `build_qnode()` | Factory for pre-configured variational QNodes |
| `embeddings` | `normalize_features()` | Pad/truncate + normalize features to angle range |
| `classifier` | `QuantumClassifier` | Full classification with Bloch sphere visualization |
| `engine` | `QuantumEngine` | Core quantum confidence scoring |
| `risk_predictor` | `QuantumRiskPredictor` | Weather-based disease risk prediction |
| `severity_predictor` | `QuantumSeverityPredictor` | Quantum-adjusted severity estimation |
| `severity_optimizer` | `QuantumSeverityOptimizer` | Multi-feature severity optimization |
| `spread_predictor` | `QuantumSpreadPredictor` | 14-day disease spread forecasting |
| `treatment_optimizer` | `QuantumTreatmentOptimizer` | Organic vs chemical treatment ranking |
| `weather_optimizer` | `QuantumWeatherOptimizer` | Weather condition risk analysis |
| `visualizer` | `QuantumVisualizer` | Circuit diagrams and visualization data |
| `keras_layer` | `build_hybrid_model()` | MobileNetV2 + QNN hybrid model |

## Running Tests

```bash
cd pennylane_qv
pip install -e ".[dev]"
python -m pytest tests/ -v
```

## License

MIT
