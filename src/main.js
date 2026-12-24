import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';

import { getModuleByPath } from './config/modules.js';
import {
  clearAllData,
  DEFAULT_PROFILE,
  exportAllData,
  getDashboardSummary,
  getProfile,
  getStorageInfo,
  initDatabase,
  saveProfile
} from './db/database.js';
import { getState, setState, subscribe } from './state/store.js';
import { navigate, startRouter } from './router/router.js';
import { renderHeader } from './components/header.js';
import { renderDrawer } from './components/drawer.js';
import { renderBottomNav } from './components/bottomNav.js';
import { ensureToastContainer, showToast } from './components/toast.js';
import { renderDashboard } from './screens/dashboard.js';
import { renderModuleOverview } from './screens/moduleOverview.js';
import { renderReports } from './screens/reports.js';
import { renderReminders } from './screens/reminders.js';
import { renderSettings } from './screens/settings.js';
import { downloadJsonFile } from './utils/dom.js';
import { getLocalDateKey } from './utils/dates.js';

const appRoot = document.getElementById('app');
let cachedStorageInfo = null;

function renderActiveScreen(state) {
  const mod = getModuleByPath(state.currentPath);
  document.title = `${mod.title} — HI Field Manager`;

  if (mod.id === 'dashboard') return renderDashboard(state);
  if (mod.id === 'reports') return renderReports(state);
  if (mod.id === 'reminders') return renderReminders(state);
  if (mod.id === 'settings') return renderSettings(state, cachedStorageInfo);
  return renderModuleOverview(mod, state);
}

function renderApp(state) {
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
}

async function refreshDataFromDB() {
  try {
    const [profile, summary, storageInfo] = await Promise.all([
      getProfile(),
      getDashboardSummary(),
      getStorageInfo()
    ]);
    cachedStorageInfo = storageInfo;
    setState({ dbReady: true, dbError: null, profile, summary });
  } catch (err) {
    setState({
      dbReady: false,
      dbError: err?.message || 'Unable to access IndexedDB storage on this browser.'
    });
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

async function handleClearLocalData() {
  const confirmed = window.confirm(
    'Clear all locally saved data (profile, records, and reminders) on this device? This cannot be undone.'
  );
  if (!confirmed) return;

  try {
    await clearAllData();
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
  // Delegated click handler for navigation & real actions
  appRoot.addEventListener('click', (event) => {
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
    } else if (action === 'clear-local-data') {
      handleClearLocalData();
    } else if (action === 'install-pwa') {
      handleInstallPwa();
    } else if (action === 'request-notifications') {
      handleRequestNotifications();
    }
  });

  // Delegated form submit handler (Settings inspector profile)
  appRoot.addEventListener('submit', async (event) => {
    if (event.target.id !== 'inspector-profile-form') return;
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
  });

  // Close drawer with Escape key
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && getState().drawerOpen) {
      setState({ drawerOpen: false });
    }
  });

  // Connectivity tracking (app works fully offline regardless)
  window.addEventListener('online', () => {
    setState({ online: true });
    showToast('Back online.');
  });
  window.addEventListener('offline', () => {
    setState({ online: false });
    showToast('Offline mode active. Local storage continues to work.');
  });

  // PWA installability detection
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
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fail if environment restricts service worker scope
      });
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
  startRouter();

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
