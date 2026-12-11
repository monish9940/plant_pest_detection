import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import WeatherWidget from '../components/WeatherWidget';
import RecentScansTable from '../components/RecentScansTable';
import { Camera, Calendar, ShieldCheck, Heart, AlertOctagon, RefreshCw, Bell, CloudLightning, Activity, Bug, Droplets, Mic, BrainCircuit, BarChart2 } from 'lucide-react';

// ChartJS setup
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentScans, setRecentScans] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [diseaseDist, setDiseaseDist] = useState([]);
  const [weeklyAct, setWeeklyAct] = useState([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await API.get('/api/scans/dashboard');
      if (res.data.success) {
        setStats(res.data.stats);
        setRecentScans(res.data.recentScans);
        setNotifications(res.data.notifications);
        setDiseaseDist(res.data.diseaseDistribution || []);
        setWeeklyAct(res.data.weeklyActivity || []);
      }
    } catch (err) {
      console.error('[Dashboard] Error fetching stats', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-t-2 border-emerald-500 border-r-2 border-cyan-500 animate-spin"></div>
        <p className="text-xs font-mono text-emerald-500/80 animate-pulse uppercase tracking-wider">Loading dashboard matrices...</p>
      </div>
    );
  }

  // --- CHART CONFIGURATIONS ---

  // 1. Disease Distribution Pie Chart
  const pieData = {
    labels: diseaseDist.length > 0 ? diseaseDist.map(d => d.disease) : ['No Detections'],
    datasets: [{
      data: diseaseDist.length > 0 ? diseaseDist.map(d => d.count) : [1],
      backgroundColor: [
        'rgba(16, 185, 129, 0.65)', // Emerald
        'rgba(6, 182, 212, 0.65)',  // Cyan
        'rgba(245, 158, 11, 0.65)',  // Amber
        'rgba(239, 68, 68, 0.65)',   // Rose
        'rgba(132, 204, 22, 0.65)',  // Lime
        'rgba(99, 102, 241, 0.65)'   // Indigo
      ],
      borderColor: [
        'rgba(16, 185, 129, 0.9)',
        'rgba(6, 182, 212, 0.9)',
        'rgba(245, 158, 11, 0.9)',
        'rgba(239, 68, 68, 0.9)',
        'rgba(132, 204, 22, 0.9)',
        'rgba(99, 102, 241, 0.9)'
      ],
      borderWidth: 1.5
    }]
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#94a3b8',
          font: { family: 'Outfit', size: 11 }
        }
      },
      tooltip: {
        backgroundColor: '#020705',
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' },
        borderColor: 'rgba(16, 185, 129, 0.25)',
        borderWidth: 1
      }
    }
  };

  // 2. Weekly Activity Line Chart
  const lineData = {
    labels: weeklyAct.map(w => w.day),
    datasets: [{
      fill: true,
      label: 'Scans Initiated',
      data: weeklyAct.map(w => w.count),
      borderColor: '#06b6d4', // Neon Cyan
      backgroundColor: 'rgba(6, 182, 212, 0.05)',
      tension: 0.4,
      pointBackgroundColor: '#06b6d4',
      pointBorderColor: '#020705',
      pointHoverRadius: 6,
      borderWidth: 2
    }]
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#020705',
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' },
        borderColor: 'rgba(6, 182, 212, 0.25)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(16, 185, 129, 0.03)' },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } },
        suggestedMin: 0
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      
      {/* Page Title Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">Overview</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Welcome to your farm management telemetry center</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl border border-emerald-500/15 bg-emerald-950/5 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/35 transition-all"
            title="Refresh System Data"
          >
            <RefreshCw className="w-4.5 h-4.5" />
          </button>
          <Link
            to="/scan"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 transition-all shadow-glow flex justify-center"
          >
            <Camera className="w-4 h-4" />
            Quick Scan
          </Link>
        </div>
      </div>

      {/* Weather Risk Card Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-200">Current Weather</h3>
            <p className="text-sm text-slate-400">72°F | Humidity 45% | Wind 12mph</p>
          </div>
          <CloudLightning className="w-10 h-10 text-cyan-400" />
        </div>
        <div className="glass-card rounded-2xl p-6 flex items-center justify-between border-rose-500/20 bg-rose-950/10">
          <div>
            <h3 className="text-lg font-bold text-rose-300">Pest Risk Level</h3>
            <p className="text-sm text-rose-400/80">High Risk - Conditions favorable for blight</p>
          </div>
          <Activity className="w-10 h-10 text-rose-400" />
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {[
          { label: 'Pest Scan', icon: Bug, path: '/pest-scan', hover: 'hover:bg-emerald-500/10 hover:border-emerald-500/30', text: 'text-emerald-400' },
          { label: 'Weather', icon: CloudLightning, path: '/weather', hover: 'hover:bg-cyan-500/10 hover:border-cyan-500/30', text: 'text-cyan-400' },
          { label: 'Forecast', icon: BarChart2, path: '/forecast', hover: 'hover:bg-indigo-500/10 hover:border-indigo-500/30', text: 'text-indigo-400' },
          { label: 'Treatment', icon: ShieldCheck, path: '/treatment', hover: 'hover:bg-rose-500/10 hover:border-rose-500/30', text: 'text-rose-400' },
          { label: 'Fertilizer', icon: Droplets, path: '/fertilizer', hover: 'hover:bg-amber-500/10 hover:border-amber-500/30', text: 'text-amber-400' },
          { label: 'Quantum', icon: BrainCircuit, path: '/quantum', hover: 'hover:bg-fuchsia-500/10 hover:border-fuchsia-500/30', text: 'text-fuchsia-400' },
          { label: 'Voice AI', icon: Mic, path: '/voice', hover: 'hover:bg-blue-500/10 hover:border-blue-500/30', text: 'text-blue-400' }
        ].map((action, i) => (
          <Link
            key={i}
            to={action.path}
            className={`glass-card p-6 rounded-2xl flex flex-col items-center justify-center gap-3 border border-transparent transition-all text-center ${action.hover}`}
          >
            <action.icon className={`w-6 h-6 ${action.text}`} />
            <span className="text-xs font-semibold text-slate-300">{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Scans Card */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">TOTAL SCANS</span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight mt-1">{stats?.totalScans || 0}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        {/* Healthy Crops Card */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">HEALTHY CROPS</span>
            <span className="text-3xl font-extrabold text-emerald-400 font-mono tracking-tight mt-1">{stats?.healthyCount || 0}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Heart className="w-5 h-5" />
          </div>
        </div>

        {/* Diseased Crops Card */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">DISEASED PLANTS</span>
            <span className="text-3xl font-extrabold text-rose-400 font-mono tracking-tight mt-1">{stats?.diseasedCount || 0}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
            <AlertOctagon className="w-5 h-5" />
          </div>
        </div>

        {/* System Accuracy Card */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">MODEL ACCURACY</span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight mt-1">{stats?.accuracy}%</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main content split (Telemetry widgets vs Weather) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weather Widget */}
        <div className="lg:col-span-1">
          <WeatherWidget />
        </div>

        {/* Weekly Activities Chart */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-5 flex flex-col justify-between min-h-[220px]">
          <div>
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">Scan Activity</span>
            <h4 className="text-sm font-bold text-slate-200 mt-0.5">Weekly Analytics Profile</h4>
          </div>
          <div className="h-32 mt-4 relative w-full">
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>

        {/* Disease Distribution Pie Chart */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-5 flex flex-col justify-between min-h-[220px]">
          <div>
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">Infection ratios</span>
            <h4 className="text-sm font-bold text-slate-200 mt-0.5">Diagnosed Pathology Types</h4>
          </div>
          <div className="h-32 mt-4 relative w-full flex items-center justify-center">
            <Pie data={pieData} options={pieOptions} />
          </div>
        </div>

      </div>

      {/* Secondary content split (Recent Activity table vs Alerts notifications drawer) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Scans Logs */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 flex flex-col gap-4">
          <div>
            <h4 className="text-md font-bold text-slate-200">Recent Diagnostic Scans</h4>
            <p className="text-xs text-slate-500 mt-0.5">Latest physical leaf evaluations</p>
          </div>
          <RecentScansTable scans={recentScans} />
        </div>

        {/* In-app Notification Alerts */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4.5 h-4.5 text-emerald-400" />
              <h4 className="text-md font-bold text-slate-200">System Bulletins</h4>
            </div>
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/35 px-2 py-0.5 rounded">
                NEW
              </span>
            )}
          </div>
          
          <div className="flex flex-col gap-3.5 max-h-[300px] overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No new bulletins dispatched</p>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`p-3.5 rounded-xl border flex gap-3 ${
                    notif.type === 'warning'
                      ? 'bg-rose-500/5 border-rose-500/10 text-rose-300'
                      : notif.type === 'success'
                      ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-300'
                      : 'bg-emerald-950/5 border-emerald-500/10 text-slate-300'
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-bold">{notif.title}</span>
                    <span className="text-[10px] text-slate-400 leading-relaxed mt-1">{notif.message}</span>
                    <span className="text-[8px] font-mono text-slate-500 mt-1.5 align-right">
                      {new Date(notif.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
