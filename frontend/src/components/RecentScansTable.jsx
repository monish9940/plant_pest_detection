import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ShieldAlert, Award } from 'lucide-react';

const RecentScansTable = ({ scans }) => {
  const navigate = useNavigate();

  if (!scans || scans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 border border-dashed border-emerald-500/15 rounded-xl bg-emerald-950/5">
        <span className="text-sm font-medium">No recent crop scans recorded</span>
        <span className="text-xs mt-1">Open the Crop Scan portal to upload or capture a leaf image.</span>
      </div>
    );
  }

  const getSeverityStyles = (severity) => {
    switch (severity) {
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
    <div className="overflow-x-auto w-full">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-emerald-500/10 text-slate-500 text-xs font-mono font-semibold uppercase tracking-wider">
            <th className="py-3 px-4">Crop</th>
            <th className="py-3 px-4">Diagnosis</th>
            <th className="py-3 px-4">Confidence</th>
            <th className="py-3 px-4">Severity</th>
            <th className="py-3 px-4">Scan Date</th>
            <th className="py-3 px-4 text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-emerald-500/5 text-sm text-slate-300">
          {scans.map((scan) => (
            <tr key={scan._id} className="hover:bg-emerald-950/5 transition-colors">
              
              {/* Crop Symbol and Name */}
              <td className="py-3.5 px-4 font-semibold text-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950/20 border border-emerald-500/15 flex items-center justify-center text-emerald-400 font-mono text-xs font-extrabold">
                    {scan.crop.slice(0, 2).toUpperCase()}
                  </div>
                  {scan.crop}
                </div>
              </td>

              {/* Diagnosis Name */}
              <td className="py-3.5 px-4">
                <span className={scan.disease === 'Healthy Plant' ? 'text-emerald-400 font-medium' : 'text-slate-300 font-medium'}>
                  {scan.disease}
                </span>
              </td>

              {/* Confidence Score & Quantum Score */}
              <td className="py-3.5 px-4 font-mono font-semibold text-slate-400">
                <div className="flex flex-col">
                  <span>{scan.confidence}%</span>
                  {scan.quantumMetrics && scan.quantumMetrics.quantum_confidence && (
                    <span className="text-[10px] text-fuchsia-400 font-bold" title="Quantum Confidence">
                      Q: {Math.round(scan.quantumMetrics.quantum_confidence * 100)}%
                    </span>
                  )}
                </div>
              </td>

              {/* Severity Badge */}
              <td className="py-3.5 px-4">
                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] uppercase font-mono font-semibold ${getSeverityStyles(scan.severity)}`}>
                  {scan.severity}
                </span>
              </td>

              {/* Date */}
              <td className="py-3.5 px-4 text-xs font-mono text-slate-500">
                {new Date(scan.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </td>

              {/* Actions */}
              <td className="py-3.5 px-4 text-center">
                <button
                  onClick={() => navigate('/result', { state: { scanData: scan } })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 hover:underline transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Report
                </button>
              </td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentScansTable;
