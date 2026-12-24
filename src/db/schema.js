/**
 * IndexedDB schema definition for local-first storage.
 * No cloud server required; all records remain on the user's device.
 */
export const DB_NAME = 'hi_field_manager_db';
export const DB_VERSION = 1;

export const STORES = {
  SETTINGS: 'settings',
  ACTIVITIES: 'activities',
  REMINDERS: 'reminders',
  CUSTOM_TYPES: 'custom_types'
};

export function applySchemaUpgrade(db, oldVersion) {
  if (oldVersion < 1) {
    // Key-value settings store (e.g. inspector profile, app preferences)
    if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
      db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
    }

    // Core fieldwork activities store (shared structure for modules 2-9)
    if (!db.objectStoreNames.contains(STORES.ACTIVITIES)) {
      const activities = db.createObjectStore(STORES.ACTIVITIES, {
        keyPath: 'id'
      });
      activities.createIndex('by_module', 'moduleId', { unique: false });
      activities.createIndex('by_status', 'status', { unique: false });
      activities.createIndex('by_due_date', 'dueDate', { unique: false });
      activities.createIndex('by_updated_at', 'updatedAt', { unique: false });
    }

    // Reminders store
    if (!db.objectStoreNames.contains(STORES.REMINDERS)) {
      const reminders = db.createObjectStore(STORES.REMINDERS, {
        keyPath: 'id'
      });
      reminders.createIndex('by_remind_at', 'remindAt', { unique: false });
      reminders.createIndex('by_module', 'moduleId', { unique: false });
      reminders.createIndex('by_status', 'status', { unique: false });
    }

    // User-defined custom activity types store (for Custom Activities module)
    if (!db.objectStoreNames.contains(STORES.CUSTOM_TYPES)) {
      const customTypes = db.createObjectStore(STORES.CUSTOM_TYPES, {
        keyPath: 'id'
      });
      customTypes.createIndex('by_name', 'name', { unique: false });
    }
  }
}
