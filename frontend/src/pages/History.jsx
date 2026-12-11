import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Search, SlidersHorizontal, Eye, Trash2, ArrowLeftRight, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

const cropsList = ['Tomato', 'Potato', 'Corn', 'Rice', 'Cotton', 'Banana', 'Apple', 'Grape', 'Pepper', 'Mango'];

const History = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [scans, setScans] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 });

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [crop, setCrop] = useState('');
  const [severity, setSeverity] = useState('');
  const [sort, setSort] = useState('createdAt:desc');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        sort
      };

      if (search) params.search = search;
      if (crop) params.crop = crop;
      if (severity) params.severity = severity;

      const res = await API.get('/api/scans/history', { params });
      if (res.data.success) {
        setScans(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('[History] Fetch failed:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [currentPage, crop, severity, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchHistory();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this scan record from your farm history?')) {
      return;
    }

    try {
      const res = await API.delete(`/api/scans/history/${id}`);
      if (res.data.success) {
        fetchHistory(); // Reload current view
      }
    } catch (err) {
      console.error('[History] Delete failed:', err.message);
      alert('Failed to delete history record.');
    }
  };

  const getSeverityBadge = (level) => {
    switch (level) {
      case 'High':
        return 'bg-rose-500/10 border-rose-500/20 text-rose-400';
      case 'Medium':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'Low':
      default:
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">Scan History</h2>
        <p className="text-xs text-slate-400 mt-1 font-medium">Browse, filter, and review all past crop disease evaluations</p>
      </div>

      {/* Search & Filters control panel */}
      <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
        
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          {/* Keyword Search Input */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by crop species or disease diagnosis..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm glass-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-black bg-emerald-400 hover:bg-emerald-500 transition-all font-mono shadow-glow"
          >
            SEARCH FILTERS
          </button>
        </form>

        {/* Filter controls row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-500/10 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Filter by Crop */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Crop:</span>
              <select
                className="bg-emerald-950/20 border border-emerald-500/15 rounded-lg py-1 px-2.5 text-slate-300 text-xs font-semibold focus:outline-none"
                value={crop}
                onChange={(e) => {
                  setCrop(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="">All Crops</option>
                {cropsList.map(c => (
                  <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Filter by Severity */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 pl-4 border-l border-emerald-500/10">
              <span>Severity:</span>
              <select
                className="bg-emerald-950/20 border border-emerald-500/15 rounded-lg py-1 px-2.5 text-slate-300 text-xs font-semibold focus:outline-none"
                value={severity}
                onChange={(e) => {
                  setSeverity(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="">All Levels</option>
                <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="Low">Low</option>
                <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="Medium">Medium</option>
                <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="High">High</option>
              </select>
            </div>

          </div>

          {/* Sorting controls */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Sort:</span>
            <select
              className="bg-emerald-950/20 border border-emerald-500/15 rounded-lg py-1 px-2.5 text-slate-300 text-xs font-semibold focus:outline-none"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="createdAt:desc">Date (Newest First)</option>
              <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="createdAt:asc">Date (Oldest First)</option>
              <option className="bg-[var(--bg-secondary)] text-[var(--text-primary)]" value="confidence:desc">Confidence (Highest)</option>
            </select>
          </div>

        </div>

      </div>

      {/* Main Results Table/Cards layout */}
      {loading ? (
        <div className="py-20 flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-t-2 border-emerald-500 border-r-2 border-cyan-500 animate-spin"></div>
          <span className="text-xs font-mono text-emerald-500/80 animate-pulse">GRIDPING TELEMETRY HISTORY...</span>
        </div>
      ) : scans.length === 0 ? (
        <div className="glass-card rounded-2xl py-16 px-6 text-center text-slate-500 flex flex-col items-center gap-4">
          <FileText className="w-12 h-12 text-slate-600" />
          <div>
            <h4 className="text-sm font-bold text-slate-300">No Historical Scans Located</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">No historical scans matched your search criteria. Try removing filters or run a new diagnostic scan.</p>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden p-6 flex flex-col gap-4">
          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-emerald-500/10 text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Thumbnail</th>
                  <th className="py-3 px-4">Crop Species</th>
                  <th className="py-3 px-4">Diagnosis</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Scan Date</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/5 text-sm text-slate-300">
                {scans.map((scan) => (
                  <tr key={scan._id} className="hover:bg-emerald-950/5 transition-colors">
                    
                    {/* Thumbnail */}
                    <td className="py-3 px-4">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-emerald-500/10 bg-black">
                        {scan.imageUrl ? (
                          <img
                            src={scan.imageUrl}
                            alt="Leaf thumb"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600">
                            <FileText className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Crop */}
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      {scan.crop}
                    </td>

                    {/* Diagnosis */}
                    <td className="py-3 px-4">
                      <span className={scan.disease === 'Healthy Plant' ? 'text-emerald-400 font-medium' : 'text-slate-300 font-medium'}>
                        {scan.disease}
                      </span>
                    </td>

                    {/* Confidence */}
                    <td className="py-3 px-4 font-mono font-semibold text-slate-400">
                      {scan.confidence}%
                    </td>

                    {/* Severity */}
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] uppercase font-mono font-semibold ${getSeverityBadge(scan.severity)}`}>
                        {scan.severity}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 text-xs font-mono text-slate-500">
                      {new Date(scan.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => navigate('/result', { state: { scanData: scan } })}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Report
                        </button>
                        <button
                          onClick={() => handleDelete(scan._id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/15 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination bar controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-emerald-500/10 pt-4 text-xs text-slate-500">
              <span>
                Showing page <strong className="text-slate-300">{pagination.page}</strong> of{' '}
                <strong className="text-slate-300">{pagination.totalPages}</strong> ({pagination.total} records total)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 rounded-lg border border-emerald-500/15 bg-emerald-950/5 text-slate-400 hover:text-emerald-400 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === pagination.totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                  className="p-1.5 rounded-lg border border-emerald-500/15 bg-emerald-950/5 text-slate-400 hover:text-emerald-400 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default History;
