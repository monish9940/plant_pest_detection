import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import Navbar from './layouts/Navbar';
import Sidebar from './layouts/Sidebar';

// Public Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Protected Pages
import Dashboard from './pages/Dashboard';
import CameraScan from './pages/CameraScan';
import Result from './pages/Result';
import History from './pages/History';
import Admin from './pages/Admin';
import PestScan from './pages/PestScan';
import WeatherRisk from './pages/WeatherRisk';
import Forecast from './pages/Forecast';
import Treatment from './pages/Treatment';
import Fertilizer from './pages/Fertilizer';
import QuantumVisualization from './pages/QuantumVisualization';
import VoiceAssistant from './pages/VoiceAssistant';
import Analytics from './pages/Analytics';

// Sub-layout for protected dashboard views containing Navbar + Sidebar + Content outlet
const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-73px)] bg-[var(--bg-primary)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Sub-layout for standalone full-screen pages containing only a scrollable body with Navbar
const MainLayout = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Views wrapped with top Navbar */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>

          {/* Protected Views wrapped with full Dashboard Layout (Navbar + Sidebar) */}
          <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/scan" element={<CameraScan />} />
            <Route path="/result" element={<Result />} />
            <Route path="/history" element={<History />} />
            <Route path="/pest-scan" element={<PestScan />} />
            <Route path="/weather" element={<WeatherRisk />} />
            <Route path="/forecast" element={<Forecast />} />
            <Route path="/treatment" element={<Treatment />} />
            <Route path="/fertilizer" element={<Fertilizer />} />
            <Route path="/quantum" element={<QuantumVisualization />} />
            <Route path="/voice" element={<VoiceAssistant />} />
            <Route path="/analytics" element={<Analytics />} />
            {/* Admin only restricted path */}
            <Route path="/admin" element={<ProtectedRoute adminOnly={true}><Admin /></ProtectedRoute>} />
          </Route>

          {/* Fallback Catch-All redirects back to landing */}
          <Route path="*" element={<Landing />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
