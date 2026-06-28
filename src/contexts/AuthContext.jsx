// Authentication Context and Provider
import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, isFirebaseAvailable } from '../firebase/config';
import { getUserProfile } from '../firebase/dbService';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(!isFirebaseAvailable);

  // Simulated Guest user for offline fallback
  const guestUser = {
    uid: 'guest_user_1000',
    displayName: 'Akshat',
    email: 'akshat@stressbudget.com',
    photoURL: null,
    isGuest: true
  };

  useEffect(() => {
    if (!isFirebaseAvailable) {
      // Check if guest user was logged in previously from localstorage
      const storedGuest = localStorage.getItem('stress_budget_guest_logged_in');
      if (storedGuest === 'true') {
        const localDisplayName = localStorage.getItem('stress_budget_guest_display_name') || 'Akshat';
        const localUsername = localStorage.getItem('stress_budget_guest_username') || 'akshat';
        const localPhoto = localStorage.getItem('stress_budget_guest_photo_url') || '';
        setUser({
          ...guestUser,
          displayName: localDisplayName,
          username: `@${localUsername.replace(/^@/, '')}`,
          photoURL: localPhoto
        });
      } else {
        setUser(null);
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user profile from database
        const profile = await getUserProfile(firebaseUser.uid);
        if (profile && profile.username) {
          setUser({
            ...firebaseUser,
            displayName: profile.displayName,
            username: profile.username,
            photoURL: profile.photoURL || ''
          });
          setNeedsOnboarding(false);
        } else {
          // User is authenticated but hasn't created a custom username/profile doc yet
          setUser(firebaseUser);
          setNeedsOnboarding(true);
        }
      } else {
        // Double check local storage guest session as fallback
        const storedGuest = localStorage.getItem('stress_budget_guest_logged_in');
        if (storedGuest === 'true') {
          const localDisplayName = localStorage.getItem('stress_budget_guest_display_name') || 'Akshat';
          const localUsername = localStorage.getItem('stress_budget_guest_username') || 'akshat';
          const localPhoto = localStorage.getItem('stress_budget_guest_photo_url') || '';
          setUser({
            ...guestUser,
            displayName: localDisplayName,
            username: `@${localUsername.replace(/^@/, '')}`,
            photoURL: localPhoto
          });
          setNeedsOnboarding(false);
        } else {
          setUser(null);
          setNeedsOnboarding(false);
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Email Signup
  const signup = async (email, password, displayName) => {
    if (!isFirebaseAvailable) {
      // Offline mock signup
      localStorage.setItem('stress_budget_guest_logged_in', 'true');
      const newUser = { ...guestUser, displayName, email, isGuest: true };
      setUser(newUser);
      return newUser;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      await updateProfile(firebaseUser, { displayName });
      setUser({ ...firebaseUser });
      return firebaseUser;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  // Email Login
  const login = async (email, password) => {
    if (!isFirebaseAvailable) {
      // Offline mock login
      localStorage.setItem('stress_budget_guest_logged_in', 'true');
      const mockUser = { ...guestUser, email, displayName: email.split('@')[0] };
      setUser(mockUser);
      return mockUser;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setUser(userCredential.user);
      return userCredential.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  // Google Sign-In
  const loginWithGoogle = async () => {
    if (!isFirebaseAvailable) {
      // Offline mock Google sign-in
      localStorage.setItem('stress_budget_guest_logged_in', 'true');
      setUser(guestUser);
      return guestUser;
    }

    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      setUser(userCredential.user);
      return userCredential.user;
    } catch (error) {
      console.error('Google Auth error:', error);
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    localStorage.removeItem('stress_budget_guest_logged_in');
    
    if (!isFirebaseAvailable) {
      setUser(null);
      return;
    }

    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  // Forgot Password
  const resetPassword = async (email) => {
    if (!isFirebaseAvailable) {
      // Mock reset
      console.log(`Password reset simulated for: ${email}`);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  };

  // Guest Bypass Login (Enables immediate trial)
  const loginAsGuest = () => {
    localStorage.setItem('stress_budget_guest_logged_in', 'true');
    setUser(guestUser);
  };

  // Complete profile onboarding locally in state
  const completeOnboarding = (profile) => {
    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        displayName: profile.displayName,
        username: profile.username,
        photoURL: profile.photoURL || ''
      };
    });
    setNeedsOnboarding(false);
  };

  // Update context profile details when settings page updates
  const updateUserProfileState = (profile) => {
    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        displayName: profile.displayName,
        username: profile.username,
        photoURL: profile.photoURL || ''
      };
    });
  };

  const value = {
    user,
    loading,
    needsOnboarding,
    isOfflineMode,
    signup,
    login,
    logout,
    resetPassword,
    loginWithGoogle,
    loginAsGuest,
    completeOnboarding,
    updateUserProfileState
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

