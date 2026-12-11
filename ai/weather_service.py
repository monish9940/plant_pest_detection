import requests
from pennylane_qv import QuantumRiskPredictor

class WeatherService:
    BASE_URL = 'https://api.open-meteo.com/v1/forecast'
    
    def __init__(self):
        self.quantum_risk = QuantumRiskPredictor(n_qubits=4, n_layers=2)
    
    def get_weather(self, latitude, longitude):
        try:
            params = {
                'latitude': latitude,
                'longitude': longitude,
                'current_weather': True,
                'hourly': 'relative_humidity_2m,rain,wind_speed_10m',
                'daily': 'temperature_2m_max,temperature_2m_min,precipitation_sum',
                'timezone': 'auto'
            }
            response = requests.get(self.BASE_URL, params=params, timeout=10)
            data = response.json()
            
            current = data.get('current_weather', {})
            hourly = data.get('hourly', {})
            
            temp = current.get('temperature', 25.0)
            wind = current.get('windspeed', 10.0)
            
            # Open-Meteo current_weather doesn't have humidity/rain, we take first hourly
            humidity = hourly.get('relative_humidity_2m', [60])[0] if 'relative_humidity_2m' in hourly else 60
            rainfall = hourly.get('rain', [0])[0] if 'rain' in hourly else 0
            
            return {
                'temperature': temp,
                'humidity': humidity,
                'wind': wind,
                'rainfall': rainfall
            }
        except Exception as e:
            print(f"Weather API Error: {e}")
            return {
                'temperature': 25.0,
                'humidity': 65.0,
                'wind': 12.0,
                'rainfall': 0.0
            }
            
    def assess_disease_risk(self, latitude, longitude):
        weather = self.get_weather(latitude, longitude)
        
        # Normalize features for quantum circuit (0 to pi)
        # Temp (0-50C), Hum (0-100%), Wind (0-50km/h), Rain (0-20mm)
        norm_temp = (weather['temperature'] / 50.0) * 3.14
        norm_hum = (weather['humidity'] / 100.0) * 3.14
        norm_wind = (weather['wind'] / 50.0) * 3.14
        norm_rain = (weather['rainfall'] / 20.0) * 3.14
        
        features = [norm_temp, norm_hum, norm_wind, norm_rain]
        
        risk_result = self.quantum_risk.predict_risk(features)
        
        return {
            'weather': weather,
            'risk_level': risk_result['risk_level'],
            'risk_score': risk_result['risk_score'],
            'quantum_features': risk_result['quantum_features'],
            'preventive_actions': [
                "Monitor crop closely",
                "Ensure proper drainage",
                "Apply preventive fungicides if risk is high"
            ]
        }
