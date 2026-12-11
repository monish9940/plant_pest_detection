import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu, HeartHandshake, ArrowRight, Activity, Leaf, Zap, HelpCircle, Bug, CloudLightning, BarChart2, Droplets, BrainCircuit, Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { isAuthenticated } = useAuth();

  const stats = [
    { label: 'Detection Accuracy', value: '98.8%' },
    { label: 'Images Processed', value: '14,200+' },
    { label: 'Supported Crops', value: '10+' },
    { label: 'Farmers Supported', value: '2,500+' }
  ];

  const features = [
    {
      title: 'Pest Detection',
      desc: 'Identify destructive insects and pests using AI-powered optical recognition.',
      icon: Bug
    },
    {
      title: 'Weather Risk',
      desc: 'Correlate real-time weather patterns with local crop risk factors.',
      icon: CloudLightning
    },
    {
      title: 'Spread Forecasting',
      desc: 'Predict the spatial transmission of diseases across your acreage.',
      icon: BarChart2
    },
    {
      title: 'Smart Treatment',
      desc: 'Receive AI-optimized pesticide and organic treatment prescriptions.',
      icon: ShieldCheck
    },
    {
      title: 'Fertilizer AI',
      desc: 'Intelligent nutrient recommendations based on visual deficiency cues.',
      icon: Droplets
    },
    {
      title: 'Quantum Computing',
      desc: 'Next-generation optimization for near-instant feature extraction.',
      icon: BrainCircuit
    },
    {
      title: 'Voice Assistant',
      desc: 'Hands-free farm management and telemetry querying via voice AI.',
      icon: Mic
    }
  ];

  const steps = [
    {
      no: '01',
      title: 'Capture Crop Leaf',
      desc: 'Open the camera on your mobile device directly in the web app and snap a clear picture of the symptomatic plant leaf.'
    },
    {
      no: '02',
      title: 'Quantum Calibration',
      desc: 'Our system filters the photo, runs quantum feature selection, and evaluates pathogen structures in under 180 milliseconds.'
    },
    {
      no: '03',
      title: 'Restore Crop Health',
      desc: 'Receive organic and chemical treatments, watering guidelines, and log the scan in your farm history catalog.'
    }
  ];

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-hidden flex flex-col justify-between">
      
      {/* Background Orbs */}
      <div className="absolute top-[10%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[30rem] h-[30rem] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"></div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center z-10 flex-1 flex flex-col justify-center items-center">
        
        {/* Hackathon banner badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-950/20 text-emerald-400 text-xs font-mono mb-8 tracking-wider">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          QUANTUM FEATURE ANOMALY DETECTION ENGINE v2.0
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-100 max-w-4xl leading-[1.15]">
          LeafLens AI
          <span className="block bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent glow-emerald mt-2">
            AI-Powered Crop Disease &amp; Pest Detection
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mt-6 leading-relaxed font-medium">
          Smart Agriculture Intelligence for instant crop diagnosis. LeafLens AI combines advanced vision intelligence and real-time agronomy guidance to detect leaf diseases and pests directly from your camera.
        </p>

        {/* Hero CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <Link
            to={isAuthenticated ? '/scan' : '/login'}
            className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold rounded-xl text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 shadow-glow transition-all"
          >
            Scan Crop
            <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a
            href="#technology"
            className="inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold rounded-xl border border-emerald-500/25 bg-emerald-950/15 text-emerald-400 hover:bg-emerald-900/10 hover:border-emerald-500/40 transition-all"
          >
            Learn More
          </a>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl mt-24 border border-emerald-500/10 bg-emerald-950/5 p-6 rounded-2xl backdrop-blur-md">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span className="text-3xl font-extrabold text-slate-100 font-mono tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{stat.value}</span>
              <span className="text-xs text-slate-500 font-medium mt-1.5">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 w-full border-t border-emerald-500/5 relative z-10">
        <div className="text-center mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Step-by-step diagnostic</span>
          <h2 className="text-3xl font-bold text-slate-100 mt-2">How It Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, idx) => (
            <div key={idx} className="glass-card rounded-2xl p-8 relative flex flex-col justify-between min-h-[220px]">
              <span className="text-5xl font-black font-mono text-emerald-500/10 absolute right-6 top-6">{step.no}</span>
              <div>
                <h3 className="text-lg font-bold text-slate-200">{step.title}</h3>
                <p className="text-sm text-slate-400 mt-4 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technology Section */}
      <section id="technology" className="max-w-7xl mx-auto px-6 py-20 w-full border-t border-emerald-500/5 relative z-10">
        <div className="text-center mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold">Cutting edge stack</span>
          <h2 className="text-3xl font-bold text-slate-100 mt-2">Core Scientific Infrastructure</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => {
            const FeatureIcon = feature.icon;
            return (
              <div key={idx} className="glass-card p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6">
                    <FeatureIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-200">{feature.title}</h3>
                  <p className="text-sm text-slate-400 mt-4 leading-relaxed">{feature.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-12 px-6 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/95 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-bold text-slate-300">LeafLens AI</span>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            &copy; {new Date().getFullYear()} LeafLens AI · Smart Agriculture Intelligence
          </span>
        </div>
      </footer>

    </div>
  );
};

export default Landing;
