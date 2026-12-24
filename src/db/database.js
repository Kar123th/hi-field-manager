import { DB_NAME, DB_VERSION, STORES, applySchemaUpgrade } from './schema.js';
import { FIELDWORK_MODULES } from '../config/modules.js';
import { getLocalDateKey } from '../utils/dates.js';

let dbInstance = null;

export const DEFAULT_PROFILE = {
  inspectorName: '',
  designation: 'Health Inspector',
  phcOrBlock: '',
  hscOrArea: '',
  district: ''
};

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function txDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export function isIndexedDBSupported() {
  return typeof indexedDB !== 'undefined';
}

export async function initDatabase() {
  if (!isIndexedDBSupported()) {
    throw new Error('IndexedDB is not supported in this browser.');
  }
  if (dbInstance) return dbInstance;

  dbInstance = await new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      applySchemaUpgrade(event.target.result, event.oldVersion);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  dbInstance.onversionchange = () => {
    dbInstance.close();
    dbInstance = null;
  };

  return dbInstance;
}

async function getAllFromStore(storeName) {
  const db = await initDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  return requestToPromise(store.getAll());
}

export async function getProfile() {
  try {
    const db = await initDatabase();
    const tx = db.transaction(STORES.SETTINGS, 'readonly');
    const record = await requestToPromise(tx.objectStore(STORES.SETTINGS).get('profile'));
    return record && record.value
      ? { ...DEFAULT_PROFILE, ...record.value }
      : { ...DEFAULT_PROFILE };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export async function saveProfile(profile) {
  const db = await initDatabase();
  const tx = db.transaction(STORES.SETTINGS, 'readwrite');
  const clean = {
    inspectorName: (profile.inspectorName || '').trim(),
    designation: (profile.designation || 'Health Inspector').trim(),
    phcOrBlock: (profile.phcOrBlock || '').trim(),
    hscOrArea: (profile.hscOrArea || '').trim(),
    district: (profile.district || '').trim()
  };
  tx.objectStore(STORES.SETTINGS).put({
    key: 'profile',
    value: clean,
    updatedAt: new Date().toISOString()
  });
  await txDone(tx);
  return clean;
}

export async function getAllActivities() {
  return getAllFromStore(STORES.ACTIVITIES);
}

export async function getAllReminders() {
  return getAllFromStore(STORES.REMINDERS);
}

export async function getDashboardSummary() {
  const todayKey = getLocalDateKey();
  const [activities, reminders] = await Promise.all([
    getAllActivities(),
    getAllReminders()
  ]);

  let dueToday = 0;
  let completed = 0;
  let pending = 0;
  let overdue = 0;

  for (const item of activities) {
    const isCompleted = item.status === 'completed';
    const itemDueDate = item.dueDate ? item.dueDate.slice(0, 10) : '';

    if (isCompleted) {
      completed += 1;
    } else if (itemDueDate && itemDueDate < todayKey) {
      overdue += 1;
    } else {
      pending += 1;
    }

    if (itemDueDate === todayKey) {
      dueToday += 1;
    }
  }

  const upcomingReminders = reminders
    .filter((r) => r.status !== 'completed' && r.status !== 'dismissed')
    .sort((a, b) => (a.remindAt || '').localeCompare(b.remindAt || ''))
    .slice(0, 5);

  const recentActivities = [...activities]
    .sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''))
    .slice(0, 6);

  const moduleCounts = {};
  for (const mod of FIELDWORK_MODULES) {
    moduleCounts[mod.id] = 0;
  }
  for (const item of activities) {
    if (item.moduleId in moduleCounts) {
      moduleCounts[item.moduleId] += 1;
    }
  }

  return {
    todayKey,
    totalRecords: activities.length,
    totalReminders: reminders.length,
    dueToday,
    completed,
    pending,
    overdue,
    upcomingReminders,
    recentActivities,
    moduleCounts
  };
}

export async function exportAllData() {
  const [settings, activities, reminders, customTypes] = await Promise.all([
    getAllFromStore(STORES.SETTINGS),
    getAllFromStore(STORES.ACTIVITIES),
    getAllFromStore(STORES.REMINDERS),
    getAllFromStore(STORES.CUSTOM_TYPES)
  ]);

  return {
    app: 'HI Field Manager',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      settings,
      activities,
      reminders,
      customTypes
    }
  };
}

export async function clearAllData() {
  const db = await initDatabase();
  const storeNames = Object.values(STORES);
  const tx = db.transaction(storeNames, 'readwrite');
  for (const name of storeNames) {
    tx.objectStore(name).clear();
  }
  await txDone(tx);
}

export async function getStorageInfo() {
  const info = {
    engine: isIndexedDBSupported() ? 'IndexedDB (Local)' : 'Unavailable',
    dbName: DB_NAME,
    schemaVersion: DB_VERSION,
    usageBytes: null,
    quotaBytes: null
  };

  if (navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      info.usageBytes = typeof estimate.usage === 'number' ? estimate.usage : null;
      info.quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : null;
    } catch {
      // Estimate API optional
    }
  }

  return info;
}
