import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, AlertTriangle, ChevronRight, Activity, ThermometerSun, MapPin } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

const Forecast = () => {
  const [formData, setFormData] = useState({
    diseaseName: 'Late Blight',
    severity: 'Low',
    temperature: 22,
    humidity: 75,
    rainfall: 5,
    windSpeed: 10,
    daysSinceOnset: 2
  });
  
  const [loading, setLoading] = useState(false);
  const [forecastData, setForecastData] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth(); // Assume basic auth hook usage

  const handleAutoDetect = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(() => {
        // Just simulate auto-fill based on location
        setFormData(prev => ({
          ...prev,
          temperature: 26,
          humidity: 82,
          rainfall: 12,
          windSpeed: 15
        }));
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // In production:
      // const response = await api.post('/api/forecast/spread', formData);
      // setForecastData(response.data);

      // Simulation:
      setTimeout(() => {
        const labels = Array.from({length: 14}, (_, i) => `Day ${i+1}`);
        const dataPoints = [10, 15, 25, 40, 60, 75, 85, 90, 88, 80, 70, 55, 40, 30];
        
        setForecastData({
          probabilities: {
            day3: 25,
            day7: 85,
            day14: 30
          },
          chartData: {
            labels,
            datasets: [
              {
                fill: true,
                label: 'Spread Risk Probability (%)',
                data: dataPoints,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                pointBackgroundColor: '#059669',
              }
            ]
          },
          peakDay: 8,
          history: [
            { date: '2023-10-01', disease: 'Late Blight', peakRisk: '85%', actual: 'High' },
            { date: '2023-09-15', disease: 'Leaf Spot', peakRisk: '45%', actual: 'Moderate' },
            { date: '2023-08-22', disease: 'Powdery Mildew', peakRisk: '92%', actual: 'Severe' }
          ]
        });
        setLoading(false);
      }, 1200);
    } catch (error) {
      console.error('Forecast failed', error);
      setLoading(false);
    }
  };

  const getRiskColorClass = (prob) => {
    if (prob < 30) return 'bg-emerald-900/40 border-emerald-500/50 text-emerald-400';
    if (prob < 70) return 'bg-amber-900/40 border-amber-500/50 text-amber-400';
    return 'bg-red-900/40 border-red-500/50 text-red-400';
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false }
    },
    scales: {
      y: { min: 0, max: 100, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Disease Spread Forecast</h1>
          <p className="mt-2 text-slate-400">Predictive analytics for pathogen progression over 14 days</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
            <div className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold flex items-center text-emerald-400"><Activity className="mr-2" /> Parameters</h2>
                <button onClick={handleAutoDetect} type="button" className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded flex items-center transition-colors text-cyan-300">
                  <MapPin size={12} className="mr-1" /> Auto-fill Weather
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Disease Name</label>
                  <select value={formData.diseaseName} onChange={(e) => setFormData({...formData, diseaseName: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500">
                    <option>Late Blight</option>
                    <option>Early Blight</option>
                    <option>Powdery Mildew</option>
                    <option>Downy Mildew</option>
                    <option>Rust</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Current Severity</label>
                  <select value={formData.severity} onChange={(e) => setFormData({...formData, severity: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500">
                    <option>Low</option>
                    <option>Moderate</option>
                    <option>High</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Temp (°C)</label>
                    <input type="number" value={formData.temperature} onChange={(e) => setFormData({...formData, temperature: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Humidity (%)</label>
                    <input type="number" value={formData.humidity} onChange={(e) => setFormData({...formData, humidity: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Rain (mm)</label>
                    <input type="number" value={formData.rainfall} onChange={(e) => setFormData({...formData, rainfall: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Wind (km/h)</label>
                    <input type="number" value={formData.windSpeed} onChange={(e) => setFormData({...formData, windSpeed: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Days Since Onset</label>
                  <input type="number" min="0" value={formData.daysSinceOnset} onChange={(e) => setFormData({...formData, daysSinceOnset: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500" />
                </div>

                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02] mt-6 flex justify-center items-center disabled:opacity-50">
                  {loading ? 'Analyzing...' : 'Generate Forecast'}
                </button>
              </form>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-6">
            {forecastData ? (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div className={`glass-card p-6 rounded-2xl border ${getRiskColorClass(forecastData.probabilities.day3)} shadow-lg flex flex-col items-center justify-center text-center`}>
                    <span className="text-xs uppercase tracking-widest opacity-80 mb-2">3-Day Risk</span>
                    <span className="text-4xl font-bold">{forecastData.probabilities.day3}%</span>
                  </div>
                  <div className={`glass-card p-6 rounded-2xl border ${getRiskColorClass(forecastData.probabilities.day7)} shadow-lg flex flex-col items-center justify-center text-center`}>
                    <span className="text-xs uppercase tracking-widest opacity-80 mb-2">7-Day Risk</span>
                    <span className="text-4xl font-bold">{forecastData.probabilities.day7}%</span>
                  </div>
                  <div className={`glass-card p-6 rounded-2xl border ${getRiskColorClass(forecastData.probabilities.day14)} shadow-lg flex flex-col items-center justify-center text-center`}>
                    <span className="text-xs uppercase tracking-widest opacity-80 mb-2">14-Day Risk</span>
                    <span className="text-4xl font-bold">{forecastData.probabilities.day14}%</span>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm relative">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-slate-200 flex items-center"><TrendingUp className="mr-2 text-emerald-400" size={20} /> 14-Day Trajectory</h3>
                    <div className="bg-slate-900/80 px-3 py-1 rounded text-sm text-red-400 border border-red-900/50 flex items-center">
                      <AlertTriangle size={14} className="mr-2" /> Peak Risk: Day {forecastData.peakDay}
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <Line data={forecastData.chartData} options={chartOptions} />
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm overflow-hidden">
                  <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center"><Calendar className="mr-2 text-cyan-400" size={20} /> Forecast History</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                      <thead className="bg-slate-900/50 text-slate-400">
                        <tr>
                          <th className="px-4 py-3 rounded-tl-lg">Date</th>
                          <th className="px-4 py-3">Disease</th>
                          <th className="px-4 py-3">Peak Forecast</th>
                          <th className="px-4 py-3 rounded-tr-lg">Actual</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/50">
                        {forecastData.history.map((row, i) => (
                          <tr key={i} className="hover:bg-slate-700/20 transition-colors">
                            <td className="px-4 py-3">{row.date}</td>
                            <td className="px-4 py-3 font-medium text-emerald-400">{row.disease}</td>
                            <td className="px-4 py-3">{row.peakRisk}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded text-xs border ${row.actual === 'Severe' ? 'border-red-500/30 text-red-400 bg-red-500/10' : row.actual === 'High' ? 'border-amber-500/30 text-amber-400 bg-amber-500/10' : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'}`}>
                                {row.actual}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-2xl text-slate-500">
                <ThermometerSun size={48} className="mb-4 opacity-50" />
                <p>Configure parameters and generate forecast to view insights</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Forecast;
