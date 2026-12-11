import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, TrendingUp, AlertTriangle, CheckCircle, Activity, 
  Leaf, ThermometerSun, Droplets, PieChart as PieChartIcon
} from 'lucide-react';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, 
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const Analytics = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('30');
  const [dashboardData, setDashboardData] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fallback mock data in case API fails
        const mockDashboard = {
          kpi: { totalScans: 1248, healthyPercentage: 68, activeAlerts: 12, resolvedIssues: 384 },
          diseaseFrequency: { labels: ['Early Blight', 'Late Blight', 'Leaf Mold', 'Spider Mites', 'Healthy'], data: [25, 15, 10, 5, 45] },
          severityTrend: { labels: ['W1', 'W2', 'W3', 'W4'], data: [4, 7, 3, 2] },
          monthlyScans: { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], data: [150, 230, 180, 290, 310, 380] },
          cropDistribution: { labels: ['Tomato', 'Potato', 'Pepper', 'Corn'], data: [40, 30, 20, 10] },
          recentAlerts: [
            { id: 1, type: 'Late Blight', crop: 'Tomato', severity: 'High', date: '2 hours ago', status: 'Pending' },
            { id: 2, type: 'Nutrient Deficiency', crop: 'Corn', severity: 'Medium', date: 'Yesterday', status: 'In Progress' },
            { id: 3, type: 'Spider Mites', crop: 'Pepper', severity: 'Low', date: '2 days ago', status: 'Resolved' }
          ]
        };

        const mockHistory = [
          { id: 'TR-1045', crop: 'Tomato', diagnosis: 'Early Blight', treatment: 'Copper Fungicide', date: '2026-07-28', outcome: 'Successful' },
          { id: 'TR-1046', crop: 'Potato', diagnosis: 'Late Blight', treatment: 'Mancozeb', date: '2026-07-29', outcome: 'Pending Observation' },
          { id: 'TR-1047', crop: 'Pepper', diagnosis: 'Healthy', treatment: 'None', date: '2026-07-30', outcome: 'N/A' },
          { id: 'TR-1048', crop: 'Corn', diagnosis: 'Rust', treatment: 'Fungicide Spray', date: '2026-07-25', outcome: 'Successful' }
        ];

        try {
          const [dashboardRes, historyRes] = await Promise.all([
            api.get(`/scans/dashboard?days=${dateRange}`),
            api.get(`/scans/history?days=${dateRange}`)
          ]);
          setDashboardData(dashboardRes.data);
          setHistoryData(historyRes.data);
        } catch (err) {
          console.warn("Using mock data due to API error", err);
          setDashboardData(mockDashboard);
          setHistoryData(mockHistory);
        }
      } catch (error) {
        console.error("Error fetching analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#e5e7eb' } },
      tooltip: { 
        backgroundColor: '#1f2937', 
        titleColor: '#10b981', 
        bodyColor: '#e5e7eb',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      x: { ticks: { color: '#9ca3af' }, grid: { color: '#374151', display: false } },
      y: { ticks: { color: '#9ca3af' }, grid: { color: '#374151', borderDash: [5, 5] } }
    }
  };

  const pieOptions = {
    ...chartOptions,
    scales: { x: { display: false }, y: { display: false } }
  };

  if (loading || !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center pt-20">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading Analytics Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6 pt-24 pb-12">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-800/30 p-4 rounded-2xl border border-gray-700/50 glass-card">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Enhanced Analytics Dashboard</h1>
            <p className="text-sm text-gray-400">Comprehensive overview of your crop health and system performance</p>
          </div>
          
          <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-1 border border-gray-700">
            {['7', '30', '90'].map(days => (
              <button
                key={days}
                onClick={() => setDateRange(days)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  dateRange === days ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Last {days} Days
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-400 mb-1">Total Scans</p>
                <h3 className="text-3xl font-bold text-white">{dashboardData.kpi.totalScans}</h3>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-xl"><Activity className="w-6 h-6 text-blue-400" /></div>
            </div>
            <p className="text-xs text-emerald-400 mt-4 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> +12% from previous period</p>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-400 mb-1">Healthy Crops</p>
                <h3 className="text-3xl font-bold text-white">{dashboardData.kpi.healthyPercentage}%</h3>
              </div>
              <div className="p-3 bg-emerald-500/20 rounded-xl"><Leaf className="w-6 h-6 text-emerald-400" /></div>
            </div>
            <p className="text-xs text-emerald-400 mt-4 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> +5% from previous period</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-400 mb-1">Active Alerts</p>
                <h3 className="text-3xl font-bold text-white">{dashboardData.kpi.activeAlerts}</h3>
              </div>
              <div className="p-3 bg-red-500/20 rounded-xl"><AlertTriangle className="w-6 h-6 text-red-400" /></div>
            </div>
            <p className="text-xs text-red-400 mt-4 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Needs immediate attention</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-400 mb-1">Resolved Issues</p>
                <h3 className="text-3xl font-bold text-white">{dashboardData.kpi.resolvedIssues}</h3>
              </div>
              <div className="p-3 bg-cyan-500/20 rounded-xl"><CheckCircle className="w-6 h-6 text-cyan-400" /></div>
            </div>
            <p className="text-xs text-emerald-400 mt-4 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> High resolution rate</p>
          </motion.div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Disease Frequency Pie Chart */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 h-96 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Disease Frequency</h2>
              <PieChartIcon className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex-1 relative">
              <Pie 
                options={pieOptions} 
                data={{
                  labels: dashboardData.diseaseFrequency.labels,
                  datasets: [{
                    data: dashboardData.diseaseFrequency.data,
                    backgroundColor: ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#10b981'],
                    borderColor: '#1f2937',
                    borderWidth: 2
                  }]
                }} 
              />
            </div>
          </div>

          {/* Severity Trend Line Chart */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 h-96 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Severity Trend Over Time</h2>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex-1 relative">
              <Line 
                options={chartOptions} 
                data={{
                  labels: dashboardData.severityTrend.labels,
                  datasets: [{
                    label: 'High Severity Cases',
                    data: dashboardData.severityTrend.data,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                  }]
                }} 
              />
            </div>
          </div>

          {/* Monthly Scans Bar Chart */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 h-96 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Monthly Scans</h2>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex-1 relative">
              <Bar 
                options={chartOptions} 
                data={{
                  labels: dashboardData.monthlyScans.labels,
                  datasets: [{
                    label: 'Total Scans',
                    data: dashboardData.monthlyScans.data,
                    backgroundColor: '#10b981',
                    borderRadius: 4
                  }]
                }} 
              />
            </div>
          </div>

          {/* Crop Distribution Doughnut Chart */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 h-96 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Crop Distribution</h2>
              <Leaf className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex-1 relative">
              <Doughnut 
                options={{...pieOptions, cutout: '70%'}} 
                data={{
                  labels: dashboardData.cropDistribution.labels,
                  datasets: [{
                    data: dashboardData.cropDistribution.data,
                    backgroundColor: ['#ef4444', '#eab308', '#22c55e', '#06b6d4'],
                    borderColor: '#1f2937',
                    borderWidth: 2
                  }]
                }} 
              />
            </div>
          </div>
        </div>

        {/* Treatment History & Recent Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Treatment History Table */}
          <div className="lg:col-span-2 glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Treatment History</h2>
              <button className="text-sm text-emerald-400 hover:text-emerald-300">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-400">
                <thead className="text-xs uppercase bg-gray-900/50 text-gray-300">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">ID</th>
                    <th className="px-4 py-3">Crop</th>
                    <th className="px-4 py-3">Diagnosis</th>
                    <th className="px-4 py-3">Treatment</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 rounded-tr-lg">Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {historyData.map((record, index) => (
                    <tr key={record.id} className={`border-b border-gray-700/50 ${index % 2 === 0 ? 'bg-gray-800/20' : ''} hover:bg-gray-700/30 transition-colors`}>
                      <td className="px-4 py-3 font-medium text-white">{record.id}</td>
                      <td className="px-4 py-3">{record.crop}</td>
                      <td className="px-4 py-3 text-red-400">{record.diagnosis}</td>
                      <td className="px-4 py-3">{record.treatment}</td>
                      <td className="px-4 py-3">{record.date}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          record.outcome === 'Successful' ? 'bg-emerald-500/10 text-emerald-400' :
                          record.outcome === 'Pending Observation' ? 'bg-yellow-500/10 text-yellow-400' :
                          'bg-gray-500/10 text-gray-400'
                        }`}>
                          {record.outcome}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Alerts Timeline */}
          <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Recent Alerts</h2>
              <AlertTriangle className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-700 before:to-transparent">
              {dashboardData.recentAlerts.map((alert, idx) => (
                <div key={alert.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-gray-700 bg-gray-900 text-gray-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    <div className={`w-3 h-3 rounded-full ${
                      alert.severity === 'High' ? 'bg-red-500' : alert.severity === 'Medium' ? 'bg-yellow-500' : 'bg-cyan-500'
                    }`}></div>
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-gray-700/50 bg-gray-800/30 shadow">
                    <div className="flex items-center justify-between space-x-2 mb-1">
                      <div className="font-bold text-white text-sm">{alert.type}</div>
                      <time className="text-xs font-medium text-gray-500">{alert.date}</time>
                    </div>
                    <div className="text-gray-400 text-xs">
                      {alert.crop} - <span className={`${
                        alert.status === 'Resolved' ? 'text-emerald-400' : 'text-yellow-400'
                      }`}>{alert.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Analytics;
