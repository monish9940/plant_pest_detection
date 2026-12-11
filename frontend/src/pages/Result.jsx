import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Download, Share2, AlertTriangle, CheckCircle2, ShieldAlert, FileText, ArrowLeft, RefreshCw, Bug, BrainCircuit } from 'lucide-react';

const Result = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const scanData = location.state?.scanData;

  // Fallback if no result passed
  if (!scanData) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col items-center justify-center gap-4 text-center">
        <AlertTriangle className="w-10 h-10 text-rose-400" />
        <div>
          <h3 className="text-md font-bold text-slate-200">No Scan Data Located</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">Scan details were not passed. Navigate to dashboard or start a new scan.</p>
        </div>
        <Link to="/scan" className="px-6 py-2.5 rounded-xl bg-emerald-400 text-black text-xs font-semibold shadow">
          Start Scan
        </Link>
      </div>
    );
  }

  const {
    crop,
    disease,
    confidence,
    severity,
    affectedArea,
    imageUrl,
    detectionTimeMs,
    quantumMetrics,
    treatmentDetails,
    createdAt,
    spots,
    pestData,
    heatmapImage
  } = scanData;

  const isHealthy = disease === 'Healthy Plant';

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `LeafLens AI - Disease Report: ${crop}`,
        text: `Crop Leaf scan detected ${disease} with ${confidence}% confidence.`,
        url: window.location.href,
      }).catch(err => console.log('Share error:', err));
    } else {
      alert('Sharing capability is not supported on this browser. Copy the URL to share.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 print:p-0">
      
      {/* Page header (hidden in print) */}
      <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4 print:hidden">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Overview
        </button>
        <div className="flex gap-3">
          <button
            onClick={handleShare}
            className="p-2.5 rounded-xl border border-emerald-500/15 bg-emerald-950/5 text-slate-400 hover:text-emerald-400 transition-all flex items-center gap-1.5 text-xs font-semibold"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 shadow-glow flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Main printable report body */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-1">
        
        {/* Left column: Leaf image preview & Quantum metrics */}
        <div className="md:col-span-1 flex flex-col gap-6">
          
          {/* Diagnostic image card */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-4">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">INGESTED CROP MATRIX</span>
            <div className="relative aspect-square rounded-xl overflow-hidden border border-emerald-500/10 bg-black">
              {imageUrl ? (
                <>
                  <img
                    src={imageUrl}
                    alt="Ingested leaf photo"
                    className="w-full h-full object-cover"
                  />
                  {heatmapImage && (
                    <img
                      src={heatmapImage}
                      alt="Heatmap Overlay"
                      className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
                    />
                  )}
                  {/* Highlight defective / affected spots layer */}
                  {spots && spots.map((spot, idx) => (
                    <div
                      key={idx}
                      className="absolute border-2 border-rose-500/80 bg-rose-500/15 rounded animate-pulse"
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        width: `${spot.w}%`,
                        height: `${spot.h}%`
                      }}
                    >
                      <span className="absolute -top-4 left-0 text-[8px] font-bold font-mono text-rose-400 bg-black/85 px-1 rounded border border-rose-500/20">
                        Spot {idx + 1}
                      </span>
                    </div>
                  ))}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <FileText className="w-12 h-12" />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>SCAN TIMESTAMP:</span>
              <span>{new Date(createdAt).toLocaleString()}</span>
            </div>
          </div>

          {/* Quantum telemetry card */}
          <div className="glass-card rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden">
            
            {/* Cyan background decoration glow */}
            <div className="absolute -right-12 -bottom-12 w-24 h-24 rounded-full bg-cyan-500/5 blur-2xl"></div>

            <div>
              <span className="text-[9px] uppercase font-mono tracking-widest text-cyan-400">Calibration metrics</span>
              <h4 className="text-sm font-bold text-slate-200 mt-0.5">LeafLens AI Analysis Parameters</h4>
            </div>

            <div className="flex flex-col gap-3 border-t border-emerald-500/10 pt-4 text-xs font-mono">
              <div className="flex justify-between items-center text-slate-400">
                <span>Qubit Fidelity:</span>
                <span className="text-slate-200 font-semibold">{quantumMetrics?.qubitFidelity || 95.8}%</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Entanglement Entropy:</span>
                <span className="text-slate-200 font-semibold">{quantumMetrics?.entanglementEntropy || 0.81}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>State Coherence:</span>
                <span className="text-slate-200 font-semibold">{quantumMetrics?.stateCoherence || 91.2}%</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Optimization Gain:</span>
                <span className="text-cyan-400 font-semibold">{quantumMetrics?.optimizationGain || '+16.5%'}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 border-t border-emerald-500/5 pt-2">
                <span>Total Inference Latency:</span>
                <span className="text-slate-200 font-semibold">{detectionTimeMs || 112} ms</span>
              </div>
              <button
                onClick={() => navigate('/quantum')}
                className="mt-4 px-4 py-2 w-full rounded-xl text-xs font-semibold text-white bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-500/40 transition-all flex justify-center items-center gap-2"
              >
                <BrainCircuit className="w-4 h-4" />
                View Quantum Details
              </button>
            </div>
          </div>

        </div>

        {/* Right column: Disease details and treatments */}
        <div className="md:col-span-2 flex flex-col gap-6">
          
          {pestData && (
            <div className="glass-card rounded-2xl p-6 flex flex-col gap-6">
              <div className="flex flex-col border-b border-emerald-500/10 pb-5">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Pest Detection Analysis</span>
                <h3 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-2">
                  <Bug className="w-5 h-5 text-rose-400" />
                  Pest Infestation Found
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-mono font-bold tracking-wider text-rose-400">PEST TYPE</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    {pestData.type || 'Unknown Pest'}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-mono font-bold tracking-wider text-rose-400">POPULATION DENSITY</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    {pestData.density || 'High'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Core Diagnosis results */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-6">
            
            {/* Classification Header info */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-500/10 pb-5">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">DIAGNOSIS REPORT</span>
                <h3 className="text-2xl font-bold text-slate-100 mt-1 flex items-center gap-2">
                  {crop} - {disease}
                </h3>
              </div>
              
              <span className={`px-4 py-1.5 rounded-full border text-xs font-mono font-bold uppercase tracking-wider ${
                isHealthy
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400 glow-emerald'
                  : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
              }`}>
                {isHealthy ? 'Healthy Plant' : 'Pathogen Detected'}
              </span>
            </div>

            {/* Diagnostic severity grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
              <div className="flex flex-col gap-1 p-4 rounded-xl border border-emerald-500/10 bg-emerald-950/5">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Inference Confidence</span>
                <span className="text-xl font-extrabold text-slate-100 font-mono mt-1">{confidence}%</span>
              </div>
              <div className="flex flex-col gap-1 p-4 rounded-xl border border-emerald-500/10 bg-emerald-950/5">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Severity Weight</span>
                <span className={`text-xl font-extrabold font-mono mt-1 ${
                  severity === 'High' ? 'text-rose-400' : severity === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {severity}
                </span>
              </div>
              <div className="flex flex-col gap-1 p-4 rounded-xl border border-emerald-500/10 bg-emerald-950/5">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Leaf Affected Area</span>
                <span className="text-xl font-extrabold text-slate-100 font-mono mt-1">{affectedArea}</span>
              </div>
            </div>

            {/* Scientific details */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-mono font-bold tracking-wider text-slate-500">SYMPTOM DESCRIPTION</span>
              <p className="text-sm text-slate-300 leading-relaxed font-medium">
                {isHealthy 
                  ? 'Leaf cells show standard structural properties with uniform green chlorophyll pigment distributions. Cell walls are fully coherent with optimal moisture/water content.'
                  : 'The visual anomalies represent concentric rings or spot lesions, showing standard signs of pathogen infestation. Fungal spore mycelium has compromised the inner cellular tissues.'}
              </p>
            </div>

          </div>

          {/* Treatment Recommendations */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-6">
            
            <div className="border-b border-emerald-500/10 pb-4">
              <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500">Prescription synthesizer</span>
              <h4 className="text-md font-bold text-slate-200 mt-0.5">Agronomy Treatment Directives</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              
              {/* Organic treatment */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono font-bold tracking-wider text-emerald-400">ORGANIC REMEDY PROTOCOL</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {treatmentDetails?.organic || 'Maintain routine watering and monitoring.'}
                </p>
              </div>

              {/* Chemical treatment */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono font-bold tracking-wider text-cyan-400 font-bold">CHEMICAL PROTECTANT PROTOCOL</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {treatmentDetails?.chemical || 'None required for healthy plant structures.'}
                </p>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-t border-emerald-500/10 pt-5">
              
              {/* Recommended fertilizer */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono font-bold tracking-wider text-slate-500">RECOMMENDED FERTILIZER ADJUSTMENT</span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {treatmentDetails?.fertilizer || 'Maintain standard balanced NPK inputs.'}
                </p>
              </div>

              {/* Recovery Time */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono font-bold tracking-wider text-slate-500">ESTIMATED RECOVERY WINDOW</span>
                <p className="text-xs text-slate-300 font-mono font-bold">
                  {treatmentDetails?.recoveryTime || '0 Days (Optimal Health)'}
                </p>
              </div>

            </div>

            {/* Prevention tips */}
            <div className="flex flex-col gap-2 border-t border-emerald-500/10 pt-5">
              <span className="text-xs font-mono font-bold tracking-wider text-slate-500">PROPHYLACTIC PREVENTATIVE MEASURES</span>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {treatmentDetails?.prevention || 'Regular field rotations and weekly visual monitoring.'}
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Result;
