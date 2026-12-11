import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Droplets, Calendar } from 'lucide-react';

const FertilizerCard = ({ recommendation }) => {
  if (!recommendation) return null;
  const { npk = { n: 0, p: 0, k: 0 }, micronutrients = [], organicFertilizer, applicationInterval } = recommendation;

  const CircularProgress = ({ value, label, color }) => {
    const radius = 30;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <svg className="transform -rotate-90 w-20 h-20">
            <circle cx="40" cy="40" r={radius} stroke="rgba(55, 65, 81, 1)" strokeWidth="6" fill="transparent" />
            <motion.circle 
              cx="40" 
              cy="40" 
              r={radius} 
              stroke={color} 
              strokeWidth="6" 
              fill="transparent" 
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-white font-bold">
            {value}<span className="text-[10px] text-gray-400 font-normal">%</span>
          </div>
        </div>
        <span className="text-sm font-semibold text-gray-300 mt-2">{label}</span>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-gray-700/50"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-cyan-500/20 rounded-xl">
          <Droplets className="w-6 h-6 text-cyan-400" />
        </div>
        <h3 className="text-xl font-bold text-white">Nutrient Profile</h3>
      </div>

      <div className="flex justify-around mb-8 bg-gray-800/30 p-4 rounded-xl border border-gray-700/30 shadow-inner">
        <CircularProgress value={npk.n} label="Nitrogen (N)" color="#3b82f6" />
        <CircularProgress value={npk.p} label="Phosphorus (P)" color="#10b981" />
        <CircularProgress value={npk.k} label="Potassium (K)" color="#f59e0b" />
      </div>

      {micronutrients && micronutrients.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm text-gray-400 mb-2 font-medium">Micronutrients Needed</h4>
          <div className="flex flex-wrap gap-2">
            {micronutrients.map((micro, idx) => (
              <span key={idx} className="px-3 py-1 bg-gray-800 border border-gray-600 rounded-full text-xs text-cyan-300 shadow-sm">
                {micro}
              </span>
            ))}
          </div>
        </div>
      )}

      {organicFertilizer && (
        <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="w-4 h-4 text-emerald-400" />
            <h4 className="text-emerald-400 font-semibold text-sm">Organic Recommendation</h4>
          </div>
          <p className="text-sm text-gray-300">{organicFertilizer}</p>
        </div>
      )}

      {applicationInterval && (
        <div className="flex items-center gap-2 text-sm text-gray-400 mt-4 bg-gray-800/40 p-3 rounded-lg border border-gray-700/50">
          <Calendar className="w-4 h-4 text-blue-400" />
          <span>Apply every <strong className="text-white">{applicationInterval}</strong></span>
        </div>
      )}
    </motion.div>
  );
};

export default FertilizerCard;
