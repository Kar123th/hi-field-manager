import { DB_NAME, DB_VERSION, STORES, applySchemaUpgrade } from './schema.js';
import { FIELDWORK_MODULES } from '../config/modules.js';
import { DAILY_REGISTERS, getRegisterById } from '../config/registers.js';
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

function generateId(prefix = 'entry') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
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
  return requestToPromise(tx.objectStore(storeName).getAll());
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

export async function getAllRegisterEntries() {
  return getAllFromStore(STORES.REGISTER_ENTRIES);
}

export async function getRegisterEntries(registerId) {
  const db = await initDatabase();
  const tx = db.transaction(STORES.REGISTER_ENTRIES, 'readonly');
  const index = tx.objectStore(STORES.REGISTER_ENTRIES).index('by_register');
  const rows = await requestToPromise(index.getAll(registerId));
  return rows.sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || '') || (b.slNo || 0) - (a.slNo || 0));
}

export async function saveRegisterEntry(registerId, values, existingId = null) {
  const reg = getRegisterById(registerId);
  if (!reg) throw new Error('Unknown register type.');

  const db = await initDatabase();
  const existingRows = await getRegisterEntries(registerId);
  const now = new Date().toISOString();
  const entryDate = values[reg.dateField] || getLocalDateKey();

  let record;
  if (existingId) {
    const previous = existingRows.find((r) => r.id === existingId);
    record = {
      id: existingId,
      registerId,
      slNo: previous?.slNo ?? existingRows.length + 1,
      entryDate,
      values: { ...values },
      createdAt: previous?.createdAt || now,
      updatedAt: now
    };
  } else {
    const maxSl = existingRows.reduce((max, r) => Math.max(max, Number(r.slNo) || 0), 0);
    record = {
      id: generateId('reg'),
      registerId,
      slNo: maxSl + 1,
      entryDate,
      values: { ...values },
      createdAt: now,
      updatedAt: now
    };
  }

  const tx = db.transaction(STORES.REGISTER_ENTRIES, 'readwrite');
  tx.objectStore(STORES.REGISTER_ENTRIES).put(record);
  await txDone(tx);
  return record;
}

export async function deleteRegisterEntry(entryId) {
  const db = await initDatabase();
  const tx = db.transaction(STORES.REGISTER_ENTRIES, 'readwrite');
  tx.objectStore(STORES.REGISTER_ENTRIES).delete(entryId);
  await txDone(tx);
}

export async function getDashboardSummary() {
  const todayKey = getLocalDateKey();
  const [activities, reminders, registerEntries] = await Promise.all([
    getAllActivities(),
    getAllReminders(),
    getAllRegisterEntries()
  ]);

  let dueToday = 0;
  let completed = 0;
  let pending = 0;
  let overdue = 0;

  for (const item of activities) {
    const isCompleted = item.status === 'completed';
    const itemDueDate = item.dueDate ? item.dueDate.slice(0, 10) : '';
    if (isCompleted) completed += 1;
    else if (itemDueDate && itemDueDate < todayKey) overdue += 1;
    else pending += 1;
    if (itemDueDate === todayKey) dueToday += 1;
  }

  // Live counts per register (Total + Today)
  const registerCounts = {};
  const registerTodayCounts = {};
  for (const reg of DAILY_REGISTERS) {
    registerCounts[reg.id] = 0;
    registerTodayCounts[reg.id] = 0;
  }

  const moduleCounts = {};
  for (const mod of FIELDWORK_MODULES) {
    moduleCounts[mod.id] = 0;
  }
  for (const item of activities) {
    if (item.moduleId in moduleCounts) moduleCounts[item.moduleId] += 1;
  }

  for (const entry of registerEntries) {
    if (entry.registerId in registerCounts) {
      registerCounts[entry.registerId] += 1;
      if ((entry.entryDate || '').slice(0, 10) === todayKey) {
        registerTodayCounts[entry.registerId] += 1;
        dueToday += 1;
      }
      completed += 1;
    }
    const regConfig = getRegisterById(entry.registerId);
    if (regConfig?.linkedModuleId && regConfig.linkedModuleId in moduleCounts) {
      moduleCounts[regConfig.linkedModuleId] += 1;
    }
  }

  const upcomingReminders = reminders
    .filter((r) => r.status !== 'completed' && r.status !== 'dismissed')
    .sort((a, b) => (a.remindAt || '').localeCompare(b.remindAt || ''))
    .slice(0, 5);

  // Merge recent activities & recent register entries for honest Dashboard history
  const mappedRegisterHistory = registerEntries.map((entry) => {
    const reg = getRegisterById(entry.registerId);
    const primaryVal = reg ? entry.values?.[reg.primaryField] : '';
    return {
      id: entry.id,
      isRegister: true,
      registerId: entry.registerId,
      route: reg?.path || '/',
      title: primaryVal ? `${reg?.shortTitle || 'Register'}: ${primaryVal}` : (reg?.title || 'Register Entry'),
      subtitle: `${reg?.title || 'Daily Register'} • Sl #${entry.slNo}`,
      status: 'completed',
      updatedAt: entry.updatedAt || entry.createdAt
    };
  });

  const mappedActivityHistory = activities.map((item) => ({
    id: item.id,
    isRegister: false,
    moduleId: item.moduleId,
    title: item.title,
    status: item.status,
    updatedAt: item.updatedAt || item.createdAt
  }));

  const recentActivities = [...mappedRegisterHistory, ...mappedActivityHistory]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 6);

  return {
    todayKey,
    totalRecords: activities.length + registerEntries.length,
    totalRegisterEntries: registerEntries.length,
    totalReminders: reminders.length,
    dueToday,
    completed,
    pending,
    overdue,
    upcomingReminders,
    recentActivities,
    moduleCounts,
    registerCounts,
    registerTodayCounts
  };
}

export async function exportAllData() {
  const [settings, activities, reminders, customTypes, registerEntries] = await Promise.all([
    getAllFromStore(STORES.SETTINGS),
    getAllFromStore(STORES.ACTIVITIES),
    getAllFromStore(STORES.REMINDERS),
    getAllFromStore(STORES.CUSTOM_TYPES),
    getAllFromStore(STORES.REGISTER_ENTRIES)
  ]);

  return {
    app: 'HI Field Manager',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      settings,
      registerEntries,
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
      // Optional
    }
  }

  return info;
}
