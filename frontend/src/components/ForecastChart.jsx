import React from 'react';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

const ForecastChart = ({ riskTrajectory = [], spreadProbability = {} }) => {
  const labels = Array.from({ length: 14 }, (_, i) => `Day ${i + 1}`);
  
  const data = {
    labels,
    datasets: [
      {
        fill: true,
        label: 'Risk Probability',
        data: riskTrajectory,
        borderColor: 'rgba(16, 185, 129, 1)',
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, 'rgba(16, 185, 129, 0.1)'); // green low
          gradient.addColorStop(0.5, 'rgba(234, 179, 8, 0.3)'); // yellow med
          gradient.addColorStop(1, 'rgba(239, 68, 68, 0.5)'); // red high
          return gradient;
        },
        tension: 0.4,
        pointBackgroundColor: 'rgba(16, 185, 129, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(16, 185, 129, 1)',
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af', maxTicksLimit: 7 }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#fff',
        bodyColor: '#d1d5db',
        borderColor: 'rgba(55, 65, 81, 1)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context) => `${context.parsed.y}% Risk`
        }
      }
    }
  };

  const MetricCard = ({ label, value }) => (
    <div className="bg-gray-800/50 p-3 rounded-xl border border-gray-700 flex flex-col items-center justify-center shadow-inner">
      <span className="text-gray-400 text-xs mb-1">{label}</span>
      <span className="text-white font-bold text-lg">{value}%</span>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-gray-700/50 h-full flex flex-col"
    >
      <h3 className="text-lg font-bold text-white mb-4">14-Day Spread Forecast</h3>
      
      <div className="flex-grow min-h-[250px] relative w-full mb-6">
        <Line data={data} options={options} />
        {/* Simulating threshold lines as standard chartjs annotations are plugin dependent */}
        <div className="absolute top-[25%] left-[30px] right-0 border-t border-red-500/30 border-dashed pointer-events-none z-0"></div>
        <div className="absolute top-[50%] left-[30px] right-0 border-t border-yellow-500/30 border-dashed pointer-events-none z-0"></div>
        <div className="absolute top-[75%] left-[30px] right-0 border-t border-emerald-500/30 border-dashed pointer-events-none z-0"></div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-auto">
        <MetricCard label="3 Day Spread" value={spreadProbability.days3 || 0} />
        <MetricCard label="7 Day Spread" value={spreadProbability.days7 || 0} />
        <MetricCard label="14 Day Spread" value={spreadProbability.days14 || 0} />
      </div>
    </motion.div>
  );
};

export default ForecastChart;
