// Desktop/Tablet Sidebar component
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { FaChartPie, FaHistory, FaSignOutAlt, FaWifi, FaCog } from 'react-icons/fa';
import Logo from './Logo';

const Sidebar = () => {
  const { user, logout, isOfflineMode } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: FaChartPie },
    { name: 'History Log', path: '/history', icon: FaHistory },
    { name: 'Settings', path: '/settings', icon: FaCog }
  ];

  if (!user) return null;

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-slate-800/60 bg-[#0c0b16]/75 backdrop-blur-xl z-30 p-6 select-none justify-between">
      {/* Brand Logo */}
      <div className="flex flex-col">
        <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <Logo className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white font-outfit">Neuro Matrix</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Mental Banking</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-amber-500/15 to-yellow-500/5 border-l-2 border-amber-500 rounded-xl"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <item.icon className={`text-lg relative z-10 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className="relative z-10">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Profile Section */}
      <div className="space-y-4">
        {/* Connection status banner */}
        {isOfflineMode && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
            <FaWifi className="animate-pulse text-amber-400" />
            <span>LocalStorage Offline Mode</span>
          </div>
        )}

        <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.04]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 p-0.5 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover rounded-full" />
              ) : (
                <div className="w-full h-full rounded-full bg-[#121217] flex items-center justify-center text-sm font-bold text-amber-400 font-outfit">
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-slate-200 truncate">{user.displayName || 'Akshat'}</h4>
              <p className="text-xs text-amber-400 font-semibold font-mono truncate">{user.username || '@guest'}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-semibold text-slate-400 hover:text-white bg-slate-900/40 hover:bg-red-500/10 hover:text-red-400 border border-white/[0.04] hover:border-red-500/20 rounded-xl transition-all duration-200"
          >
            <FaSignOutAlt className="text-sm" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
