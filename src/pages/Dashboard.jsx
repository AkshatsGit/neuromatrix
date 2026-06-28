// Dashboard Page component
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getOrCreateTodayLog, getActivitiesForDate, addActivity, deleteActivity } from '../firebase/dbService';
import { DEFAULT_STRESS_ACTIVITIES, WARNING_LEVELS, INITIAL_DAILY_BUDGET } from '../constants/stressPoints';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import Header from '../components/Header';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import * as FaIcons from 'react-icons/fa';
import { getTodayLocalDateString } from '../utils/storage';

// Dynamic icon resolver
const StressIcon = ({ name, className }) => {
  const IconComponent = FaIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <FaIcons.FaRegFileAlt className={className} />;
};

// Animated Number Counter
const AnimatedCounter = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const start = prevValueRef.current;
    const end = value;
    if (start === end) return;

    const duration = 800; // ms
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad
      const easeProgress = progress * (2 - progress);
      const current = Math.round(start + (end - start) * easeProgress);
      
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        prevValueRef.current = end;
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  return <span>{displayValue}</span>;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [log, setLog] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customName, setCustomName] = useState('');
  const [customPoints, setCustomPoints] = useState('');
  const [addingState, setAddingState] = useState(false);
  const [actionError, setActionError] = useState('');

  // Fetch initial data
  const fetchData = async () => {
    if (!user) return;
    try {
      const todayStr = getTodayLocalDateString();
      const currentLog = await getOrCreateTodayLog(user.uid);
      const todayActivities = await getActivitiesForDate(user.uid, todayStr);
      setLog(currentLog);
      setActivities(todayActivities);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Check periodically for day shifts (Daily Reset)
    const interval = setInterval(() => {
      const todayStr = getTodayLocalDateString();
      if (log && log.date !== todayStr) {
        setLoading(true);
        fetchData();
      }
    }, 60000); // check every minute

    return () => clearInterval(interval);
  }, [user]);

  // Determine stress warning status
  const getWarningLevel = (points) => {
    if (points > 600) return WARNING_LEVELS.STABLE;
    if (points >= 300) return WARNING_LEVELS.DECREASING;
    if (points >= 100) return WARNING_LEVELS.LOW;
    if (points >= 0) return WARNING_LEVELS.CRITICAL;
    return WARNING_LEVELS.BURNOUT;
  };

  const status = log ? getWarningLevel(log.remainingPoints) : WARNING_LEVELS.STABLE;

  // Status-based color mapping for tailwind
  const getStatusColors = (colorName) => {
    switch (colorName) {
      case 'green':
        return {
          ring: 'stroke-emerald-500',
          text: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/20',
          glow: 'shadow-emerald-500/10',
          hex: '#10b981'
        };
      case 'yellow':
        return {
          ring: 'stroke-amber-500',
          text: 'text-amber-400',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/20',
          glow: 'shadow-amber-500/10',
          hex: '#f59e0b'
        };
      case 'orange':
        return {
          ring: 'stroke-orange-500',
          text: 'text-orange-400',
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/20',
          glow: 'shadow-orange-500/10',
          hex: '#f97316'
        };
      case 'red':
        return {
          ring: 'stroke-red-500',
          text: 'text-red-400',
          bg: 'bg-red-500/10',
          border: 'border-red-500/20',
          glow: 'shadow-red-500/10',
          hex: '#ef4444'
        };
      case 'darkRed':
        return {
          ring: 'stroke-rose-700',
          text: 'text-rose-500',
          bg: 'bg-rose-950/20',
          border: 'border-rose-800/30',
          glow: 'shadow-rose-700/10',
          hex: '#be123c'
        };
      default:
        return {
          ring: 'stroke-amber-500',
          text: 'text-amber-400',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/20',
          glow: 'shadow-amber-500/10',
          hex: '#f59e0b'
        };
    }
  };

  const colors = getStatusColors(status.color);

  // Add Activity Handler
  const handleAddActivity = async (name, points) => {
    if (!name || isNaN(points) || points <= 0) {
      setActionError('Please provide a valid activity name and stress cost.');
      return;
    }
    setActionError('');
    setAddingState(true);

    try {
      const result = await addActivity(user.uid, name, Number(points));
      if (result) {
        setLog(result.log);
        // Prepend activity
        setActivities((prev) => [result.activity, ...prev]);
        setCustomName('');
        setCustomPoints('');
      }
    } catch (err) {
      console.error(err);
      setActionError('Failed to record activity. Please try again.');
    } finally {
      setAddingState(false);
    }
  };

  // Delete Activity Handler — optimistic UI update for instant mobile feel
  const handleDeleteActivity = async (activityId, points, date) => {
    // 1. Snapshot current state for potential rollback
    const prevActivities = activities;
    const prevLog = log;

    // 2. Optimistically remove from UI immediately (no waiting for Firebase)
    setActivities((prev) => prev.filter((a) => a.id !== activityId));
    if (log) {
      const restoredPoints = Number(points);
      setLog((prev) => prev ? {
        ...prev,
        totalUsed: Math.max(0, (prev.totalUsed || 0) - restoredPoints),
        remainingPoints: (prev.startingBudget || 1000) - Math.max(0, (prev.totalUsed || 0) - restoredPoints),
      } : prev);
    }

    // 3. Fire Firebase update in background
    try {
      const result = await deleteActivity(user.uid, activityId, points, date);
      if (result?.log) {
        // Sync authoritative log from server
        setLog(result.log);
      }
    } catch (err) {
      console.error(err);
      // 4. Rollback on failure
      setActivities(prevActivities);
      setLog(prevLog);
      setActionError('Failed to remove activity. Please try again.');
    }
  };

  // Dynamic Recharts Chart Details: Maps each logged stressor to a different color segment
  const getPremiumColor = (index) => {
    const palette = [
      '#fbbf24', // Amber/Yellow
      '#f59e0b', // Solid Gold
      '#d97706', // Warm Amber
      '#b45309', // Dark Bronze
      '#f43f5e', // Rose Coral
      '#ec4899', // Pink
      '#84cc16', // Lime Gold
      '#78716c'  // Charcoal/Slate
    ];
    return palette[index % palette.length];
  };

  let chartData = [];
  if (log) {
    // Add each activity as a separate dynamic color slice
    activities.forEach((act, index) => {
      chartData.push({
        name: act.activityName,
        value: act.stressPoints,
        color: getPremiumColor(index)
      });
    });

    // Add remaining available energy if > 0 or if there are no logged activities yet
    const remaining = Math.max(0, log.remainingPoints);
    if (remaining > 0 || activities.length === 0) {
      chartData.push({
        name: 'Available Reserves',
        value: remaining,
        color: '#fbbf24' // Standard Gold
      });
    }
  } else {
    chartData = [
      { name: 'Available Reserves', value: 1000, color: '#fbbf24' }
    ];
  }

  // SVG configuration for Progress Ring
  const radius = 70;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  // Percentage remaining capped between 0 and 100 for visual progress path
  const remainingPercent = log
    ? Math.max(0, Math.min(100, (log.remainingPoints / log.startingBudget) * 100))
    : 100;
  const strokeDashoffset = circumference - (remainingPercent / 100) * circumference;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0A14] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-400 font-outfit">Synchronizing with Neuro Matrix...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent flex flex-col md:flex-row select-none">
      <Sidebar />
      <MobileNav />

      {/* Main Dashboard Space - z-10 for layering behind global rings */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen pb-24 md:pb-6 relative z-10">
        <Header />

        <main className="flex-grow pt-2 md:pt-3 pb-6 px-6 md:pb-8 md:px-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto">
          {/* Row 1: Header / Greeting + Burnout Card */}
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-outfit flex flex-col sm:flex-row sm:items-start sm:items-center gap-2">
                  <span className="text-gradient-gold">Good Morning, {user.displayName || 'Akshat'}</span>
                  {user.username && (
                    <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 rounded-lg font-mono w-fit sm:mt-1">
                      {user.username}
                    </span>
                  )}
                </h2>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 leading-normal font-normal">
                  Here is the status of your cognitive reserves in the Neuro Matrix.
                </p>
              </div>
            </div>
            
            {/* Warning Alert Banner */}
            <motion.div
              layout
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 20 }}
              className={`w-full xl:w-auto flex items-start gap-3.5 p-4 rounded-2xl ${colors.bg} ${colors.border} border`}
            >
              <div className={`mt-0.5 text-lg ${colors.text}`}>
                {status.color === 'green' ? <FaIcons.FaCheckCircle /> : <FaIcons.FaExclamationTriangle />}
              </div>
              <div>
                <h4 className={`text-xs font-bold uppercase tracking-wider ${colors.text} font-outfit`}>
                  {status.statusText}
                </h4>
                <p className="text-slate-300 text-xs mt-0.5 leading-relaxed max-w-md">
                  {status.message}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Row 2: Banking HUD - Circular progress ring, stats, and pie charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Progress Circle Panel */}
            <div className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden h-96">
              <div className="absolute top-4 left-5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                Energy Balance
              </div>

              {/* Progress Ring HUD */}
              <div className="relative w-52 h-52 flex items-center justify-center mb-6">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                  <defs>
                    <linearGradient id="ringGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fff3b0" />
                      <stop offset="30%" stopColor="#ffd700" />
                      <stop offset="70%" stopColor="#b45309" />
                      <stop offset="100%" stopColor="#ffd700" />
                    </linearGradient>
                    <filter id="progressRingGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>
                  {/* Background Track Circle */}
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    stroke="rgba(255,255,255,0.03)"
                    strokeWidth={strokeWidth}
                    fill="none"
                  />
                  {/* Foreground Animated Stroke - Gold 3D Gradient */}
                  <motion.circle
                    cx="80"
                    cy="80"
                    r={radius}
                    stroke="url(#ringGoldGradient)"
                    strokeWidth={strokeWidth}
                    fill="none"
                    filter="url(#progressRingGlow)"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    strokeLinecap="round"
                  />
                </svg>

                {/* Inner Counter Text */}
                <div className="absolute flex flex-col items-center text-center">
                  <div className="text-4xl md:text-5xl font-extrabold tracking-tighter leading-none font-outfit text-gradient-gold">
                    <AnimatedCounter value={log.remainingPoints} />
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1.5">
                    / {log.startingBudget} Points
                  </span>
                </div>
              </div>

              {/* Progress Percent Bar */}
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-400">Remaining Ratio</span>
                  <span className={`${colors.text}`}>
                    {Math.round((log.remainingPoints / log.startingBudget) * 100)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/[0.03]">
                  <motion.div
                    className={`h-full bg-gradient-to-r from-amber-500 to-yellow-400`}
                    style={{ width: `${Math.max(0, Math.min(100, (log.remainingPoints / log.startingBudget) * 100))}%` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(0, Math.min(100, (log.remainingPoints / log.startingBudget) * 100))}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>

            {/* Recharts Doughnut Chart Panel */}
            <div className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center relative h-96">
              <div className="absolute top-4 left-5 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                Stress Allocation
              </div>

              {/* Chart container */}
              <div className="w-full h-60 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      animationDuration={1000}
                    >
                      {chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0a0a0f',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '12px'
                      }}
                      itemStyle={{ color: '#fff', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Dynamic Legend details showing allocation list */}
              <div className="w-full flex flex-col gap-2 overflow-y-auto max-h-[110px] pr-2 mt-4 border-t border-slate-800/40 pt-3 select-none">
                {chartData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-300 font-medium truncate" title={item.name}>{item.name}</span>
                    </div>
                    <span className="text-slate-400 font-semibold shrink-0">{item.value} pts</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats Panel Grid */}
            <div className="grid grid-cols-2 gap-4 h-96">
              {/* Stat 1: Remaining */}
              <div className="glass-card rounded-3xl p-6 flex flex-col justify-between h-44">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FaIcons.FaRegSmile />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Remaining</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1 font-outfit">{log.remainingPoints}</h3>
                </div>
              </div>

              {/* Stat 2: Used */}
              <div className="glass-card rounded-3xl p-6 flex flex-col justify-between h-44">
                <div className="w-9 h-9 rounded-xl bg-rose-600/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <FaIcons.FaBolt />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Spent</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1 font-outfit">{log.totalUsed}</h3>
                </div>
              </div>

              {/* Stat 3: Total Actions */}
              <div className="glass-card rounded-3xl p-6 flex flex-col justify-between h-44">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FaIcons.FaListUl />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Stressors Count</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1 font-outfit">{activities.length}</h3>
                </div>
              </div>

              {/* Stat 4: Starting budget */}
              <div className="glass-card rounded-3xl p-6 flex flex-col justify-between h-44">
                <div className="w-9 h-9 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <FaIcons.FaWallet />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Starting Limit</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1 font-outfit">{log.startingBudget}</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Action Panel & Today's Activity Listing */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Quick Add and Custom add Forms */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Add */}
              <div className="glass-card rounded-3xl p-6 relative">
                <h3 className="text-base font-bold text-white mb-4 font-outfit">Quick Add Stressors</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DEFAULT_STRESS_ACTIVITIES.map((activity) => (
                    <button
                      key={activity.id}
                      onClick={() => handleAddActivity(activity.name, activity.points)}
                      disabled={addingState}
                      className="premium-stress-card flex items-center justify-between py-4.5 px-5 rounded-2xl text-left group cursor-pointer w-full"
                    >
                      <div className="flex items-center gap-3.5 relative z-10">
                        <div className="w-9 h-9 rounded-xl bg-[#090810] flex items-center justify-center text-slate-400 group-hover:text-amber-400 transition-colors duration-500">
                          <StressIcon name={activity.icon} className="text-sm" />
                        </div>
                        <span className="text-sm sm:text-base font-bold text-slate-200 group-hover:text-indigo-950 transition-colors duration-500 font-outfit">
                          {activity.name}
                        </span>
                      </div>
                      <span className="text-sm sm:text-base font-extrabold text-rose-400 group-hover:text-rose-950 transition-colors duration-500 font-outfit relative z-10">
                        -{activity.points}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Add Form */}
              <div className="glass-card rounded-3xl p-6">
                <h3 className="text-base font-bold text-white mb-4 font-outfit">Custom Activity Debit</h3>

                {actionError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                    {actionError}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddActivity(customName, customPoints);
                  }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
                >
                  <div className="sm:col-span-7 space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Activity Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Completed huge codebase commit"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      disabled={addingState}
                      className="w-full h-11 px-4 rounded-xl text-sm font-semibold glass-input font-outfit"
                    />
                  </div>
 
                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stress Points</label>
                    <input
                      type="number"
                      placeholder="e.g. 275"
                      value={customPoints}
                      onChange={(e) => setCustomPoints(e.target.value)}
                      disabled={addingState}
                      className="w-full h-11 px-4 rounded-xl text-sm font-semibold glass-input font-outfit"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addingState}
                    className="sm:col-span-2 h-11 rounded-xl btn-3d-purple shimmer-btn text-white text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center"
                  >
                    {addingState ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      'Debit Balance'
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Today's Transactions Card List */}
            <div className="glass-card rounded-3xl p-6 flex flex-col min-h-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-white font-outfit">Today's Stress Journal</h3>
                <span className="px-2 py-0.5 rounded-full bg-slate-900 text-[10px] font-bold text-slate-500 border border-white/[0.03]">
                  {activities.length} entries
                </span>
              </div>

              {/* Scrollable journal list */}
              <div className="flex-grow overflow-y-auto max-h-[360px] pr-1 space-y-3">
                <AnimatePresence initial={false}>
                  {activities.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-48 flex flex-col items-center justify-center text-center text-slate-500 px-4"
                    >
                      <FaIcons.FaSmile className="text-2xl text-slate-600 mb-2" />
                      <p className="text-xs font-semibold text-slate-400">Clean Ledger</p>
                      <p className="text-[10px] text-slate-500 mt-1">No stressors logged yet today. Your balance is fully intact!</p>
                    </motion.div>
                  ) : (
                    activities.map((act) => (
                      <motion.div
                        key={act.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9, x: 20, transition: { duration: 0.2 } }}
                        layout
                        className="premium-stress-card flex items-center justify-between p-4 rounded-2xl group w-full"
                      >
                        <div className="min-w-0 flex-1 relative z-10">
                          <h4 className="text-sm sm:text-base font-bold text-slate-200 group-hover:text-indigo-950 truncate pr-2 font-outfit transition-colors duration-500">
                            {act.activityName}
                          </h4>
                          <span className="text-[10px] text-slate-500 group-hover:text-indigo-900 font-semibold mt-1 inline-block transition-colors duration-500">
                            {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
 
                        <div className="flex items-center gap-3.5 ml-2 shrink-0 relative z-10">
                          <span className="text-sm sm:text-base font-extrabold text-rose-400 group-hover:text-rose-950 font-outfit transition-colors duration-500">
                            -{act.stressPoints}
                          </span>
                          <button
                            onClick={() => handleDeleteActivity(act.id, act.stressPoints, act.date)}
                            className="w-7 h-7 rounded-lg bg-black hover:bg-red-600 group-hover:bg-[#0c0b16]/90 text-slate-500 group-hover:text-amber-400 hover:text-white flex items-center justify-center border border-white/[0.03] group-hover:border-slate-800 transition-all duration-300 cursor-pointer"
                          >
                            <FaIcons.FaTrashAlt className="text-xs" />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
