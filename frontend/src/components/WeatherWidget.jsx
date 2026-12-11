import React, { useState, useEffect } from 'react';
import { CloudSun, Thermometer, Droplets, Wind, Sun, AlertTriangle } from 'lucide-react';

const WeatherWidget = () => {
  const [weather, setWeather] = useState({
    temp: 29.5,
    humidity: 78,
    soilMoisture: 42,
    windSpeed: 12.4,
    uvIndex: 6,
    condition: 'Partly Cloudy',
    alert: 'High Humidity: Fungal Spore Spreading Risk Alert'
  });

  // Small dynamic updates to feel alive
  useEffect(() => {
    const timer = setInterval(() => {
      setWeather(prev => ({
        ...prev,
        temp: parseFloat((28.0 + Math.random() * 3).toFixed(1)),
        humidity: Math.floor(75 + Math.random() * 8),
        soilMoisture: Math.floor(40 + Math.random() * 5),
        windSpeed: parseFloat((10.0 + Math.random() * 4).toFixed(1))
      }));
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-full min-h-[220px]">
      
      {/* Dynamic Background Glow */}
      <div className="absolute -right-16 -top-16 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl animate-pulse-slow"></div>

      {/* Header info */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">Microclimate Monitor</span>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 mt-0.5">
            Southern Farm Sector C
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 bg-cyan-950/30 border border-cyan-500/20 px-2.5 py-1 rounded-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
          LIVE TELEMETRY
        </div>
      </div>

      {/* Temperature Display */}
      <div className="flex items-center gap-6 my-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <CloudSun className="w-8 h-8" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-start">
            <span className="text-4xl font-extrabold tracking-tight text-slate-100">{weather.temp}</span>
            <span className="text-lg font-bold text-cyan-400">°C</span>
          </div>
          <span className="text-xs text-slate-400 mt-0.5 font-medium">{weather.condition}</span>
        </div>
      </div>

      {/* Telemetry Grid */}
      <div className="grid grid-cols-4 gap-4 border-t border-emerald-500/10 pt-4 text-slate-300">
        <div className="flex flex-col items-center">
          <Droplets className="w-4 h-4 text-blue-400 mb-1" />
          <span className="text-[10px] text-slate-500 font-medium">Humidity</span>
          <span className="text-xs font-mono font-semibold mt-0.5">{weather.humidity}%</span>
        </div>
        <div className="flex flex-col items-center">
          <Thermometer className="w-4 h-4 text-emerald-400 mb-1" />
          <span className="text-[10px] text-slate-500 font-medium">Soil Moist.</span>
          <span className="text-xs font-mono font-semibold mt-0.5">{weather.soilMoisture}%</span>
        </div>
        <div className="flex flex-col items-center">
          <Wind className="w-4 h-4 text-slate-400 mb-1" />
          <span className="text-[10px] text-slate-500 font-medium">Wind</span>
          <span className="text-xs font-mono font-semibold mt-0.5">{weather.windSpeed} km/h</span>
        </div>
        <div className="flex flex-col items-center">
          <Sun className="w-4 h-4 text-amber-400 mb-1" />
          <span className="text-[10px] text-slate-500 font-medium">UV Index</span>
          <span className="text-xs font-mono font-semibold mt-0.5">{weather.uvIndex} (High)</span>
        </div>
      </div>

      {/* Warning alert bar */}
      {weather.alert && (
        <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-[10px] font-medium leading-tight">{weather.alert}</span>
        </div>
      )}

    </div>
  );
};

export default WeatherWidget;
