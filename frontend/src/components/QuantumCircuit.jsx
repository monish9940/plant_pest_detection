import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

const QuantumCircuit = ({ circuitData }) => {
  const [hoveredGate, setHoveredGate] = useState(null);

  if (!circuitData) return null;
  const { qubitCount = 3, gateCount = 0, circuitDepth = 0, gates = [] } = circuitData;

  // Assuming fixed grid sizing for the circuit
  const wireHeight = 40;
  const startX = 60;
  const gateSpacing = 60;
  const svgWidth = startX + (gates.length + 1) * gateSpacing + 60;
  const svgHeight = qubitCount * wireHeight + 20;

  const getGateColor = (type) => {
    switch(type) {
      case 'Ry': return 'fill-emerald-500/80 stroke-emerald-400';
      case 'H': return 'fill-blue-500/80 stroke-blue-400';
      case 'X': return 'fill-purple-500/80 stroke-purple-400';
      default: return 'fill-gray-700 stroke-gray-500';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-cyan-500/30 overflow-hidden"
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Activity className="text-cyan-400" /> Quantum Circuit
        </h3>
        <div className="flex gap-3 text-xs">
          <span className="px-2 py-1 bg-gray-800 rounded border border-gray-700 text-gray-300">Qubits: {qubitCount}</span>
          <span className="px-2 py-1 bg-gray-800 rounded border border-gray-700 text-gray-300">Depth: {circuitDepth}</span>
          <span className="px-2 py-1 bg-gray-800 rounded border border-gray-700 text-gray-300">Gates: {gateCount}</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-4 custom-scrollbar">
        <svg width={svgWidth} height={svgHeight} className="mx-auto min-w-max">
          {/* Wires & Labels */}
          {Array.from({ length: qubitCount }).map((_, i) => {
            const y = (i + 0.5) * wireHeight + 10;
            return (
              <g key={`wire-${i}`}>
                <text x="10" y={y + 5} className="fill-gray-400 text-xs font-mono">|q{i}⟩</text>
                <line x1={startX} y1={y} x2={svgWidth - 40} y2={y} className="stroke-gray-600" strokeWidth="2" />
              </g>
            );
          })}

          {/* Gates */}
          {gates.map((gate, colIndex) => {
            const x = startX + colIndex * gateSpacing + 20;
            const isHovered = hoveredGate === colIndex;

            if (gate.type === 'CNOT') {
              const controlY = (gate.qubits[0] + 0.5) * wireHeight + 10;
              const targetY = (gate.qubits[1] + 0.5) * wireHeight + 10;
              return (
                <g 
                  key={`gate-${colIndex}`} 
                  onMouseEnter={() => setHoveredGate(colIndex)}
                  onMouseLeave={() => setHoveredGate(null)}
                  className="cursor-pointer transition-all duration-300"
                >
                  <line x1={x} y1={controlY} x2={x} y2={targetY} className={`stroke-cyan-400 ${isHovered ? 'stroke-[3px]' : 'stroke-[2px]'}`} />
                  <circle cx={x} cy={controlY} r="6" className={`fill-cyan-500 ${isHovered ? 'scale-125' : ''} transition-transform`} />
                  <circle cx={x} cy={targetY} r="12" className="fill-gray-900 stroke-cyan-400" strokeWidth="2" />
                  <line x1={x} y1={targetY - 12} x2={x} y2={targetY + 12} className="stroke-cyan-400" strokeWidth="2" />
                  <line x1={x - 12} y1={targetY} x2={x + 12} y2={targetY} className="stroke-cyan-400" strokeWidth="2" />
                </g>
              );
            } else {
              const y = (gate.qubits[0] + 0.5) * wireHeight + 10;
              return (
                <g 
                  key={`gate-${colIndex}`}
                  onMouseEnter={() => setHoveredGate(colIndex)}
                  onMouseLeave={() => setHoveredGate(null)}
                  className="cursor-pointer transition-all duration-300"
                >
                  <rect 
                    x={x - 15} y={y - 15} 
                    width="30" height="30" 
                    rx="4"
                    className={`${getGateColor(gate.type)} ${isHovered ? 'brightness-125 stroke-[3px]' : 'stroke-[2px]'}`}
                  />
                  <text x={x} y={y + 4} textAnchor="middle" className="fill-white text-xs font-bold font-mono pointer-events-none">
                    {gate.type}
                  </text>
                  {gate.params && (
                     <text x={x} y={y + 25} textAnchor="middle" className="fill-gray-400 text-[10px] pointer-events-none">
                       {gate.params}
                     </text>
                  )}
                </g>
              );
            }
          })}

          {/* Measurements */}
          {Array.from({ length: qubitCount }).map((_, i) => {
            const x = svgWidth - 40;
            const y = (i + 0.5) * wireHeight + 10;
            return (
              <g key={`measure-${i}`}>
                <rect x={x - 12} y={y - 12} width="24" height="24" className="fill-gray-800 stroke-gray-500" strokeWidth="1.5" />
                <path d={`M ${x-8} ${y+4} Q ${x} ${y-8} ${x+8} ${y+4}`} className="stroke-gray-400 fill-none" strokeWidth="1.5" />
                <line x1={x} y1={y+4} x2={x+6} y2={y-4} className="stroke-red-400" strokeWidth="1.5" />
              </g>
            );
          })}
        </svg>
      </div>
    </motion.div>
  );
};

export default QuantumCircuit;
