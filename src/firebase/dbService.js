// DB Service: Transparently bridges Firebase Realtime Database and LocalStorage
import { db, isFirebaseAvailable } from './config';
import {
  ref,
  get,
  set,
  push,
  update,
  remove
} from 'firebase/database';
import {
  getTodayLocalDateString,
  getTodayLocalLog,
  addLocalActivity,
  deleteLocalActivity,
  getLocalHistory,
  initLocalLogForDate,
  getLocalActivities
} from '../utils/storage';

// Helper to check if we are using Firebase
const useFirebase = () => isFirebaseAvailable;

// Helper to get formatted local date
export const getTodayDateStr = () => getTodayLocalDateString();

/**
 * Gets or creates the daily budget log for today
 */
export const getOrCreateTodayLog = async (userId) => {
  if (!useFirebase() || !userId) {
    return getTodayLocalLog();
  }

  const todayStr = getTodayDateStr();
  const logRef = ref(db, `dailyLogs/${userId}/${todayStr}`);

  try {
    const logSnap = await get(logRef);

    if (logSnap.exists()) {
      return logSnap.val();
    } else {
      // Create new daily log
      const newLog = {
        date: todayStr,
        userId: userId,
        startingBudget: 1000,
        totalUsed: 0,
        remainingPoints: 1000,
        createdAt: new Date().toISOString()
      };
      await set(logRef, newLog);
      return newLog;
    }
  } catch (error) {
    console.error('Error in getOrCreateTodayLog:', error);
    return getTodayLocalLog(); // fallback on error
  }
};

/**
 * Fetch activities for a given date
 */
export const getActivitiesForDate = async (userId, dateStr) => {
  if (!useFirebase() || !userId) {
    const activities = getLocalActivities();
    return activities
      .filter((a) => a.date === dateStr)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  try {
    const activitiesRef = ref(db, `activities/${userId}`);
    const snapshot = await get(activitiesRef);
    const activities = [];

    if (snapshot.exists()) {
      const data = snapshot.val();
      Object.keys(data).forEach((id) => {
        activities.push({ id, ...data[id] });
      });
    }

    return activities
      .filter((a) => a.date === dateStr)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error('Error in getActivitiesForDate:', error);
    // fallback
    const activities = getLocalActivities();
    return activities.filter((a) => a.date === dateStr);
  }
};

/**
 * Add a new stress activity
 */
export const addActivity = async (userId, activityName, stressPoints) => {
  const points = Number(stressPoints);
  const todayStr = getTodayDateStr();

  if (!useFirebase() || !userId) {
    return addLocalActivity(activityName, points);
  }

  try {
    const logRef = ref(db, `dailyLogs/${userId}/${todayStr}`);
    const logSnap = await get(logRef);
    let currentLog;

    if (logSnap.exists()) {
      currentLog = logSnap.val();
    } else {
      currentLog = {
        date: todayStr,
        userId: userId,
        startingBudget: 1000,
        totalUsed: 0,
        remainingPoints: 1000,
        createdAt: new Date().toISOString()
      };
    }

    // Update log totals
    const newTotalUsed = currentLog.totalUsed + points;
    const newRemainingPoints = currentLog.startingBudget - newTotalUsed;

    const updatedLog = {
      ...currentLog,
      totalUsed: newTotalUsed,
      remainingPoints: newRemainingPoints
    };

    // Push new activity key
    const activityListRef = ref(db, `activities/${userId}`);
    const newActRef = push(activityListRef);
    const newActivityId = newActRef.key;

    const newActivity = {
      userId,
      date: todayStr,
      activityName,
      stressPoints: points,
      createdAt: new Date().toISOString()
    };

    // Atomic updates
    const updates = {};
    updates[`dailyLogs/${userId}/${todayStr}`] = updatedLog;
    updates[`activities/${userId}/${newActivityId}`] = newActivity;

    await update(ref(db), updates);

    return { activity: { id: newActivityId, ...newActivity }, log: updatedLog };
  } catch (error) {
    console.error('Failed to addActivity:', error);
    return addLocalActivity(activityName, points);
  }
};

/**
 * Delete a stress activity
 */
export const deleteActivity = async (userId, activityId, stressPoints, activityDate) => {
  const points = Number(stressPoints);

  if (!useFirebase() || !userId) {
    return deleteLocalActivity(activityId);
  }

  try {
    const logRef = ref(db, `dailyLogs/${userId}/${activityDate}`);
    const logSnap = await get(logRef);
    if (!logSnap.exists()) {
      throw new Error("Log does not exist for this activity's date");
    }

    const currentLog = logSnap.val();

    // Update log totals
    const newTotalUsed = Math.max(0, currentLog.totalUsed - points);
    const newRemainingPoints = currentLog.startingBudget - newTotalUsed;

    const updatedLog = {
      ...currentLog,
      totalUsed: newTotalUsed,
      remainingPoints: newRemainingPoints
    };

    // Atomic updates to delete activity and update daily total
    const updates = {};
    updates[`dailyLogs/${userId}/${activityDate}`] = updatedLog;
    updates[`activities/${userId}/${activityId}`] = null; // Setting to null deletes the child node in RTDB

    await update(ref(db), updates);

    return { deletedId: activityId, log: updatedLog };
  } catch (error) {
    console.error('Failed to deleteActivity:', error);
    return deleteLocalActivity(activityId);
  }
};

/**
 * Gets a user's entire history, combining logs and their respective activities
 */
export const getUserHistory = async (userId) => {
  if (!useFirebase() || !userId) {
    return getLocalHistory();
  }

  try {
    // 1. Fetch all daily logs
    const logsRef = ref(db, `dailyLogs/${userId}`);
    const logsSnap = await get(logsRef);
    const logs = [];

    if (logsSnap.exists()) {
      const logsData = logsSnap.val();
      Object.keys(logsData).forEach((dateKey) => {
        logs.push(logsData[dateKey]);
      });
    }

    // Sort by date desc
    logs.sort((a, b) => b.date.localeCompare(a.date));

    // 2. Fetch all activities
    const actsRef = ref(db, `activities/${userId}`);
    const actsSnap = await get(actsRef);
    const allActivities = [];

    if (actsSnap.exists()) {
      const actsData = actsSnap.val();
      Object.keys(actsData).forEach((actId) => {
        allActivities.push({ id: actId, ...actsData[actId] });
      });
    }

    // 3. Combine in memory
    const history = logs.map((log) => {
      const dayActivities = allActivities.filter((a) => a.date === log.date);
      return {
        ...log,
        activities: dayActivities
      };
    });

    return history;
  } catch (error) {
    console.error('Error in getUserHistory:', error);
    return getLocalHistory();
  }
};

/**
 * Fetches user profile from 'users' node
 */
export const getUserProfile = async (userId) => {
  if (!useFirebase() || !userId) {
    return {
      uid: userId || 'guest',
      displayName: localStorage.getItem('stress_budget_guest_display_name') || 'Akshat',
      username: localStorage.getItem('stress_budget_guest_username') || 'akshat',
      photoURL: localStorage.getItem('stress_budget_guest_photo_url') || '',
      email: 'akshat@stressbudget.com'
    };
  }

  try {
    const userRef = ref(db, `users/${userId}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return {
        photoURL: '', // default fallback
        ...data
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

/**
 * Saves user profile to 'users' and registers usernames indices
 */
export const saveUserProfile = async (userId, username, displayName, email, photoURL = '') => {
  const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
  const profile = {
    uid: userId,
    username: `@${cleanUsername}`,
    displayName: displayName.trim(),
    email: email,
    photoURL: photoURL,
    createdAt: new Date().toISOString()
  };

  if (!useFirebase() || !userId) {
    localStorage.setItem('stress_budget_guest_display_name', profile.displayName);
    localStorage.setItem('stress_budget_guest_username', profile.username);
    localStorage.setItem('stress_budget_guest_photo_url', profile.photoURL);
    return profile;
  }

  try {
    const updates = {};
    updates[`users/${userId}`] = profile;
    updates[`usernames/${cleanUsername}`] = userId;

    await update(ref(db), updates);
    return profile;
  } catch (error) {
    console.error('Error saving user profile:', error);
    throw error;
  }
};

/**
 * Check if a username is already taken by another user
 */
export const checkUsernameExists = async (username) => {
  const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
  
  if (!useFirebase()) {
    return false;
  }

  try {
    const usernameRef = ref(db, `usernames/${cleanUsername}`);
    const snapshot = await get(usernameRef);
    return snapshot.exists();
  } catch (error) {
    console.error('Error checking username:', error);
    return false;
  }
};
