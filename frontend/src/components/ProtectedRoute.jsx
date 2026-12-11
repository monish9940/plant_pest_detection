import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-t-2 border-emerald-500 border-r-2 border-cyan-500 animate-spin"></div>
          <p className="text-emerald-500/80 text-sm tracking-wider animate-pulse font-mono">VERIFYING QUANTUM CRYPTOGRAPHY KEY...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login, storing original path for post-auth routing
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user?.role !== 'admin') {
    // Access denied for non-admins, redirect back to standard dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
