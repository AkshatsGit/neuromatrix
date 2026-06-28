// History Log Page component
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserHistory } from '../firebase/dbService';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import Header from '../components/Header';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCalendarAlt, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { WARNING_LEVELS } from '../constants/stressPoints';

const History = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDays, setExpandedDays] = useState({});

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      try {
        const userHistory = await getUserHistory(user.uid);
        setHistory(userHistory);
        
        // Expand the most recent day by default if history exists
        if (userHistory.length > 0) {
          setExpandedDays({ [userHistory[0].date]: true });
        }
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const toggleDayExpand = (dateStr) => {
    setExpandedDays((prev) => ({
      ...prev,
      [dateStr]: !prev[dateStr]
    }));
  };

  // Determine stress warning status for styling historic days
  const getWarningLevel = (points) => {
    if (points > 600) return WARNING_LEVELS.STABLE;
    if (points >= 300) return WARNING_LEVELS.DECREASING;
    if (points >= 100) return WARNING_LEVELS.LOW;
    if (points >= 0) return WARNING_LEVELS.CRITICAL;
    return WARNING_LEVELS.BURNOUT;
  };

  const getStatusTextColors = (colorName) => {
    switch (colorName) {
      case 'green': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
      case 'yellow': return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
      case 'orange': return 'text-orange-400 border-orange-500/20 bg-orange-500/5';
      case 'red': return 'text-red-400 border-red-500/20 bg-red-500/5';
      case 'darkRed': return 'text-rose-400 border-rose-800/20 bg-rose-950/10';
      default: return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    }
  };

  const getProgressBarColor = (colorName) => {
    switch (colorName) {
      case 'green': return 'bg-emerald-500';
      case 'yellow': return 'bg-amber-500';
      case 'orange': return 'bg-orange-500';
      case 'red': return 'bg-red-500';
      case 'darkRed': return 'bg-rose-700';
      default: return 'bg-amber-500';
    }
  };

  const formatDateString = (dateStr) => {
    const [year, month, day] = dateStr.split('-');
    // Parse using local time components to avoid time zone shifts
    const date = new Date(year, month - 1, day);
    const options = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05050A] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-400 font-outfit">Retrieving Matrix archives...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent flex flex-col md:flex-row select-none">
      <Sidebar />
      <MobileNav />
 
      {/* Main Page Area - z-10 for layering */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen pb-24 md:pb-6 relative z-10">
        <Header />

        <main className="flex-grow pt-2 md:pt-3 pb-6 px-6 md:pb-8 md:px-8 max-w-5xl mx-auto w-full space-y-6 overflow-y-auto">
          {/* Header */}
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-outfit">
              Mental Wallet History
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Analyze your daily cognitive logs and stress points allocation.
            </p>
          </div>

          {/* History List */}
          <div className="space-y-4">
            {history.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center flex flex-col items-center justify-center h-80">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-white/[0.04] flex items-center justify-center text-slate-500 mb-4">
                  <FaCalendarAlt className="text-xl" />
                </div>
                <h3 className="text-base font-bold text-white mb-2 font-outfit">Archive Empty</h3>
                <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
                  No historical logs found. Start adding daily stressful events on the dashboard, and they will automatically populate here when the day resets.
                </p>
              </div>
            ) : (
              history.map((dayLog) => {
                const dayStatus = getWarningLevel(dayLog.remainingPoints);
                const statusColors = getStatusTextColors(dayStatus.color);
                const progressColor = getProgressBarColor(dayStatus.color);
                const isExpanded = !!expandedDays[dayLog.date];
                const ratio = Math.max(0, Math.min(100, (dayLog.remainingPoints / dayLog.startingBudget) * 100));

                return (
                  <motion.div
                    key={dayLog.date}
                    layout="position"
                    className="glass-card rounded-2xl overflow-hidden"
                  >
                    {/* Collapsed Header Accordion */}
                    <div
                      onClick={() => toggleDayExpand(dayLog.date)}
                      className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.01] transition-all duration-200 select-none"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 border border-white/[0.04] flex items-center justify-center text-amber-400 shadow-sm shrink-0">
                          <FaCalendarAlt className="text-sm" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white font-outfit">
                            {formatDateString(dayLog.date)}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {dayLog.activities.length} stress event{dayLog.activities.length !== 1 ? 's' : ''} recorded
                          </span>
                        </div>
                      </div>

                      {/* Stats Overview */}
                      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-6">
                        <div className="flex items-center gap-4 text-right">
                          <div>
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Spent</span>
                            <span className="text-xs font-bold text-slate-300 font-outfit">-{dayLog.totalUsed} pts</span>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Balance</span>
                            <span className={`text-xs font-bold font-outfit ${ratio <= 0 ? 'text-rose-500' : 'text-slate-200'}`}>
                              {dayLog.remainingPoints} pts
                            </span>
                          </div>
                        </div>

                        {/* Status badge */}
                        <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColors}`}>
                          {dayStatus.statusText}
                        </div>

                        <div className="text-slate-500 hover:text-slate-300">
                          {isExpanded ? <FaChevronUp className="text-sm" /> : <FaChevronDown className="text-sm" />}
                        </div>
                      </div>
                    </div>

                    {/* Progress indicator under title */}
                    <div className="px-5 pb-1">
                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden border border-white/[0.02]">
                        <div className={`h-full ${progressColor}`} style={{ width: `${ratio}%` }} />
                      </div>
                    </div>

                    {/* Expandable Activities Log */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="overflow-hidden bg-[#0a0912]/40 border-t border-slate-800/40"
                        >
                          <div className="p-5 space-y-3">
                            <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                              Debit Details
                            </h5>

                            {dayLog.activities.length === 0 ? (
                              <p className="text-xs text-slate-500 italic py-1 pl-1">
                                No specific debits logged. Point balance remained at maximum capacity.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {dayLog.activities.map((act) => (
                                  <div
                                    key={act.id}
                                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.01] border border-white/[0.03]"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <h6 className="text-xs font-semibold text-slate-300 truncate pr-2">
                                        {act.activityName}
                                      </h6>
                                      <span className="text-[9px] text-slate-600 font-medium">
                                        {new Date(act.createdAt).toLocaleTimeString([], {
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </span>
                                    </div>
                                    <span className="text-xs font-bold text-rose-400 font-outfit shrink-0">
                                      -{act.stressPoints} pts
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default History;
