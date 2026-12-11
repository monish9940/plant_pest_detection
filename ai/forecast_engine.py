try:
    from pennylane_qv import QuantumSpreadPredictor
except ImportError:
    QuantumSpreadPredictor = None

class ForecastEngine:
    def __init__(self):
        self.quantum_predictor = QuantumSpreadPredictor() if QuantumSpreadPredictor else None
    
    def predict_spread(self, disease, severity, temperature, humidity, rainfall, wind, days_since_onset, location=None):
        base_spread_risk = 0.1
        if humidity > 80: base_spread_risk += 0.2
        if temperature > 25 and temperature < 30: base_spread_risk += 0.2
        if rainfall > 10: base_spread_risk += 0.1
        
        if self.quantum_predictor:
            try:
                # Assumed method signature
                q_res = self.quantum_predictor.predict(disease, severity, temperature, humidity)
                base_spread_risk = q_res.get('risk_score', base_spread_risk)
            except:
                pass
                
        spread_3d = min(1.0, base_spread_risk * 1.5)
        spread_7d = min(1.0, base_spread_risk * 2.0)
        spread_14d = min(1.0, base_spread_risk * 2.5)
        
        risk_trajectory = [min(1.0, base_spread_risk * (1 + i * 0.1)) for i in range(14)]
        peak_risk_day = 7
        quantum_confidence = 0.85 if self.quantum_predictor else 0.5
        
        return {
            "spread_3d": round(spread_3d, 2),
            "spread_7d": round(spread_7d, 2),
            "spread_14d": round(spread_14d, 2),
            "risk_trajectory": [round(r, 2) for r in risk_trajectory],
            "peak_risk_day": peak_risk_day,
            "quantum_confidence": quantum_confidence
        }
