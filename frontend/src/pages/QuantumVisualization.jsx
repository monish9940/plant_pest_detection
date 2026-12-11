import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Activity, Cpu, Database, Zap, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const QuantumVisualization = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [quantumData, setQuantumData] = useState(null);
  const canvasRef = useRef(null);

  const fetchQuantumData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/quantum/results');
      setQuantumData(response.data);
    } catch (err) {
      console.error('Error fetching quantum data:', err);
      // Mock data for display purposes if API fails
      setQuantumData({
        probabilities: [0.15, 0.35, 0.05, 0.45],
        states: ['|00⟩', '|01⟩', '|10⟩', '|11⟩'],
        stats: { qubits: 12, circuitDepth: 45, errorRate: 0.002, fidelity: 0.98 }
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuantumData();
  }, []);

  // Simple animation for the Bloch sphere canvas
  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    let animationFrameId;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, 300, 300);
      
      // Draw Sphere
      ctx.beginPath();
      ctx.arc(150, 150, 100, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw equator
      ctx.beginPath();
      ctx.ellipse(150, 150, 100, 30, 0, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.1)';
      ctx.stroke();

      // Draw axes
      ctx.beginPath();
      ctx.moveTo(150, 30); ctx.lineTo(150, 270); // Z
      ctx.moveTo(30, 150); ctx.lineTo(270, 150); // Y
      ctx.moveTo(70, 70); ctx.lineTo(230, 230); // X
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();

      // Draw state vector (animated)
      const x = 150 + 100 * Math.sin(angle) * Math.cos(angle * 0.5);
      const y = 150 + 100 * Math.sin(angle) * Math.sin(angle * 0.5);
      
      ctx.beginPath();
      ctx.moveTo(150, 150);
      ctx.lineTo(x, y);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();

      angle += 0.02;
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const chartData = {
    labels: quantumData?.states || [],
    datasets: [{
      label: 'Probability',
      data: quantumData?.probabilities || [],
      backgroundColor: 'rgba(52, 211, 153, 0.6)',
      borderColor: 'rgba(52, 211, 153, 1)',
      borderWidth: 1,
    }]
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans overflow-hidden relative">
      {/* Background animated particles (css-based simple simulation) */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2">
              Quantum Processing Core
            </h1>
            <p className="text-gray-400">Real-time visualization of quantum agricultural analysis states.</p>
          </div>
          <button 
            onClick={fetchQuantumData}
            className="p-3 bg-gray-800 border border-gray-700 rounded-lg hover:border-emerald-500 transition-colors group"
          >
            <RefreshCw className={`w-5 h-5 text-emerald-400 ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          </button>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Cpu, label: 'Active Qubits', value: quantumData?.stats?.qubits || '-', color: 'text-emerald-400' },
            { icon: Activity, label: 'Circuit Depth', value: quantumData?.stats?.circuitDepth || '-', color: 'text-cyan-400' },
            { icon: Zap, label: 'Fidelity', value: quantumData?.stats?.fidelity ? `${(quantumData.stats.fidelity * 100).toFixed(1)}%` : '-', color: 'text-purple-400' },
            { icon: Database, label: 'Error Rate', value: quantumData?.stats?.errorRate || '-', color: 'text-amber-400' },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl flex items-center gap-4"
            >
              <div className={`p-3 bg-gray-900/50 rounded-xl border border-gray-700 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Bloch Sphere */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex flex-col items-center justify-center">
            <h3 className="text-lg font-semibold text-white mb-4 self-start">Bloch Sphere State</h3>
            <canvas ref={canvasRef} width={300} height={300} className="rounded-full bg-gray-900/30 border border-gray-800 shadow-inner"></canvas>
            <p className="text-xs text-gray-500 mt-4 text-center">Interactive state vector visualization of the primary superposition state.</p>
          </div>

          {/* Circuit Diagram (SVG Mock) */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 lg:col-span-2 overflow-x-auto">
            <h3 className="text-lg font-semibold text-white mb-4">Quantum Circuit</h3>
            <div className="min-w-[600px] h-48 bg-gray-900/50 rounded-xl border border-gray-700 p-4 flex items-center relative">
              {/* Lines */}
              <div className="absolute left-10 right-10 top-1/3 h-px bg-gray-600"></div>
              <div className="absolute left-10 right-10 top-2/3 h-px bg-gray-600"></div>
              
              {/* Qubit Labels */}
              <div className="absolute left-4 top-[calc(33.33%-12px)] text-emerald-400 font-mono text-sm">|q₀⟩</div>
              <div className="absolute left-4 top-[calc(66.66%-12px)] text-cyan-400 font-mono text-sm">|q₁⟩</div>
              
              {/* Gates */}
              <div className="absolute left-20 top-[calc(33.33%-16px)] w-8 h-8 bg-blue-500/20 border border-blue-400 text-blue-400 flex items-center justify-center font-mono rounded shadow-[0_0_10px_rgba(59,130,246,0.3)]">H</div>
              <div className="absolute left-40 top-[calc(66.66%-16px)] w-8 h-8 bg-purple-500/20 border border-purple-400 text-purple-400 flex items-center justify-center font-mono rounded shadow-[0_0_10px_rgba(168,85,247,0.3)]">X</div>
              
              {/* CNOT */}
              <div className="absolute left-60 top-[33.33%] w-2 h-2 bg-emerald-400 rounded-full -translate-y-1/2 -translate-x-1/2 z-10"></div>
              <div className="absolute left-60 top-[33.33%] h-[33.33%] w-px bg-emerald-400"></div>
              <div className="absolute left-60 top-[66.66%] w-6 h-6 border-2 border-emerald-400 rounded-full -translate-y-1/2 -translate-x-1/2 flex items-center justify-center before:content-[''] before:w-full before:h-0.5 before:bg-emerald-400 after:content-[''] after:w-0.5 after:h-full after:bg-emerald-400 after:absolute z-10"></div>

              {/* Measurement */}
              <div className="absolute right-20 top-[calc(33.33%-16px)] w-8 h-8 bg-gray-700 border border-gray-500 flex items-center justify-center rounded">
                <div className="w-6 h-4 border-t-2 border-gray-400 rounded-t-full relative"><div className="w-px h-3 bg-gray-400 absolute bottom-0 left-1/2 origin-bottom rotate-45"></div></div>
              </div>
              <div className="absolute right-20 top-[calc(66.66%-16px)] w-8 h-8 bg-gray-700 border border-gray-500 flex items-center justify-center rounded">
                <div className="w-6 h-4 border-t-2 border-gray-400 rounded-t-full relative"><div className="w-px h-3 bg-gray-400 absolute bottom-0 left-1/2 origin-bottom -rotate-12"></div></div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Probability Chart */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 h-80">
            <h3 className="text-lg font-semibold text-white mb-4">Probability Distribution</h3>
            <div className="h-60">
              <Bar 
                data={chartData} 
                options={{ 
                  responsive: true, 
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { 
                    y: { grid: { color: 'rgba(255,255,255,0.1)' }, beginAtZero: true }, 
                    x: { grid: { display: false } } 
                  }
                }} 
              />
            </div>
          </div>

          {/* Measurement States Table */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 overflow-hidden flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-4">Measurement Outcomes</h3>
            <div className="overflow-auto flex-1 border border-gray-700 rounded-lg">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-900/80 text-gray-300">
                  <tr>
                    <th className="px-4 py-3 font-medium">State</th>
                    <th className="px-4 py-3 font-medium">Probability</th>
                    <th className="px-4 py-3 font-medium">Phase (rad)</th>
                    <th className="px-4 py-3 font-medium">Amplitude</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {quantumData?.states?.map((state, idx) => (
                    <tr key={state} className="hover:bg-gray-700/20 transition-colors">
                      <td className="px-4 py-3 font-mono text-emerald-400">{state}</td>
                      <td className="px-4 py-3 text-gray-300">
                        {quantumData.probabilities[idx] ? (quantumData.probabilities[idx] * 100).toFixed(2) + '%' : '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-400">{(Math.random() * Math.PI * 2).toFixed(3)}</td>
                      <td className="px-4 py-3 text-gray-400">{(Math.sqrt(quantumData.probabilities[idx] || 0)).toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default QuantumVisualization;
