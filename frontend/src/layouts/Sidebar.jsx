import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Camera, History, ShieldAlert, User, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      name: 'Overview',
      path: '/dashboard',
      icon: LayoutDashboard
    },
    {
      name: 'Crop Scan',
      path: '/scan',
      icon: Camera
    },
    {
      name: 'Scan History',
      path: '/history',
      icon: History
    }
  ];

  return (
    <aside className="w-64 h-[calc(100vh-73px)] border-r border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col justify-between p-6">
      
      {/* Menu links */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-2 pl-3">SYSTEM GATEWAYS</span>
        
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/25 text-emerald-400 shadow-glow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-emerald-950/10 border border-transparent'
              }`
            }
          >
            <item.icon className="w-4 h-4" />
            {item.name}
          </NavLink>
        ))}

        {/* Administrator Portal */}
        {user?.role === 'admin' && (
          <>
            <div className="border-t border-emerald-500/10 my-4"></div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-2 pl-3">SUPERVISOR CONTROL</span>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border border-cyan-500/25 text-cyan-400 shadow-cyanGlow'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-cyan-950/10 border border-transparent'
                }`
              }
            >
              <ShieldAlert className="w-4 h-4" />
              Control Panel
            </NavLink>
          </>
        )}
      </div>

      {/* Account Info */}
      <div className="flex flex-col gap-4 border-t border-emerald-500/10 pt-6">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold uppercase font-mono">
            {user?.name ? user.name.slice(0, 2) : 'US'}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-semibold text-slate-200 truncate">{user?.name}</span>
            <span className="text-[10px] text-slate-500 truncate">{user?.email}</span>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/10 border border-transparent transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout Session
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
