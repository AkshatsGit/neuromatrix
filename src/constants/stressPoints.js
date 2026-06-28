// Stress Budget default configuration constants
export const INITIAL_DAILY_BUDGET = 1000;

export const DEFAULT_STRESS_ACTIVITIES = [
  {
    id: 'lecture',
    name: 'Attending a Lecture',
    points: 100, // stored as positive, subtracted from budget in calculation
    icon: 'FaBookOpen',
    category: 'Academic'
  },
  {
    id: 'deadline',
    name: 'Assignment Deadline',
    points: 200,
    icon: 'FaHourglassHalf',
    category: 'Academic'
  },
  {
    id: 'presentation',
    name: 'Presentation',
    points: 250,
    icon: 'FaChalkboardTeacher',
    category: 'Academic'
  },
  {
    id: 'internship',
    name: 'Internship Work',
    points: 300,
    icon: 'FaBriefcase',
    category: 'Work'
  },
  {
    id: 'exam',
    name: 'Exam Tomorrow',
    points: 400,
    icon: 'FaFileAlt',
    category: 'Academic'
  },
  {
    id: 'conflict',
    name: 'Family Conflict',
    points: 350,
    icon: 'FaUserFriends',
    category: 'Personal'
  },
  {
    id: 'sleep',
    name: 'Poor Sleep',
    points: 200,
    icon: 'FaBed',
    category: 'Health'
  }
];

export const WARNING_LEVELS = {
  STABLE: {
    min: 600,
    max: Infinity,
    color: 'green',
    statusText: 'Stable',
    message: "You're managing your mental energy well today."
  },
  DECREASING: {
    min: 300,
    max: 600,
    color: 'yellow',
    statusText: 'Warning',
    message: 'Your mental energy is reducing. Plan the rest of your day wisely.'
  },
  LOW: {
    min: 100,
    max: 300,
    color: 'orange',
    statusText: 'Low',
    message: 'Your stress budget is getting low.'
  },
  CRITICAL: {
    min: 0,
    max: 100,
    color: 'red',
    statusText: 'Critical',
    message: '⚠ Stress Budget Critical: You have very little mental energy remaining today.'
  },
  BURNOUT: {
    min: -Infinity,
    max: 0,
    color: 'darkRed',
    statusText: 'Burnout Zone',
    message: "You've exceeded today's mental energy budget. Consider taking a break and reducing your workload."
  }
};
