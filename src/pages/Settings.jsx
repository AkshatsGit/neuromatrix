// Settings Page component with Custom PFP Image Uploader (Black & Gold Premium Edition)
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { saveUserProfile, checkUsernameExists } from '../firebase/dbService';
import Sidebar from '../components/Sidebar';
import MobileNav from '../components/MobileNav';
import Header from '../components/Header';
import { FaUser, FaAt, FaEnvelope, FaCheckCircle, FaTimesCircle, FaUpload, FaTrashAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Settings = () => {
  const { user, isOfflineMode, updateUserProfileState } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Settings states
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Username validation states
  const [usernameError, setUsernameError] = useState('');
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState(true);

  // Initialize fields
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      const rawUser = (user.username || '').replace(/^@/, '');
      setUsername(rawUser);
      setPhotoURL(user.photoURL || '');
    }
  }, [user]);

  // Debounced username availability validation
  useEffect(() => {
    if (!user) return;
    const currentRaw = (user.username || '').replace(/^@/, '');
    
    if (username.toLowerCase() === currentRaw.toLowerCase()) {
      setUsernameAvailable(true);
      setUsernameError('');
      return;
    }

    if (!username) {
      setUsernameAvailable(false);
      setUsernameError('');
      return;
    }

    const regex = /^[a-zA-Z0-9_]{3,15}$/;
    if (!regex.test(username)) {
      setUsernameAvailable(false);
      setUsernameError('3-15 characters, alphanumeric & underscore only.');
      return;
    }

    setUsernameError('');
    setUsernameChecking(true);

    const delay = setTimeout(async () => {
      try {
        const taken = await checkUsernameExists(username);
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
  }, [username, user]);

  // Handle image upload & base64 conversion
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    setSuccess('');

    // Check size limit: 1.5MB max to keep RTDB payloads light and performant
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Profile image must be under 1.5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoURL(reader.result); // sets the base64 data URL
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoURL('');
    setError('');
    setSuccess('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess('');

    if (!displayName.trim()) {
      setError('Please enter a display name.');
      return;
    }

    if (!usernameAvailable) {
      setError('Please enter a valid, available username.');
      return;
    }

    setLoading(true);
    try {
      const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
      const updatedProfile = await saveUserProfile(
        user.uid,
        cleanUsername,
        displayName.trim(),
        user.email,
        photoURL
      );

      // Sync Context State
      updateUserProfileState(updatedProfile);
      setSuccess('Settings and profile picture saved successfully!');
    } catch (err) {
      console.error(err);
      setError('Failed to update settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = () => {
    return displayName ? displayName.charAt(0).toUpperCase() : 'U';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-transparent flex flex-col md:flex-row select-none">
      <Sidebar />
      <MobileNav />

      {/* Main Page Area - z-10 for layering */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen pb-24 md:pb-6 relative z-10">
        <Header />

        <main className="flex-grow pt-2 md:pt-3 pb-6 px-6 md:pb-8 md:px-8 max-w-4xl mx-auto w-full space-y-6 overflow-y-auto">
          {/* Header */}
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-outfit">
              Wallet Settings
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Customize your profile identifiers and upload your system profile picture.
            </p>
          </div>

          {/* Settings Grid Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Form details */}
            <div className="lg:col-span-2 glass-card rounded-3xl p-6 md:p-8 space-y-5">
              
              {/* Alert Messaging */}
              {error && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  {success}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                
                {/* Display Name */}
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Display Name</label>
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

                {/* Username */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Username</label>
                    <span className="text-[10px] text-amber-400 font-semibold font-mono">@{username || 'username'}</span>
                  </div>
                  <div className="relative">
                    <FaAt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
                    <input
                      type="text"
                      placeholder="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.trim())}
                      className="w-full h-11 pl-11 pr-10 rounded-xl text-sm font-medium glass-input font-mono"
                      disabled={loading}
                    />
                    
                    {/* Status check markers */}
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
                      {usernameChecking && (
                        <span className="w-4 h-4 border-2 border-slate-500/20 border-t-amber-400 rounded-full animate-spin" />
                      )}
                      {!usernameChecking && usernameAvailable === true && username !== '' && (
                        <FaCheckCircle className="text-emerald-400 text-sm" />
                      )}
                      {!usernameChecking && usernameAvailable === false && username !== '' && (
                        <FaTimesCircle className="text-rose-500 text-sm" />
                      )}
                    </div>
                  </div>
                  
                  {usernameError && (
                    <p className="text-rose-400 text-[10px] font-semibold mt-1 pl-1">{usernameError}</p>
                  )}
                </div>

                {/* Email (Read-Only) */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Email Address</label>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Locked</span>
                  </div>
                  <div className="relative">
                    <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700 text-xs" />
                    <input
                      type="email"
                      value={user.email || 'guest@domain.com'}
                      className="w-full h-11 pl-11 pr-4 rounded-xl text-sm font-medium bg-[#101015]/40 border border-white/[0.02] text-slate-500 cursor-not-allowed select-none"
                      disabled={true}
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading || !usernameAvailable}
                  className="w-full h-12 rounded-xl btn-3d-gold shimmer-btn font-bold text-sm tracking-wide transition-all duration-200 mt-6 select-none flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:pointer-events-none text-indigo-950 font-outfit"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-indigo-950/30 border-t-indigo-950 rounded-full animate-spin" />
                  ) : (
                    'Save Settings'
                  )}
                </button>

              </form>
            </div>

            {/* Custom Image File Uploader Panel */}
            <div className="glass-card rounded-3xl p-6 flex flex-col justify-between items-center text-center space-y-6">
              <div className="w-full">
                <h3 className="text-sm font-bold text-white font-outfit">Profile Picture</h3>
                <p className="text-slate-500 text-[10px] mt-0.5">
                  Upload a custom image. If empty, the plain first letter of your name will be displayed.
                </p>
              </div>

              {/* Avatar Image / Initials Badge View */}
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-600 p-1 shadow-2xl flex items-center justify-center overflow-hidden shrink-0">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#121217] flex items-center justify-center font-black text-5xl text-amber-400 font-outfit select-none">
                      {getInitials()}
                    </div>
                  )}
                </div>

                {/* Floating Clear Button */}
                {photoURL && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-red-600 border border-red-500 text-white flex items-center justify-center hover:bg-red-500 transition-colors duration-200 cursor-pointer shadow-lg"
                    title="Remove Photo"
                  >
                    <FaTrashAlt className="text-xs" />
                  </button>
                )}
              </div>

              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="pfp-file-input"
              />

              {/* Upload CTA Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                className="w-full h-11 rounded-xl btn-3d-black shimmer-btn text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 select-none cursor-pointer"
              >
                <FaUpload />
                <span>Upload Custom Photo</span>
              </button>
              
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Max 1.5MB</span>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default Settings;
