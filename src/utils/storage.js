// LocalStorage helper utilities for Stress Budget Offline Mode

export const getTodayLocalDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Retrieve all daily logs
export const getLocalLogs = () => {
  try {
    const logs = localStorage.getItem('stress_budget_logs');
    return logs ? JSON.parse(logs) : {};
  } catch (error) {
    console.error('Error reading local logs', error);
    return {};
  }
};

// Save all daily logs
export const saveLocalLogs = (logs) => {
  try {
    localStorage.setItem('stress_budget_logs', JSON.stringify(logs));
  } catch (error) {
    console.error('Error saving local logs', error);
  }
};

// Retrieve all activities
export const getLocalActivities = () => {
  try {
    const acts = localStorage.getItem('stress_budget_activities');
    return acts ? JSON.parse(acts) : [];
  } catch (error) {
    console.error('Error reading local activities', error);
    return [];
  }
};

// Save all activities
export const saveLocalActivities = (activities) => {
  try {
    localStorage.setItem('stress_budget_activities', JSON.stringify(activities));
  } catch (error) {
    console.error('Error saving local activities', error);
  }
};

// Initialize daily log for a specific date if it doesn't exist
export const initLocalLogForDate = (dateStr) => {
  const logs = getLocalLogs();
  if (!logs[dateStr]) {
    logs[dateStr] = {
      date: dateStr,
      startingBudget: 1000,
      totalUsed: 0,
      remainingPoints: 1000,
      createdAt: new Date().toISOString()
    };
    saveLocalLogs(logs);
  }
  return logs[dateStr];
};

// Get today's log and check for daily reset
export const getTodayLocalLog = () => {
  const todayStr = getTodayLocalDateString();
  return initLocalLogForDate(todayStr);
};

// Add custom or default activity locally
export const addLocalActivity = (activityName, stressPoints) => {
  const todayStr = getTodayLocalDateString();
  
  // Make sure today's log is initialized
  const logs = getLocalLogs();
  if (!logs[todayStr]) {
    initLocalLogForDate(todayStr);
  }

  const activities = getLocalActivities();
  const newActivity = {
    id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: 'guest',
    date: todayStr,
    activityName,
    stressPoints: Number(stressPoints),
    createdAt: new Date().toISOString()
  };

  // Add to activities
  activities.push(newActivity);
  saveLocalActivities(activities);

  // Update today's log
  const updatedLogs = getLocalLogs();
  const log = updatedLogs[todayStr];
  log.totalUsed += Number(stressPoints);
  log.remainingPoints = log.startingBudget - log.totalUsed;
  saveLocalLogs(updatedLogs);

  return { activity: newActivity, log };
};

// Delete activity locally
export const deleteLocalActivity = (activityId) => {
  const activities = getLocalActivities();
  const activityToDelete = activities.find(a => a.id === activityId);
  
  if (!activityToDelete) return null;

  const targetDateStr = activityToDelete.date;
  const stressPoints = activityToDelete.stressPoints;

  // Filter out activity
  const updatedActivities = activities.filter(a => a.id !== activityId);
  saveLocalActivities(updatedActivities);

  // Update that day's log
  const logs = getLocalLogs();
  if (logs[targetDateStr]) {
    logs[targetDateStr].totalUsed = Math.max(0, logs[targetDateStr].totalUsed - stressPoints);
    logs[targetDateStr].remainingPoints = logs[targetDateStr].startingBudget - logs[targetDateStr].totalUsed;
    saveLocalLogs(logs);
  }

  return { deletedId: activityId, log: logs[targetDateStr] };
};

// Get history items (aggregated logs and their activities)
export const getLocalHistory = () => {
  const logs = getLocalLogs();
  const activities = getLocalActivities();

  // Convert logs object to sorted array of days
  return Object.values(logs).map(log => {
    const dayActivities = activities
      .filter(a => a.date === log.date)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return {
      ...log,
      activities: dayActivities
    };
  }).sort((a, b) => b.date.localeCompare(a.date)); // Sort latest date first
};
