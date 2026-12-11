import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bug, ChevronDown, ChevronUp } from 'lucide-react';

const PestCard = ({ pest }) => {
  const [expandedSection, setExpandedSection] = useState(null);

  if (!pest) return null;

  const { pestName, confidence, description, lifecycle, organicTreatment = [], chemicalTreatment = [], preventiveMethods = [] } = pest;

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const Section = ({ title, items, sectionKey, color }) => (
    <div className="mb-2">
      <button 
        onClick={() => toggleSection(sectionKey)}
        className={`w-full flex justify-between items-center p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors border border-${color}-500/20`}
      >
        <span className={`text-${color}-400 font-semibold`}>{title}</span>
        {expandedSection === sectionKey ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      <AnimatePresence>
        {expandedSection === sectionKey && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <ul className="p-3 list-disc list-inside text-gray-300 text-sm space-y-1">
              {items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-gray-700/50"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-500/20 rounded-xl">
            <Bug className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{pestName}</h3>
            <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-emerald-400 border border-emerald-500/30">
              {Math.round(confidence * 100)}% Confidence
            </span>
          </div>
        </div>
      </div>
      
      <p className="text-gray-300 text-sm mb-4 leading-relaxed">
        {description}
      </p>

      {lifecycle && (
        <div className="mb-4 p-3 bg-gray-800/40 rounded-xl border border-gray-700/50">
          <h4 className="text-sm font-semibold text-gray-400 mb-1">Lifecycle</h4>
          <p className="text-sm text-gray-300">{lifecycle}</p>
        </div>
      )}

      <div className="space-y-2 mt-4">
        {organicTreatment.length > 0 && <Section title="Organic Treatment" items={organicTreatment} sectionKey="organic" color="emerald" />}
        {chemicalTreatment.length > 0 && <Section title="Chemical Treatment" items={chemicalTreatment} sectionKey="chemical" color="cyan" />}
        {preventiveMethods.length > 0 && <Section title="Preventive Methods" items={preventiveMethods} sectionKey="preventive" color="blue" />}
      </div>
    </motion.div>
  );
};

export default PestCard;
