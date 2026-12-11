import React, { useState } from 'react';
import { motion } from 'framer-motion';

const HeatmapOverlay = ({ originalImage, heatmapImage }) => {
  const [blend, setBlend] = useState(50);

  if (!originalImage || !heatmapImage) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-gray-700/50"
    >
      <h3 className="text-white font-bold mb-4">Quantum Severity Analysis</h3>
      
      <div className="relative w-full aspect-square md:aspect-video rounded-xl overflow-hidden bg-gray-950 border border-gray-800 shadow-lg">
        {/* Base Image */}
        <img 
          src={originalImage} 
          alt="Original leaf" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Heatmap Overlay */}
        <img 
          src={heatmapImage} 
          alt="Disease heatmap" 
          className="absolute inset-0 w-full h-full object-cover mix-blend-screen"
          style={{ opacity: blend / 100 }}
        />
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between text-sm text-gray-400">
          <span>Original</span>
          <span>Heatmap Overlay</span>
        </div>
        
        <input 
          type="range" 
          min="0" 
          max="100" 
          value={blend} 
          onChange={(e) => setBlend(e.target.value)}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />

        <div className="pt-4 border-t border-gray-700/50">
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-emerald-400">Healthy</span>
            <span className="text-yellow-400">Moderate</span>
            <span className="text-red-400">Diseased</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-yellow-500 to-red-500"></div>
        </div>
      </div>
    </motion.div>
  );
};

export default HeatmapOverlay;
