// Mobile Bottom Navigation component
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaChartPie, FaHistory, FaSignOutAlt, FaCog } from 'react-icons/fa';

const MobileNav = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  if (!user) return null;

  return (
    <nav className="md:hidden fixed bottom-4 left-4 right-4 h-16 bg-[#0c0b16]/85 backdrop-blur-xl border border-white/[0.08] rounded-2xl z-30 shadow-2xl flex items-center justify-around px-4 select-none">
      {/* Dashboard NavLink */}
      <NavLink
        to="/dashboard"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
            isActive ? 'text-amber-400 font-semibold' : 'text-slate-400'
          }`
        }
      >
        <FaChartPie className="text-xl" />
        <span className="text-[10px] tracking-wide">Dashboard</span>
      </NavLink>

      {/* History NavLink */}
      <NavLink
        to="/history"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
            isActive ? 'text-amber-400 font-semibold' : 'text-slate-400'
          }`
        }
      >
        <FaHistory className="text-xl" />
        <span className="text-[10px] tracking-wide">History</span>
      </NavLink>

      {/* Settings NavLink */}
      <NavLink
        to="/settings"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
            isActive ? 'text-amber-400 font-semibold' : 'text-slate-400'
          }`
        }
      >
        <FaCog className="text-xl" />
        <span className="text-[10px] tracking-wide">Settings</span>
      </NavLink>

      {/* Logout button */}
      <button
        onClick={handleLogout}
        className="flex flex-col items-center justify-center gap-1 py-1 px-3.5 text-slate-400 hover:text-red-400 transition-all duration-200"
      >
        <FaSignOutAlt className="text-xl" />
        <span className="text-[10px] tracking-wide">Sign Out</span>
      </button>
    </nav>
  );
};

export default MobileNav;
