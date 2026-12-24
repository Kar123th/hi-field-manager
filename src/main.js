import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';

import { computeDengueIndices, getRegisterById } from './config/registers.js';
import {
  clearAllData,
  DEFAULT_PROFILE,
  deleteRegisterEntry,
  exportAllData,
  getDashboardSummary,
  getProfile,
  getRegisterEntries,
  getStorageInfo,
  initDatabase,
  saveProfile,
  saveRegisterEntry
} from './db/database.js';
import { getState, setState, subscribe } from './state/store.js';
import { navigate, resolveRoute, startRouter } from './router/router.js';
import { renderHeader } from './components/header.js';
import { renderDrawer } from './components/drawer.js';
import { renderBottomNav } from './components/bottomNav.js';
import { ensureToastContainer, showToast } from './components/toast.js';
import { renderDashboard } from './screens/dashboard.js';
import { renderModuleOverview } from './screens/moduleOverview.js';
import { renderRegisterScreen } from './screens/registerScreen.js';
import { renderReports } from './screens/reports.js';
import { renderReminders } from './screens/reminders.js';
import { renderSettings } from './screens/settings.js';
import { downloadJsonFile, downloadRegisterCsv } from './utils/dom.js';
import { getLocalDateKey } from './utils/dates.js';

const appRoot = document.getElementById('app');
let cachedStorageInfo = null;

// UI state for active daily register view
const registerUi = {
  registerId: null,
  entries: [],
  formOpen: false,
  editingEntry: null,
  draftValues: null,
  expandedEntryId: null,
  dateFilter: 'all',
  searchQuery: ''
};

async function loadEntriesForActiveRegister(path) {
  const resolved = resolveRoute(path);
  if (resolved.type !== 'register') {
    registerUi.registerId = null;
    registerUi.formOpen = false;
    registerUi.editingEntry = null;
    registerUi.draftValues = null;
    registerUi.expandedEntryId = null;
    return;
  }

  const nextId = resolved.target.id;
  if (registerUi.registerId !== nextId) {
    registerUi.registerId = nextId;
    registerUi.formOpen = false;
    registerUi.editingEntry = null;
    registerUi.draftValues = null;
    registerUi.expandedEntryId = null;
    registerUi.dateFilter = 'all';
    registerUi.searchQuery = '';
  }

  try {
    registerUi.entries = await getRegisterEntries(nextId);
  } catch {
    registerUi.entries = [];
  }
}

function renderActiveScreen(state) {
  const resolved = resolveRoute(state.currentPath);
  document.title = `${resolved.target.title} — HI Field Manager`;

  if (resolved.type === 'register') {
    return renderRegisterScreen(resolved.target, state, registerUi);
  }

  const mod = resolved.target;
  if (mod.id === 'dashboard') return renderDashboard(state);
  if (mod.id === 'reports') return renderReports(state);
  if (mod.id === 'reminders') return renderReminders(state);
  if (mod.id === 'settings') return renderSettings(state, cachedStorageInfo);
  return renderModuleOverview(mod, state);
}

function renderApp(state) {
  const activeSearch = document.activeElement?.id === 'register-search-input';
  const searchCursor = activeSearch ? document.activeElement.selectionStart : null;

  appRoot.innerHTML = `
    <div class="app-shell">
      ${renderDrawer(state)}
      ${renderHeader(state)}
      <main id="main-content" class="app-main" tabindex="-1">
        ${renderActiveScreen(state)}
      </main>
      ${renderBottomNav(state)}
    </div>
  `;

  if (activeSearch) {
    const input = document.getElementById('register-search-input');
    if (input) {
      input.focus();
      if (searchCursor !== null) {
        input.setSelectionRange(searchCursor, searchCursor);
      }
    }
  }
}

async function refreshDataFromDB() {
  try {
    const [profile, summary, storageInfo] = await Promise.all([
      getProfile(),
      getDashboardSummary(),
      getStorageInfo()
    ]);
    cachedStorageInfo = storageInfo;
    await loadEntriesForActiveRegister(getState().currentPath);
    setState({ dbReady: true, dbError: null, profile, summary });
  } catch (err) {
    setState({
      dbReady: false,
      dbError: err?.message || 'Unable to access IndexedDB storage on this browser.'
    });
  }
}

function updateLiveDengueIndices(form) {
  if (!form || form.dataset.registerId !== 'dengue-register') return;
  const values = {
    housesSearched: form.elements.housesSearched?.value || '',
    housePositive: form.elements.housePositive?.value || '',
    containersChecked: form.elements.containersChecked?.value || '',
    containerPositive: form.elements.containerPositive?.value || ''
  };
  const indices = computeDengueIndices(values);
  for (const [key, val] of Object.entries(indices)) {
    const displayEl = form.querySelector(`[data-computed-key="${key}"]`);
    if (displayEl) displayEl.textContent = val || '—';
    const hiddenEl = form.elements[key];
    if (hiddenEl) hiddenEl.value = val;
  }
}

async function handleExportBackup() {
  try {
    const payload = await exportAllData();
    const filename = `hi-field-manager-backup-${getLocalDateKey()}.json`;
    downloadJsonFile(payload, filename);
    showToast(`Backup downloaded: ${filename}`);
  } catch (err) {
    showToast(`Export failed: ${err?.message || 'Storage error'}`);
  }
}

async function handleExportRegisterCsv(registerId) {
  const reg = getRegisterById(registerId);
  if (!reg) return;
  try {
    const rows = await getRegisterEntries(registerId);
    const filename = `${reg.csvFilename}-${getLocalDateKey()}.csv`;
    downloadRegisterCsv(reg, rows, filename);
    showToast(`CSV exported (${rows.length} entries): ${filename}`);
  } catch (err) {
    showToast(`CSV export failed: ${err?.message || 'Storage error'}`);
  }
}

async function handleClearLocalData() {
  const confirmed = window.confirm(
    'Clear all locally saved data (profile, all 7 register entries, activities, and reminders) on this device? This cannot be undone.'
  );
  if (!confirmed) return;

  try {
    await clearAllData();
    registerUi.entries = [];
    registerUi.editingEntry = null;
    registerUi.formOpen = false;
    cachedStorageInfo = await getStorageInfo();
    setState({
      profile: { ...DEFAULT_PROFILE },
      summary: await getDashboardSummary()
    });
    showToast('Local device data cleared.');
  } catch (err) {
    showToast(`Could not clear data: ${err?.message || 'Storage error'}`);
  }
}

async function handleInstallPwa() {
  const { installPrompt } = getState();
  if (!installPrompt) return;
  installPrompt.prompt();
  const choice = await installPrompt.userChoice;
  if (choice.outcome === 'accepted') {
    setState({ installPrompt: null, appInstalled: true });
    showToast('HI Field Manager installed.');
  } else {
    setState({ installPrompt: null });
  }
}

async function handleRequestNotifications() {
  if (!('Notification' in window)) return;
  try {
    const result = await Notification.requestPermission();
    showToast(`Notification permission: ${result}`);
    renderApp(getState());
  } catch {
    showToast('Unable to request notification permission.');
  }
}

function attachGlobalEvents() {
  appRoot.addEventListener('click', async (event) => {
    // Chip selection inside daily register forms
    const chipBtn = event.target.closest('.choice-chip');
    if (chipBtn) {
      const key = chipBtn.getAttribute('data-chip-key');
      const val = chipBtn.getAttribute('data-chip-value');
      const group = chipBtn.closest('[data-chip-group]');
      const form = chipBtn.closest('form');
      if (group && form && key) {
        for (const sibling of group.querySelectorAll('.choice-chip')) {
          sibling.classList.remove('is-selected');
          sibling.setAttribute('aria-pressed', 'false');
        }
        chipBtn.classList.add('is-selected');
        chipBtn.setAttribute('aria-pressed', 'true');
        const hiddenInput = form.elements[key];
        if (hiddenInput) hiddenInput.value = val;
      }
      return;
    }

    const routeBtn = event.target.closest('[data-route]');
    if (routeBtn) {
      const target = routeBtn.getAttribute('data-route');
      navigate(target);
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'toggle-drawer') {
      setState({ drawerOpen: !getState().drawerOpen });
    } else if (action === 'close-drawer') {
      setState({ drawerOpen: false });
    } else if (action === 'export-backup') {
      handleExportBackup();
    } else if (action === 'export-register-csv') {
      handleExportRegisterCsv(actionEl.getAttribute('data-register-id'));
    } else if (action === 'clear-local-data') {
      handleClearLocalData();
    } else if (action === 'install-pwa') {
      handleInstallPwa();
    } else if (action === 'request-notifications') {
      handleRequestNotifications();
    } else if (action === 'open-register-form') {
      registerUi.editingEntry = null;
      registerUi.draftValues = null;
      registerUi.formOpen = true;
      renderApp(getState());
      const formEl = document.getElementById('daily-register-form');
      if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'close-register-form') {
      registerUi.formOpen = false;
      registerUi.editingEntry = null;
      registerUi.draftValues = null;
      renderApp(getState());
    } else if (action === 'toggle-entry-details') {
      const id = actionEl.getAttribute('data-entry-id');
      registerUi.expandedEntryId = registerUi.expandedEntryId === id ? null : id;
      renderApp(getState());
    } else if (action === 'edit-register-entry') {
      const id = actionEl.getAttribute('data-entry-id');
      const target = registerUi.entries.find((e) => e.id === id);
      if (target) {
        registerUi.editingEntry = target;
        registerUi.formOpen = true;
        renderApp(getState());
        const formEl = document.getElementById('daily-register-form');
        if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (action === 'delete-register-entry') {
      const id = actionEl.getAttribute('data-entry-id');
      const target = registerUi.entries.find((e) => e.id === id);
      if (!target) return;
      if (!window.confirm(`Delete entry Sl #${target.slNo}? This cannot be undone.`)) return;
      try {
        await deleteRegisterEntry(id);
        await refreshDataFromDB();
        showToast(`Deleted entry Sl #${target.slNo}.`);
      } catch (err) {
        showToast(`Delete failed: ${err?.message || 'Storage error'}`);
      }
    } else if (action === 'set-register-filter') {
      registerUi.dateFilter = actionEl.getAttribute('data-filter') || 'all';
      renderApp(getState());
    }
  });

  // Live Dengue indices calculation & register search
  appRoot.addEventListener('input', (event) => {
    if (event.target.id === 'register-search-input') {
      registerUi.searchQuery = event.target.value;
      renderApp(getState());
      return;
    }

    if (event.target.dataset.calcGroup === 'indices') {
      const form = event.target.closest('form');
      updateLiveDengueIndices(form);
    }
  });

  // Form submit handlers
  appRoot.addEventListener('submit', async (event) => {
    if (event.target.id === 'inspector-profile-form') {
      event.preventDefault();
      const formData = new FormData(event.target);
      const nextProfile = {
        inspectorName: String(formData.get('inspectorName') || ''),
        designation: String(formData.get('designation') || 'Health Inspector'),
        phcOrBlock: String(formData.get('phcOrBlock') || ''),
        hscOrArea: String(formData.get('hscOrArea') || ''),
        district: String(formData.get('district') || '')
      };
      try {
        const saved = await saveProfile(nextProfile);
        cachedStorageInfo = await getStorageInfo();
        setState({ profile: saved });
        showToast('Inspector profile saved locally.');
      } catch (err) {
        showToast(`Save failed: ${err?.message || 'Storage error'}`);
      }
      return;
    }

    if (event.target.id === 'daily-register-form') {
      event.preventDefault();
      const form = event.target;
      const registerId = form.dataset.registerId;
      const reg = getRegisterById(registerId);
      if (!reg) return;

      // Validate required hidden chip inputs explicitly (HTML5 ignores hidden inputs)
      for (const field of reg.fields) {
        if (field.required && field.type === 'chips') {
          const val = String(form.elements[field.key]?.value || '').trim();
          if (!val) {
            showToast(`Please select "${field.label}".`);
            return;
          }
        }
      }

      const values = {};
      for (const field of reg.fields) {
        values[field.key] = String(form.elements[field.key]?.value ?? '').trim();
      }
      if (reg.autoIndices) {
        Object.assign(values, computeDengueIndices(values));
      }

      try {
        const editingId = registerUi.editingEntry?.id || null;
        const saved = await saveRegisterEntry(registerId, values, editingId);
        registerUi.formOpen = false;
        registerUi.editingEntry = null;
        registerUi.draftValues = null;
        registerUi.expandedEntryId = saved.id;
        await refreshDataFromDB();
        showToast(editingId ? `Updated ${reg.shortTitle} Sl #${saved.slNo}.` : `Saved ${reg.shortTitle} Sl #${saved.slNo} offline.`);
      } catch (err) {
        showToast(`Save failed: ${err?.message || 'Storage error'}`);
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && getState().drawerOpen) {
      setState({ drawerOpen: false });
    }
  });

  window.addEventListener('online', () => {
    setState({ online: true });
    showToast('Back online.');
  });
  window.addEventListener('offline', () => {
    setState({ online: false });
    showToast('Offline mode active. Local storage continues to work.');
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    setState({ installPrompt: event });
  });

  window.addEventListener('appinstalled', () => {
    setState({ installPrompt: null, appInstalled: true });
  });
}

function registerServiceWorker() {
  const isSecureContext =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if ('serviceWorker' in navigator && import.meta.env.PROD && isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

async function bootstrap() {
  ensureToastContainer();
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  if (isStandalone) {
    setState({ appInstalled: true });
  }

  subscribe((nextState) => renderApp(nextState));
  attachGlobalEvents();
  startRouter(async (path) => {
    if (getState().dbReady) {
      await loadEntriesForActiveRegister(path);
      renderApp(getState());
    }
  });

  try {
    await initDatabase();
    await refreshDataFromDB();
  } catch (err) {
    setState({
      dbReady: false,
      dbError: err?.message || 'IndexedDB unavailable in this browser.'
    });
  }

  registerServiceWorker();
}

bootstrap();
