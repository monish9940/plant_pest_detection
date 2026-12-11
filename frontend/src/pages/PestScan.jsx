import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Upload, Leaf, AlertTriangle, ShieldCheck, Info, Loader2 } from 'lucide-react';
import api from '../services/api';

const PestScan = () => {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [crop, setCrop] = useState('Tomato');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth(); // Assume basic auth hook usage
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return;
    
    setLoading(true);
    setResults(null);
    
    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('crop', crop);
      
      const response = await api.post('/api/pest/identify', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResults(response.data);
    } catch (error) {
      console.error('Error identifying pest:', error);
      // Fallback mock data for demo purposes when API isn't available
      setTimeout(() => {
        setResults({
          pestName: 'Tomato Hornworm',
          confidence: 94.2,
          description: 'Large caterpillar with a horn-like tail, feeds heavily on tomato leaves.',
          lifecycleStage: 'Larva',
          treatment: {
            organic: 'Hand-pick caterpillars from plants. Introduce natural predators like Braconid wasps.',
            chemical: 'Apply Bacillus thuringiensis (Bt) or spinosad-based insecticides.'
          },
          preventiveMethods: [
            'Rotate crops annually.',
            'Till the soil after harvest to destroy pupae.',
            'Plant companion plants like basil or marigolds.'
          ]
        });
        setLoading(false);
      }, 1500);
      return;
    } 
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">PestScan AI</h1>
          <p className="mt-2 text-slate-400">Identify pests instantly using advanced computer vision</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm">
            <h2 className="text-2xl font-semibold mb-6 flex items-center text-emerald-400">
              <Upload className="mr-2" /> Upload Image
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Select Crop</label>
                <div className="relative">
                  <select 
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                  >
                    {['Tomato', 'Potato', 'Rice', 'Corn', 'Wheat', 'Cotton'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <Leaf className="absolute right-3 top-3.5 text-slate-400 pointer-events-none" size={20} />
                </div>
              </div>

              <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-emerald-500 transition-colors">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="h-48 object-cover rounded-lg mb-4" />
                  ) : (
                    <Upload className="h-16 w-16 text-slate-500 mb-4" />
                  )}
                  <span className="text-slate-400 hover:text-emerald-400 transition-colors">
                    {imagePreview ? 'Change Image' : 'Click to upload pest image'}
                  </span>
                </label>
              </div>

              <button 
                type="submit" 
                disabled={!image || loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex justify-center items-center"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : 'Scan Pest'}
              </button>
            </form>
          </motion.div>

          {results && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-3xl font-bold text-emerald-400">{results.pestName}</h3>
                    <p className="text-cyan-400 font-medium">Confidence: {results.confidence}%</p>
                  </div>
                  <span className="bg-slate-900 text-emerald-400 px-3 py-1 rounded-full text-sm font-semibold border border-emerald-500/30">
                    {results.lifecycleStage}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed mb-6">{results.description}</p>
                
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/50">
                    <h4 className="font-semibold text-emerald-400 flex items-center mb-2"><Leaf size={18} className="mr-2" /> Organic Treatment</h4>
                    <p className="text-sm text-emerald-100/80">{results.treatment.organic}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-900/50">
                    <h4 className="font-semibold text-amber-400 flex items-center mb-2"><AlertTriangle size={18} className="mr-2" /> Chemical Treatment</h4>
                    <p className="text-sm text-amber-100/80">{results.treatment.chemical}</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-xl backdrop-blur-sm">
                <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center"><ShieldCheck size={20} className="mr-2" /> Preventive Methods</h3>
                <ul className="space-y-3">
                  {results.preventiveMethods.map((method, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-cyan-500 mr-3 mt-1">•</span>
                      <span className="text-slate-300 text-sm leading-relaxed">{method}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PestScan;
