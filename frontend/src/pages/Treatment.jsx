import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sprout, FlaskConical, AlertTriangle, Clock, CircleDollarSign, Activity, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Treatment = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    disease: '',
    crop: '',
    severity: 'low',
    severityPercentage: 50
  });
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/treatment/recommend', formData);
      setResults(response.data);
    } catch (err) {
      setError('Failed to fetch treatment recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2">
            AI Treatment Recommendation
          </h1>
          <p className="text-gray-400">Generate optimal organic and chemical treatment plans based on crop conditions.</p>
        </header>

        <form onSubmit={handleSubmit} className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Disease/Condition</label>
              <input
                type="text"
                name="disease"
                value={formData.disease}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                placeholder="e.g. Powdery Mildew"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Crop Type</label>
              <select
                name="crop"
                value={formData.crop}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="">Select Crop</option>
                <option value="wheat">Wheat</option>
                <option value="corn">Corn</option>
                <option value="rice">Rice</option>
                <option value="tomato">Tomato</option>
                <option value="potato">Potato</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Severity Level</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleInputChange}
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">
                Severity % ({formData.severityPercentage}%)
              </label>
              <input
                type="range"
                name="severityPercentage"
                min="0"
                max="100"
                value={formData.severityPercentage}
                onChange={handleInputChange}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Activity className="w-5 h-5" />}
              Generate Plan
            </button>
          </div>
        </form>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl flex items-center gap-3">
            <AlertTriangle className="w-5 h-5" />
            <p>{error}</p>
          </motion.div>
        )}

        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Organic Treatments */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-emerald-400 flex items-center gap-2">
                  <Sprout className="w-6 h-6" /> Organic Pathway
                </h2>
                {results.organic?.map((treatment, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-card p-6 rounded-2xl bg-emerald-900/20 border border-emerald-500/30 hover:border-emerald-500/50 transition-colors"
                  >
                    <h3 className="text-lg font-medium text-white mb-2">{treatment.name}</h3>
                    <p className="text-gray-400 text-sm mb-4">{treatment.description}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black/20 p-3 rounded-lg">
                        <span className="text-xs text-emerald-400 uppercase tracking-wider block mb-1">Dosage</span>
                        <span className="text-sm font-medium">{treatment.dosage}</span>
                      </div>
                      <div className="bg-black/20 p-3 rounded-lg">
                        <span className="text-xs text-emerald-400 uppercase tracking-wider block mb-1">Frequency</span>
                        <span className="text-sm font-medium">{treatment.frequency}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Chemical Treatments */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-amber-400 flex items-center gap-2">
                  <FlaskConical className="w-6 h-6" /> Chemical Pathway
                </h2>
                {results.chemical?.map((treatment, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-card p-6 rounded-2xl bg-amber-900/20 border border-amber-500/30 hover:border-amber-500/50 transition-colors"
                  >
                    <h3 className="text-lg font-medium text-white mb-2">{treatment.name}</h3>
                    <p className="text-gray-400 text-sm mb-4">{treatment.description}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black/20 p-3 rounded-lg">
                        <span className="text-xs text-amber-400 uppercase tracking-wider block mb-1">Dosage</span>
                        <span className="text-sm font-medium">{treatment.dosage}</span>
                      </div>
                      <div className="bg-black/20 p-3 rounded-lg">
                        <span className="text-xs text-amber-400 uppercase tracking-wider block mb-1">Frequency</span>
                        <span className="text-sm font-medium">{treatment.frequency}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Supplementary Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-gray-200">Schedule</h4>
                </div>
                <div className="space-y-2">
                  {results.schedule?.map((s, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Day {s.day}</span>
                      <span className="text-gray-200">{s.action}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                    <Activity className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-gray-200">Recovery Est.</h4>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-white">{results.recoveryDays || 14}</span>
                  <span className="text-gray-400 mb-1">days</span>
                </div>
                <div className="w-full bg-gray-700 h-2 rounded-full mt-4">
                  <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full w-3/4"></div>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl bg-red-900/10 border border-red-500/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-red-400">Precautions</h4>
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  {results.precautions?.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ArrowRight className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-green-500/20 rounded-lg text-green-400">
                    <CircleDollarSign className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-gray-200">Cost Est.</h4>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Organic Total</span>
                    <span className="text-emerald-400 font-medium">${results.cost?.organic || '120.00'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Chemical Total</span>
                    <span className="text-amber-400 font-medium">${results.cost?.chemical || '85.00'}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Treatment;
