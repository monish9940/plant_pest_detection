import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { ShieldAlert, Users, FolderHeart, Activity, Trash2, Calendar, RefreshCw, BarChart3, AlertCircle } from 'lucide-react';

// ChartJS registration
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Admin = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [cropDist, setCropDist] = useState([]);
  const [monthlyAn, setMonthlyAn] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await API.get('/api/admin/stats');
      if (res.data.success) {
        setStats(res.data.stats);
        setUsers(res.data.users);
        setCropDist(res.data.cropDistribution || []);
        setMonthlyAn(res.data.monthlyAnalysis || []);
      }
    } catch (err) {
      console.error('[Admin] Fetch failed:', err.message);
      setErrorMsg('Failed to load admin telemetry records. Make sure you are authorized.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('WARNING: Are you sure you want to delete this user account and all associated scan records from the database? This action is irreversible.')) {
      return;
    }

    try {
      const res = await API.delete(`/api/admin/users/${id}`);
      if (res.data.success) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('[Admin] Delete user failed:', err.message);
      alert('Failed to delete target user account.');
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-t-2 border-cyan-500 border-r-2 border-emerald-500 animate-spin"></div>
        <p className="text-xs font-mono text-cyan-400/80 animate-pulse uppercase tracking-wider">Loading admin registry analytics...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col items-center justify-center gap-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-400" />
        <div>
          <h3 className="text-md font-bold text-slate-200">Access Restricted</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">{errorMsg}</p>
        </div>
      </div>
    );
  }

  // --- CHARTS CONFIGURATIONS ---

  // 1. Crop Scan Ratios (Bar Chart)
  const barData = {
    labels: cropDist.map(c => c.crop),
    datasets: [{
      label: 'Total Scans per Species',
      data: cropDist.map(c => c.count),
      backgroundColor: 'rgba(6, 182, 212, 0.55)', // Cyan
      borderColor: 'rgba(6, 182, 212, 0.9)',
      borderWidth: 1.5,
      borderRadius: 6
    }]
  };

  const barOptions = {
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
        grid: { color: 'rgba(6, 182, 212, 0.03)' },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
      }
    }
  };

  // 2. Monthly Scan volumes (Line Chart)
  const lineData = {
    labels: monthlyAn.map(m => m.month),
    datasets: [{
      fill: true,
      label: 'System Scans',
      data: monthlyAn.map(m => m.scans),
      borderColor: '#10b981', // Emerald
      backgroundColor: 'rgba(16, 185, 129, 0.05)',
      tension: 0.4,
      pointBackgroundColor: '#10b981',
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
        borderColor: 'rgba(16, 185, 129, 0.25)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(16, 185, 129, 0.03)' },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-cyan-400" />
            Supervisor Control Panel
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Platform-wide statistics, crop distributions, and user catalog management</p>
        </div>
        <button
          onClick={fetchAdminData}
          className="p-2.5 rounded-xl border border-cyan-500/15 bg-cyan-950/5 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/35 transition-all"
          title="Refresh Administrator Records"
        >
          <RefreshCw className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Registered Users */}
        <div className="glass-card-active rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">ACTIVE USERS</span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight mt-1">{stats?.totalUsers || 0}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Total Platform Scans */}
        <div className="glass-card-active rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">PLATFORM SCANS</span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight mt-1">{stats?.totalScans || 0}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-400 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        {/* Healthy Crops Ratios */}
        <div className="glass-card-active rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">HEALTHY / INFECTED</span>
            <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight mt-1">
              <span className="text-emerald-400">{stats?.healthyCount || 0}</span>
              <span className="text-slate-500 text-2xl mx-1">/</span>
              <span className="text-rose-400">{stats?.diseasedCount || 0}</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <FolderHeart className="w-5 h-5" />
          </div>
        </div>

        {/* Most Common Infection */}
        <div className="glass-card-active rounded-2xl p-5 flex items-center justify-between">
          <div className="flex flex-col overflow-hidden max-w-[calc(100%-48px)]">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">PEST PATHOGEN TRAIT</span>
            <span className="text-sm font-bold text-slate-200 mt-1.5 truncate leading-tight" title={stats?.mostCommonDisease}>
              {stats?.mostCommonDisease || 'N/A'}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Analytics Charts split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Crop distribution bar chart */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between min-h-[250px]">
          <div>
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">Scan distribution</span>
            <h4 className="text-sm font-bold text-slate-200 mt-0.5">Scans volume by Crop species</h4>
          </div>
          <div className="h-44 mt-4 relative w-full">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        {/* Monthly timeline scans line chart */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between min-h-[250px]">
          <div>
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">Scanning activity</span>
            <h4 className="text-sm font-bold text-slate-200 mt-0.5">Monthly platform usage growth</h4>
          </div>
          <div className="h-44 mt-4 relative w-full">
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>

      </div>

      {/* User Management Catalog */}
      <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
        <div>
          <h4 className="text-md font-bold text-slate-200 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            Registered User Catalog
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">Manage accounts and platform pruning controls</p>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-emerald-500/10 text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">System Role</th>
                <th className="py-3 px-4">Registration Date</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/5 text-sm text-slate-300">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-cyan-950/5 transition-colors">
                  
                  {/* Name */}
                  <td className="py-3.5 px-4 font-semibold text-slate-200">
                    {u.name}
                  </td>

                  {/* Email */}
                  <td className="py-3.5 px-4 font-mono text-slate-400">
                    {u.email}
                  </td>

                  {/* System Role */}
                  <td className="py-3.5 px-4 font-mono">
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                      u.role === 'admin' 
                        ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' 
                        : 'bg-emerald-500/5 border-emerald-500/10 text-slate-400'
                    }`}>
                      {u.role}
                    </span>
                  </td>

                  {/* Date registered */}
                  <td className="py-3.5 px-4 text-xs font-mono text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => handleDeleteUser(u._id)}
                      disabled={u.email === 'admin@leaflens.ai'} // Prevent deleting primary seeded admin
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/15 disabled:opacity-20 disabled:hover:text-slate-500 transition-colors"
                      title="Prune user account and history"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};

export default Admin;
