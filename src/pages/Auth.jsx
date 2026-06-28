// Authentication Page with integrated Username Onboarding Flow (Black & Gold Edition)
import React, { useState, useEffect } from 'react';
import { useNavigate as useNav } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { saveUserProfile, checkUsernameExists } from '../firebase/dbService';
import { FaGoogle, FaEnvelope, FaLock, FaUser, FaWifi, FaArrowLeft, FaAt, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Logo from '../components/Logo';
import { motion, AnimatePresence } from 'framer-motion';

const Auth = () => {
  const {
    user,
    login,
    signup,
    loginWithGoogle,
    resetPassword,
    isOfflineMode,
    loginAsGuest,
    needsOnboarding,
    completeOnboarding
  } = useAuth();
  
  const navigate = useNav();

  // Auth Form states
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  // Onboarding Form states
  const [onboardName, setOnboardName] = useState('');
  const [onboardUsername, setOnboardUsername] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState(null);

  useEffect(() => {
    if (user && !needsOnboarding) {
      navigate('/dashboard');
    }
  }, [user, needsOnboarding, navigate]);

  useEffect(() => {
    if (user) {
      setOnboardName(user.displayName || '');
      if (user.email) {
        const prefix = user.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
        setOnboardUsername(prefix);
      }
    }
  }, [user]);

  // Debounced Username availability checker
  useEffect(() => {
    if (!onboardUsername) {
      setUsernameAvailable(null);
      setUsernameError('');
      return;
    }

    const regex = /^[a-zA-Z0-9_]{3,15}$/;
    if (!regex.test(onboardUsername)) {
      setUsernameAvailable(false);
      setUsernameError('3-15 chars, alphanumeric & underscore only.');
      return;
    }

    setUsernameError('');
    setUsernameChecking(true);

    const delay = setTimeout(async () => {
      try {
        const taken = await checkUsernameExists(onboardUsername);
        if (taken) {
          setUsernameAvailable(false);
          setUsernameError('Username is already taken.');
        } else {
          setUsernameAvailable(true);
          setUsernameError('');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setUsernameChecking(false);
      }
    }, 450);

    return () => clearTimeout(delay);
  }, [onboardUsername]);

  const validateForm = () => {
    if (!email) {
      setError('Email address is required.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!isForgotPassword) {
      if (!password) {
        setError('Password is required.');
        return false;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isForgotPassword) {
        await resetPassword(email);
        setInfo(
          isOfflineMode
            ? 'Simulated password reset email sent successfully!'
            : 'Password reset link sent to your email address.'
        );
      } else if (isLoginTab) {
        await login(email, password);
      } else {
        await signup(email, password, displayName || email.split('@')[0]);
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password. Please try again.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists.');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Google Auth failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingSubmit = async (e) => {
    e.preventDefault();
    if (!onboardName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!usernameAvailable) {
      setError('Please select an available username.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const profile = await saveUserProfile(
        user.uid,
        onboardUsername,
        onboardName,
        user.email
      );
      completeOnboarding(profile);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent flex flex-col items-center justify-center p-6 selection:bg-amber-500/30 selection:text-white overflow-y-auto">
      {/* Background Decorative Glow */}
      <div className="absolute top-[20%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-amber-500/[0.02] blur-[120px] pointer-events-none z-0" />

      {/* Brand Header - z-10 layering */}
      <div className="flex items-center gap-3 mb-8 cursor-pointer z-10 relative" onClick={() => navigate('/')}>
        <Logo className="w-10 h-10 shrink-0" />
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white font-outfit">Neuro Matrix</h1>
          <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Mental Banking</p>
        </div>
      </div>

      {/* Auth Card Container - z-10 layering */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md glass-card rounded-3xl p-8 z-10 relative overflow-hidden"
      >
        {/* Offline notice inside card */}
        {isOfflineMode && (
          <div className="mb-6 flex flex-col gap-2 p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-amber-300 text-xs">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[10px]">
              <FaWifi className="animate-pulse text-amber-400" />
              <span>Offline / Demo Mode Active</span>
            </div>
            <p className="text-slate-400 leading-normal">
              Running without database connection. Mock entries will save to LocalStorage.
            </p>
          </div>
        )}

        {/* Action Result Messaging */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            {info}
          </div>
        )}

        <AnimatePresence mode="wait">
          {needsOnboarding ? (
            /* ONBOARDING STATE CARD */
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-3">
                  Setup Wallet Address
                </span>
                <h2 className="text-2xl font-bold text-white font-outfit">Select Username</h2>
                <p className="text-slate-400 text-xs mt-1">
                  Choose your identifiers to customize your Neuro Matrix banking logs.
                </p>
              </div>

              <form onSubmit={handleOnboardingSubmit} className="space-y-4">
                {/* Onboard Display Name */}
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Display Name</label>
                  <div className="relative">
                    <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                    <input
                      type="text"
                      placeholder="e.g. Akshat"
                      value={onboardName}
                      onChange={(e) => setOnboardName(e.target.value)}
                      className="w-full h-11 pl-11 pr-4 rounded-xl text-sm font-medium glass-input"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Onboard Username */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Username</label>
                    <span className="text-[10px] text-amber-400">e.g. @akshat</span>
                  </div>
                  <div className="relative">
                    <FaAt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                    <input
                      type="text"
                      placeholder="username"
                      value={onboardUsername}
                      onChange={(e) => setOnboardUsername(e.target.value.trim())}
                      className="w-full h-11 pl-11 pr-10 rounded-xl text-sm font-medium glass-input font-mono"
                      disabled={loading}
                    />
                    
                    {/* Status check markers */}
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
                      {usernameChecking && (
                        <span className="w-4 h-4 border-2 border-slate-500/20 border-t-amber-400 rounded-full animate-spin" />
                      )}
                      {!usernameChecking && usernameAvailable === true && (
                        <FaCheckCircle className="text-emerald-400 text-sm" />
                      )}
                      {!usernameChecking && usernameAvailable === false && (
                        <FaTimesCircle className="text-rose-500 text-sm" />
                      )}
                    </div>
                  </div>
                  
                  {usernameError && (
                    <p className="text-rose-400 text-[10px] font-semibold mt-1 pl-1">{usernameError}</p>
                  )}
                  {!usernameError && usernameAvailable === true && (
                    <p className="text-emerald-400 text-[10px] font-semibold mt-1 pl-1">Username is available!</p>
                  )}
                </div>

                {/* Complete Button */}
                <button
                  type="submit"
                  disabled={loading || !usernameAvailable}
                  className="w-full h-12 rounded-xl btn-3d-gold shimmer-btn btn-3d-glow font-bold text-sm tracking-wide transition-all duration-200 mt-6 select-none flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-indigo-950/30 border-t-indigo-950 rounded-full animate-spin" />
                  ) : (
                    'Activate Profile'
                  )}
                </button>
              </form>
            </motion.div>
          ) : isForgotPassword ? (
            /* FORGOT PASSWORD FORM */
            <motion.div
              key="forgotPassword"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              <button
                onClick={() => setIsForgotPassword(false)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white mb-4 transition-colors duration-200"
              >
                <FaArrowLeft />
                <span>Back to Login</span>
              </button>
              <h2 className="text-2xl font-bold text-white mb-2 font-outfit">Reset Password</h2>
              <p className="text-slate-400 text-xs mb-6">
                Enter your email address and we'll send you instructions to reset your password.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                    <input
                      type="email"
                      placeholder="name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 pl-11 pr-4 rounded-xl text-sm font-medium glass-input"
                      disabled={loading}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl btn-3d-gold shimmer-btn font-bold text-sm tracking-wide transition-all duration-200 mt-6 select-none flex items-center justify-center cursor-pointer"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-indigo-950/30 border-t-indigo-950 rounded-full animate-spin" />
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </form>
            </motion.div>
          ) : (
            /* STANDARD LOGIN / SIGNUP TAB CARDS */
            <motion.div
              key="authTabs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Tab Toggles */}
              <div className="flex bg-slate-900/60 p-1 rounded-2xl border border-white/[0.04] mb-4">
                <button
                  onClick={() => {
                    setIsLoginTab(true);
                    setError('');
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 select-none ${
                    isLoginTab
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-indigo-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setIsLoginTab(false);
                    setError('');
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 select-none ${
                    !isLoginTab
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-indigo-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white font-outfit">
                  {isLoginTab ? 'Welcome to Matrix' : 'Create Energy Wallet'}
                </h2>
                <p className="text-slate-400 text-xs mt-1">
                  {isLoginTab ? 'Access your daily mental budget balance sheet.' : 'Open a cognitive credit account today.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Display Name Input (Only on Sign Up Tab) */}
                {!isLoginTab && (
                  <div className="space-y-1">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                      <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                      <input
                        type="text"
                        placeholder="e.g. Akshat"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full h-11 pl-11 pr-4 rounded-xl text-sm font-medium glass-input"
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}

                {/* Email Input */}
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                    <input
                      type="email"
                      placeholder="name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 pl-11 pr-4 rounded-xl text-sm font-medium glass-input"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Password</label>
                    {isLoginTab && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setError('');
                          setInfo('');
                        }}
                        className="text-amber-400 hover:text-amber-300 text-[10px] font-semibold bg-transparent border-0 cursor-pointer"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 pl-11 pr-4 rounded-xl text-sm font-medium glass-input"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl btn-3d-gold shimmer-btn font-bold text-sm tracking-wide transition-all duration-200 mt-6 select-none flex items-center justify-center cursor-pointer text-indigo-950 font-outfit"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-indigo-950/30 border-t-indigo-950 rounded-full animate-spin" />
                  ) : isLoginTab ? (
                    'Sign In'
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="flex items-center my-6">
                <div className="flex-1 h-[1px] bg-slate-800" />
                <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold px-3">or</span>
                <div className="flex-1 h-[1px] bg-slate-800" />
              </div>

              {/* Social Logins */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full h-11 rounded-xl btn-3d-black shimmer-btn text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2.5 select-none cursor-pointer"
                >
                  <FaGoogle className="text-sm text-amber-500" />
                  <span>Continue with Google</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Back to Home Link */}
      <button
        onClick={() => navigate('/')}
        className="mt-6 text-xs text-slate-500 hover:text-slate-300 transition-colors duration-200 bg-transparent border-0 cursor-pointer z-10"
      >
        ← Back to landing page
      </button>
    </div>
  );
};

export default Auth;
