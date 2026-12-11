import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, LogOut, User, Shield, Bell } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated, language, changeLanguage } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full px-6 py-4 backdrop-blur-md border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/95">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-[1px] shadow-glow">
            <div className="w-full h-full bg-[var(--bg-card)] rounded-xl flex items-center justify-center overflow-hidden">
              <img src="/leaflens-logo.svg" alt="LeafLens AI logo" className="w-10 h-10 group-hover:scale-105 transition-transform" />
            </div>
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent glow-emerald">
              LeafLens AI
            </span>
            <span className="block text-[9px] uppercase tracking-widest text-cyan-400 font-mono">Smart Agriculture Intelligence</span>
          </div>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center gap-6">
          {/* Global Language Toggle */}
          <div className="flex items-center bg-gray-900 rounded-lg p-1 border border-gray-700">
            <button 
              onClick={() => changeLanguage('en')}
              className={`px-2 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${language === 'en' ? 'bg-gray-800 text-emerald-400 shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
              title="Switch to English"
            >
              🇺🇸 EN
            </button>
            <button 
              onClick={() => changeLanguage('ta')}
              className={`px-2 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${language === 'ta' ? 'bg-gray-800 text-emerald-400 shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
              title="Switch to Tamil"
            >
              🇮🇳 TA
            </button>
          </div>

          {isAuthenticated ? (
            <>
              {/* User Dashboard Redirection */}
              <Link
                to="/dashboard"
                className="text-sm font-medium text-emerald-400 hover:text-cyan-400 transition-colors"
              >
                Dashboard
              </Link>
              
              {/* Admin Panel (If user is Admin) */}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-cyan-500/20 bg-cyan-950/20 text-cyan-400 font-mono hover:bg-cyan-900/30 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  ADMIN
                </Link>
              )}

              {/* Profile Details */}
              <div className="flex items-center gap-3 pl-4 border-l border-emerald-500/10">
                <div className="flex flex-col text-right">
                  <span className="text-sm font-semibold text-slate-200">{user?.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono capitalize">{user?.role}</span>
                </div>
                <div className="w-9 h-9 rounded-xl border border-emerald-500/35 bg-emerald-950/20 flex items-center justify-center text-emerald-400">
                  <User className="w-4.5 h-4.5" />
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  title="Logout Session"
                  className="p-2 ml-1 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/15 transition-all"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="relative px-5 py-2 text-sm font-medium rounded-xl text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 transition-all shadow-glow hover:shadow-cyanGlow"
              >
                Launch App
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
