import { DEFAULT_PROFILE } from '../db/database.js';

const listeners = new Set();

const state = {
  currentPath: '/',
  drawerOpen: false,
  online: typeof navigator !== 'undefined' ? navigator.onLine : true,
  dbReady: false,
  dbError: null,
  profile: { ...DEFAULT_PROFILE },
  summary: {
    todayKey: '',
    totalRecords: 0,
    totalRegisterEntries: 0,
    totalReminders: 0,
    dueToday: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    upcomingReminders: [],
    recentActivities: [],
    moduleCounts: {},
    registerCounts: {},
    registerTodayCounts: {}
  },
  installPrompt: null,
  appInstalled: false
};

export function getState() {
  return state;
}

export function setState(patch) {
  Object.assign(state, patch);
  for (const listener of listeners) {
    listener(state);
  }
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
