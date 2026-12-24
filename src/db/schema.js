/**
 * IndexedDB schema definition for local-first storage.
 * v2 adds `register_entries` for the 7 daily Health Inspector registers.
 */
export const DB_NAME = 'hi_field_manager_db';
export const DB_VERSION = 2;

export const STORES = {
  SETTINGS: 'settings',
  ACTIVITIES: 'activities',
  REMINDERS: 'reminders',
  CUSTOM_TYPES: 'custom_types',
  REGISTER_ENTRIES: 'register_entries'
};

export function applySchemaUpgrade(db, oldVersion) {
  if (oldVersion < 1) {
    if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
      db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
    }

    if (!db.objectStoreNames.contains(STORES.ACTIVITIES)) {
      const activities = db.createObjectStore(STORES.ACTIVITIES, {
        keyPath: 'id'
      });
      activities.createIndex('by_module', 'moduleId', { unique: false });
      activities.createIndex('by_status', 'status', { unique: false });
      activities.createIndex('by_due_date', 'dueDate', { unique: false });
      activities.createIndex('by_updated_at', 'updatedAt', { unique: false });
    }

    if (!db.objectStoreNames.contains(STORES.REMINDERS)) {
      const reminders = db.createObjectStore(STORES.REMINDERS, {
        keyPath: 'id'
      });
      reminders.createIndex('by_remind_at', 'remindAt', { unique: false });
      reminders.createIndex('by_module', 'moduleId', { unique: false });
      reminders.createIndex('by_status', 'status', { unique: false });
    }

    if (!db.objectStoreNames.contains(STORES.CUSTOM_TYPES)) {
      const customTypes = db.createObjectStore(STORES.CUSTOM_TYPES, {
        keyPath: 'id'
      });
      customTypes.createIndex('by_name', 'name', { unique: false });
    }
  }

  if (oldVersion < 2) {
    if (!db.objectStoreNames.contains(STORES.REGISTER_ENTRIES)) {
      const entries = db.createObjectStore(STORES.REGISTER_ENTRIES, {
        keyPath: 'id'
      });
      entries.createIndex('by_register', 'registerId', { unique: false });
      entries.createIndex('by_entry_date', 'entryDate', { unique: false });
      entries.createIndex('by_updated_at', 'updatedAt', { unique: false });
    }
  }
}
