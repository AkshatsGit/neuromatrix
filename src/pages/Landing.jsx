// Landing Page component for Neuro Matrix (Black & Gold Premium Edition)
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { FaWallet, FaBolt, FaShieldAlt } from 'react-icons/fa';
import Logo from '../components/Logo';

const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleStart = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } }
  };

  const steps = [
    {
      num: '01',
      icon: FaWallet,
      title: 'Cap Your Cognitive Account',
      desc: 'Begin every morning with a refreshed balance of 1,000 Mental Energy Points. Watch your capital represent your overall cognitive battery.'
    },
    {
      num: '02',
      icon: FaBolt,
      title: 'Debit Everyday Strain',
      desc: 'Instantly deduct points by logging stressful tasks: poor sleep, exam deadlines, and workloads charge your balance immediately.'
    },
    {
      num: '03',
      icon: FaShieldAlt,
      title: 'Secure the Burnout Vault',
      desc: 'Visualize your threshold using color-coded warning triggers. Take automated micro-breaks when remaining points fall below critical levels.'
    }
  ];

  return (
    <div className="relative min-h-screen bg-transparent overflow-hidden flex flex-col justify-between selection:bg-amber-500/30 selection:text-white">
      {/* Background Decorative Gold/Charcoal Glow Circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-amber-500/[0.03] blur-[150px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-yellow-500/[0.02] blur-[150px] pointer-events-none z-0" />

      {/* Top Navigation Header - Explicitly z-10 for layering */}
      <header className="w-full max-w-7xl mx-auto px-6 py-8 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
          <Logo className="w-11 h-11 md:w-14 md:h-14 shrink-0 animate-pulse" />
          <span className="text-xl md:text-3xl font-extrabold tracking-tight text-white font-outfit">Neuro Matrix</span>
        </div>

        <button
          onClick={handleStart}
          className="px-6 py-3 text-xs md:text-sm font-bold btn-3d-black shimmer-btn rounded-xl md:rounded-2xl cursor-pointer"
        >
          {user ? 'Go to Dashboard' : 'Sign In'}
        </button>
      </header>

      {/* Main Hero Content - Explicit z-10 for layering */}
      <main className="max-w-7xl mx-auto px-6 py-4 md:py-20 flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-16 z-10 w-full relative">
        
        {/* Left Text Panel */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="flex-1 flex flex-col text-center lg:text-left items-center lg:items-start"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-4 md:mb-6 animate-pulse"
          >
            <span>🏦 Digital Banking for Mental reserves</span>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-4 md:mb-6 font-outfit"
          >
            Managing Mental Energy <br className="hidden sm:inline" />
            <span className="text-gradient-gold">Like Money.</span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="text-slate-400 text-xs sm:text-lg max-w-xl mb-6 md:mb-10 leading-relaxed font-normal"
          >
            Neuro Matrix is a premium banking-style cognitive tracking portal. Treat your mental reserves as liquid assets. Log everyday stressors, visualize capacity thresholds, and block burnout before it starts.
          </motion.p>

          <motion.button
            variants={itemVariants}
            onClick={handleStart}
            className="hidden lg:flex px-8 py-4 btn-3d-gold btn-3d-glow shimmer-btn font-extrabold rounded-2xl transition-all duration-300 items-center gap-3 text-base cursor-pointer text-indigo-950 font-outfit"
          >
            <span>Go to Dashboard</span>
            <span className="text-indigo-900/60 font-bold">→</span>
          </motion.button>
        </motion.div>

        {/* Right Animated Circular HUD Panel */}
        <div className="flex-1 flex flex-col items-center justify-center select-none gap-6">
          <div className="relative p-6 sm:p-8 rounded-full border border-white/[0.03] bg-white/[0.01]">
            
            {/* Animated Outer Dash Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
              <motion.circle
                cx="50"
                cy="50"
                r="46"
                stroke="url(#goldGlow)"
                strokeWidth="1.5"
                fill="none"
                strokeDasharray="6 4"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 40, ease: 'linear' }}
              />
              <defs>
                <linearGradient id="goldGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#b45309" stopOpacity="0.4" />
                </linearGradient>
              </defs>
            </svg>

            {/* Glowing Circular HUD Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-44 h-44 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-amber-500/5 to-yellow-600/5 border border-white/[0.08] flex flex-col items-center justify-center shadow-[0_0_80px_rgba(245,158,11,0.1)] overflow-hidden"
            >
              {/* Rotating background radial glow */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(245,158,11,0.1),transparent_55%)]"
              />
              
              <span className="text-[8px] sm:text-[10px] text-slate-500 tracking-widest uppercase font-bold">Mental Balance</span>
              <motion.span
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
                className="text-4xl sm:text-7xl font-extrabold text-white tracking-tight leading-none my-1 font-outfit"
              >
                1000
              </motion.span>
              <span className="text-[9px] sm:text-xs font-bold text-amber-400 tracking-wider uppercase font-outfit">Points Remaining</span>
              
              <div className="absolute bottom-6 sm:bottom-10 w-16 sm:w-24 h-1 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full opacity-65" />
            </motion.div>
          </div>

          {/* Mobile-only Action Button */}
          <motion.button
            variants={itemVariants}
            onClick={handleStart}
            className="flex lg:hidden px-8 py-3.5 btn-3d-gold btn-3d-glow shimmer-btn font-extrabold rounded-2xl transition-all duration-300 items-center gap-3 text-sm cursor-pointer text-indigo-950 font-outfit shadow-lg shadow-amber-500/5"
          >
            <span>Go to Dashboard</span>
            <span className="text-indigo-900/60 font-bold">→</span>
          </motion.button>
        </div>
      </main>

      {/* How It Works Section - z-10 for layering */}
      <section className="w-full max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/40 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h3 className="text-3xl font-bold text-white mb-4 font-outfit">Financial Framework</h3>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Protecting your sanity shouldn't be abstract. Neuro Matrix implements bank-level structure, mapping cognitive exhaustion to visual math.
          </p>
        </div>

        {/* Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: 'easeOut' }}
              className="gold-glass-card rounded-3xl p-8 relative flex flex-col items-start gap-6 group hover:translate-y-[-8px] transition-all duration-300"
            >
              <div className="w-full flex justify-between items-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500/15 to-yellow-500/5 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-md">
                  <step.icon className="text-xl" />
                </div>
                <span className="text-gradient-gold text-3xl font-black font-outfit leading-none tracking-tight">
                  {step.num}
                </span>
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-white font-outfit group-hover:text-amber-400 transition-colors duration-200">
                  {step.title}
                </h4>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed font-normal">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Landing Footer - z-10 for layering */}
      <footer className="w-full border-t border-slate-800/40 py-8 relative z-10 bg-[#030307]/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-500">
            <Logo className="w-4.5 h-4.5 opacity-80" />
            <span className="text-xs font-semibold font-outfit">© 2026 Neuro Matrix Inc. All rights reserved.</span>
          </div>
          <span className="text-xs text-slate-500">
            Built with React, Tailwind CSS v4, and Framer Motion.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
