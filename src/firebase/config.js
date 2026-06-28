// Firebase configuration and initialization
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCEF1gnJYJ1tFVIUosEKn2efq0B2hVF4VQ",
  authDomain: "neuromatrix-90589.firebaseapp.com",
  databaseURL: "https://neuromatrix-90589-default-rtdb.firebaseio.com",
  projectId: "neuromatrix-90589",
  storageBucket: "neuromatrix-90589.firebasestorage.app",
  messagingSenderId: "476165220321",
  appId: "1:476165220321:web:7312c43dc8e532754cd4a0",
  measurementId: "G-MF3XSLM2PZ"
};

// Check if basic config parameters exist
const isConfigValid = true;

let app = null;
let auth = null;
let db = null; // We keep the variable name 'db' but point it to RTDB to minimize changes elsewhere
let isFirebaseAvailable = false;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getDatabase(app);
  isFirebaseAvailable = true;
  console.log('Firebase connected to Neuro Matrix Realtime Database.');
} catch (error) {
  console.error('Firebase initialization failed. Falling back to Offline Mode.', error);
}

export { app, auth, db, isFirebaseAvailable };

