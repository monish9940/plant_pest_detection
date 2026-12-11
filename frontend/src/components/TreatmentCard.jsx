import React from 'react';
import { motion } from 'framer-motion';
import { Pill, Leaf, AlertTriangle, Clock, DollarSign, Activity } from 'lucide-react';

const TreatmentCard = ({ treatment, type = 'organic' }) => {
  const isOrganic = type === 'organic';
  const color = isOrganic ? 'emerald' : 'amber';
  const Icon = isOrganic ? Leaf : Pill;
  
  if (!treatment) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-${color}-500/30 relative overflow-hidden`}
    >
      <div className={`absolute top-0 left-0 w-1 h-full bg-${color}-500`}></div>
      
      <div className="flex items-start gap-4 mb-4">
        <div className={`p-3 bg-${color}-500/20 rounded-xl`}>
          <Icon className={`w-6 h-6 text-${color}-400`} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white">{treatment.name || 'Treatment'}</h3>
            <span className={`text-xs px-2 py-1 bg-gray-800 rounded-full text-${color}-400 border border-${color}-500/30 uppercase tracking-wider font-semibold`}>
              {type}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">{treatment.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-800/40 p-3 rounded-xl border border-gray-700/50 flex items-center gap-3">
          <Activity className="w-5 h-5 text-cyan-400" />
          <div>
            <span className="block text-xs text-gray-500">Dosage</span>
            <span className="text-sm text-gray-200">{treatment.dosage || 'N/A'}</span>
          </div>
        </div>
        
        <div className="bg-gray-800/40 p-3 rounded-xl border border-gray-700/50 flex items-center gap-3">
          <Clock className="w-5 h-5 text-blue-400" />
          <div>
            <span className="block text-xs text-gray-500">Schedule</span>
            <span className="text-sm text-gray-200">{treatment.schedule || 'N/A'}</span>
          </div>
        </div>
      </div>

      {!isOrganic && treatment.precautions && treatment.precautions.length > 0 && (
        <div className="mb-4 bg-red-900/20 border border-red-500/20 p-3 rounded-xl">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-red-400 mb-2">
            <AlertTriangle className="w-4 h-4" /> Safety Precautions
          </h4>
          <ul className="list-disc list-inside text-xs text-gray-300 space-y-1">
            {treatment.precautions.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-700/50">
        <div className="flex items-center gap-1 text-sm text-gray-300">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <span>Est. Cost: <span className="font-semibold text-white">{treatment.cost || '$$'}</span></span>
        </div>
        <div className="w-px h-4 bg-gray-700"></div>
        <div className="flex items-center gap-1 text-sm text-gray-300">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span>Recovery: <span className="font-semibold text-white">{treatment.recoveryTime || 'N/A'}</span></span>
        </div>
      </div>
    </motion.div>
  );
};

export default TreatmentCard;
