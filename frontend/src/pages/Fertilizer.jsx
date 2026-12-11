import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Leaf, Calendar, Droplets, Info, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Fertilizer = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    crop: '',
    growthStage: 'Seedling',
    disease: '',
    soilCondition: 'Loamy'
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
      const response = await api.post('/api/fertilizer/recommend', formData);
      setResults(response.data);
    } catch (err) {
      setError('Failed to fetch fertilizer recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const npkChartData = results ? {
    labels: ['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)'],
    datasets: [
      {
        label: 'Recommended Ratio',
        data: [results.npk?.n || 30, results.npk?.p || 20, results.npk?.k || 50],
        backgroundColor: [
          'rgba(52, 211, 153, 0.8)', // Emerald
          'rgba(56, 189, 248, 0.8)', // Cyan
          'rgba(167, 139, 250, 0.8)'  // Purple
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(14, 165, 233)',
          'rgb(139, 92, 246)'
        ],
        borderWidth: 1,
      },
    ],
  } : null;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2">
            Fertilizer Intelligence
          </h1>
          <p className="text-gray-400">Precision nutrient mapping based on soil conditions and growth stages.</p>
        </header>

        <form onSubmit={handleSubmit} className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Crop Type</label>
              <select
                name="crop"
                value={formData.crop}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select Crop</option>
                <option value="wheat">Wheat</option>
                <option value="corn">Corn</option>
                <option value="soybean">Soybean</option>
                <option value="cotton">Cotton</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Growth Stage</label>
              <select
                name="growthStage"
                value={formData.growthStage}
                onChange={handleInputChange}
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Seedling">Seedling</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Fruiting">Fruiting</option>
                <option value="Harvest">Harvest</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Soil Condition</label>
              <select
                name="soilCondition"
                value={formData.soilCondition}
                onChange={handleInputChange}
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Sandy">Sandy</option>
                <option value="Loamy">Loamy</option>
                <option value="Clay">Clay</option>
                <option value="Silty">Silty</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-400">Recent Disease (Opt)</label>
              <input
                type="text"
                name="disease"
                value={formData.disease}
                onChange={handleInputChange}
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
                placeholder="e.g. Blight"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Droplets className="w-5 h-5" />}
              Analyze Soil
            </button>
          </div>
        </form>

        {error && (
          <div className="text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/20">{error}</div>
        )}

        {results && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* NPK Values & Chart */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50">
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
                  <Leaf className="w-6 h-6 text-emerald-400" /> Primary Nutrients (NPK)
                </h2>
                
                <div className="grid grid-cols-3 gap-4 mb-8">
                  {['N', 'P', 'K'].map((nutrient, i) => (
                    <div key={nutrient} className="bg-gray-900/50 rounded-xl p-4 text-center border border-gray-700">
                      <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-1">
                        {results.npk?.[nutrient.toLowerCase()] || [30, 20, 50][i]}
                      </div>
                      <div className="text-sm font-medium text-gray-400">{['Nitrogen', 'Phosphorus', 'Potassium'][i]}</div>
                      <div className="text-xs text-gray-500 mt-1">kg/hectare</div>
                    </div>
                  ))}
                </div>

                <div className="h-64">
                  <Bar 
                    data={npkChartData} 
                    options={{ 
                      responsive: true, 
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { grid: { color: 'rgba(255,255,255,0.1)' } }, x: { grid: { display: false } } }
                    }} 
                  />
                </div>
              </div>

              {/* Organic Recs */}
              <div className="glass-card p-6 rounded-2xl bg-gradient-to-br from-emerald-900/20 to-gray-800/50 border border-emerald-500/20">
                <h3 className="text-xl font-semibold text-emerald-400 mb-4">Organic Alternatives</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(results.organicFertilizers || [
                    { name: 'Composted Manure', amount: '5 tons/ha', benefit: 'Improves soil structure and provides slow-release N' },
                    { name: 'Bone Meal', amount: '200 kg/ha', benefit: 'Excellent source of Phosphorus for root development' }
                  ]).map((item, i) => (
                    <div key={i} className="bg-black/20 p-4 rounded-xl">
                      <h4 className="font-medium text-gray-200">{item.name}</h4>
                      <p className="text-emerald-400 text-sm mt-1">{item.amount}</p>
                      <p className="text-gray-400 text-sm mt-2">{item.benefit}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Micronutrients & Schedule */}
            <div className="space-y-6">
              <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5" /> Micronutrients
                </h3>
                <ul className="space-y-3">
                  {(results.micronutrients || [
                    { name: 'Zinc', status: 'Deficient', action: 'Apply 5kg/ha ZnSO4' },
                    { name: 'Iron', status: 'Optimal', action: 'Maintain current levels' },
                    { name: 'Boron', status: 'Marginal', action: 'Foliar spray recommended' }
                  ]).map((micro, i) => (
                    <li key={i} className="flex justify-between items-center p-3 bg-gray-900/50 rounded-lg border border-gray-700/50">
                      <div>
                        <span className="block text-gray-200 font-medium">{micro.name}</span>
                        <span className="text-xs text-gray-400">{micro.action}</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        micro.status === 'Deficient' ? 'bg-red-500/20 text-red-400' :
                        micro.status === 'Marginal' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {micro.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-400" /> Application Schedule
                </h3>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-700 before:to-transparent">
                  {(results.schedule || [
                    { phase: 'Basal', time: 'Before Sowing', action: 'Apply 50% N, 100% P, 50% K' },
                    { phase: 'Top Dressing 1', time: '30 Days', action: 'Apply 25% N' },
                    { phase: 'Top Dressing 2', time: '60 Days', action: 'Apply 25% N, 50% K' }
                  ]).map((sch, i) => (
                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-gray-800 bg-emerald-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"></div>
                      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-lg bg-gray-900/50 border border-gray-700 shadow">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-gray-200">{sch.phase}</span>
                          <span className="text-xs text-emerald-400">{sch.time}</span>
                        </div>
                        <p className="text-sm text-gray-400">{sch.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Fertilizer;
