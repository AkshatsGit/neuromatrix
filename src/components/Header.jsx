// Application Header component
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaWifi } from 'react-icons/fa';
import Logo from './Logo';

const Header = () => {
  const { user, isOfflineMode } = useAuth();
  const navigate = useNavigate();

  // Format today's date nicely
  const getFormattedDate = () => {
    const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  if (!user) return null;

  return (
    <header className="w-full h-20 border-b border-slate-800/40 bg-[#0B0A14]/40 backdrop-blur-md px-6 md:px-10 flex items-center justify-between select-none z-20 relative">
      {/* Mobile Branding & Desktop Date */}
      <div className="flex items-center gap-3">
        {/* Mobile-only Logo */}
        <div className="flex md:hidden items-center gap-2">
          <Logo className="w-8 h-8 shrink-0" />
          <h1 className="text-sm font-bold text-white font-outfit">Neuro Matrix</h1>
        </div>

        {/* Desktop Date */}
        <div className="hidden md:flex flex-col">
          <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Today's Balance</span>
          <span className="text-sm font-medium text-slate-300">{getFormattedDate()}</span>
        </div>
      </div>

      {/* Right Side Status Details */}
      <div className="flex items-center gap-4">
        {/* Connection Mode Status */}
        {isOfflineMode ? (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[11px] font-semibold text-amber-400">
            <FaWifi className="animate-pulse" />
            <span>Offline Mode (LocalStorage)</span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Syncing with Realtime DB</span>
          </div>
        )}

        {/* User Mini Profile */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-400 hidden sm:inline">
            Hello, <span className="font-bold text-slate-200">{user.displayName || 'Akshat'}</span> <span className="text-[10px] font-semibold text-amber-400 font-mono">{user.username || '@guest'}</span>
          </span>
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-600 p-0.5 flex items-center justify-center text-amber-400 shadow-md shrink-0 cursor-pointer overflow-hidden" onClick={() => navigate('/settings')}>
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full rounded-full bg-[#121217] flex items-center justify-center text-xs font-bold font-outfit">
                {user.displayName ? user.displayName.substring(0, 2).toUpperCase() : 'US'}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
