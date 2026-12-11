import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { MapPin, RefreshCw, Thermometer, Droplets, CloudRain, Wind, AlertCircle, ShieldCheck } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend);

const WeatherRisk = () => {
  const [location, setLocation] = useState({ lat: '', lon: '' });
  const [weather, setWeather] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth(); // Assume basic auth hook usage

  const fetchRiskData = async (lat, lon) => {
    setLoading(true);
    try {
      // In production, you would fetch real data
      /*
      const weatherRes = await api.get(`/api/weather/current?lat=${lat}&lon=${lon}`);
      const riskRes = await api.get(`/api/weather/risk?lat=${lat}&lon=${lon}`);
      setWeather(weatherRes.data);
      setRiskData(riskRes.data);
      */
      
      // Simulated response for UI development
      setTimeout(() => {
        setWeather({ temp: 28, humidity: 85, rainfall: 12, wind: 15 });
        setRiskData({
          level: 'High',
          score: 75,
          factors: [
            { name: 'High Humidity', impact: 'Favorable for fungal growth' },
            { name: 'Recent Rainfall', impact: 'Spore dispersal' },
            { name: 'Optimal Temperature', impact: 'Accelerates pathogen lifecycle' }
          ],
          actions: [
            'Apply preventive fungicide',
            'Improve field drainage',
            'Prune lower leaves to increase airflow'
          ]
        });
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleAutoDetect = () => {
    setLocationError('');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(4);
          const lon = position.coords.longitude.toFixed(4);
          setLocation({ lat, lon });
          fetchRiskData(lat, lon);
        },
        (error) => {
          setLocationError('Unable to detect location. Please enter manually.');
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  };

  useEffect(() => {
    handleAutoDetect();
  }, []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (location.lat && location.lon) {
      fetchRiskData(location.lat, location.lon);
    }
  };

  const getRiskColor = (level) => {
    switch(level) {
      case 'Low': return ['#10b981', '#064e3b']; // emerald
      case 'Medium': return ['#eab308', '#713f12']; // yellow
      case 'High': return ['#f97316', '#7c2d12']; // orange
      case 'Very High': return ['#ef4444', '#7f1d1d']; // red
      default: return ['#334155', '#0f172a'];
    }
  };

  const chartData = riskData ? {
    datasets: [{
      data: [riskData.score, 100 - riskData.score],
      backgroundColor: [getRiskColor(riskData.level)[0], '#1e293b'],
      borderWidth: 0,
      circumference: 180,
      rotation: 270,
    }]
  } : null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Weather Risk Radar</h1>
            <p className="mt-2 text-slate-400">Hyper-local climate conditions and disease vulnerability</p>
          </div>
          
          <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="flex gap-2">
              <input type="text" placeholder="Latitude" value={location.lat} onChange={(e) => setLocation({...location, lat: e.target.value})} className="w-24 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-slate-200" />
              <input type="text" placeholder="Longitude" value={location.lon} onChange={(e) => setLocation({...location, lon: e.target.value})} className="w-24 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-slate-200" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors text-white">Update</button>
              <button type="button" onClick={handleAutoDetect} className="bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
                <MapPin size={16} className="mr-1" /> Detect
              </button>
            </div>
          </form>
        </motion.div>
        {locationError && <p className="text-red-400 text-sm">{locationError}</p>}

        {loading ? (
          <div className="flex justify-center py-20"><RefreshCw className="animate-spin text-emerald-500 h-12 w-12" /></div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm md:col-span-1 flex flex-col items-center justify-center">
              <h2 className="text-xl font-semibold mb-2 text-slate-300">Disease Risk Meter</h2>
              <div className="w-full relative h-48 flex items-end justify-center overflow-hidden mt-4">
                {chartData && (
                  <div className="w-64">
                    <Doughnut data={chartData} options={{ cutout: '80%', plugins: { tooltip: { enabled: false } }, maintainAspectRatio: false }} />
                  </div>
                )}
                <div className="absolute bottom-4 flex flex-col items-center">
                  <span className="text-4xl font-bold" style={{ color: riskData ? getRiskColor(riskData.level)[0] : '#fff' }}>
                    {riskData?.level || '--'}
                  </span>
                  <span className="text-slate-400 text-sm font-medium">Risk Level</span>
                </div>
              </div>
              <button onClick={() => fetchRiskData(location.lat, location.lon)} className="mt-8 flex items-center text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                <RefreshCw size={14} className="mr-1" /> Auto-refresh
              </button>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm md:col-span-2">
              <h2 className="text-xl font-semibold mb-6 text-slate-300">Current Conditions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 h-[calc(100%-3rem)] content-center">
                <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <Thermometer className="text-orange-400 mb-3 h-8 w-8" />
                  <span className="text-3xl font-bold text-slate-200">{weather?.temp || '--'}°C</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider mt-2">Temperature</span>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <Droplets className="text-cyan-400 mb-3 h-8 w-8" />
                  <span className="text-3xl font-bold text-slate-200">{weather?.humidity || '--'}%</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider mt-2">Humidity</span>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <CloudRain className="text-blue-400 mb-3 h-8 w-8" />
                  <span className="text-3xl font-bold text-slate-200">{weather?.rainfall || '--'}mm</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider mt-2">Rainfall</span>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 flex flex-col items-center text-center">
                  <Wind className="text-teal-400 mb-3 h-8 w-8" />
                  <span className="text-3xl font-bold text-slate-200">{weather?.wind || '--'}km/h</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider mt-2">Wind</span>
                </div>
              </div>
            </motion.div>

            {riskData && (
              <>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm md:col-span-1">
                  <h3 className="text-lg font-semibold mb-4 text-amber-400 flex items-center"><AlertCircle className="mr-2" size={20} /> Risk Factors</h3>
                  <div className="space-y-4">
                    {riskData.factors.map((factor, i) => (
                      <div key={i} className="border-l-2 border-amber-500 pl-3">
                        <p className="font-medium text-slate-200">{factor.name}</p>
                        <p className="text-sm text-slate-400">{factor.impact}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm md:col-span-2 bg-gradient-to-br from-slate-800/50 to-emerald-900/20">
                  <h3 className="text-lg font-semibold mb-4 text-emerald-400 flex items-center"><ShieldCheck className="mr-2" size={20} /> Preventive Actions</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {riskData.actions.map((action, i) => (
                      <div key={i} className="bg-slate-900/60 p-4 rounded-xl flex items-start h-full">
                        <div className="bg-emerald-500/20 p-2 rounded-lg mr-3 shrink-0">
                          <ShieldCheck className="text-emerald-400" size={16} />
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed">{action}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherRisk;
