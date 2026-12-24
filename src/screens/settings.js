import { APP_META } from '../config/modules.js';
import { icon } from '../components/icons.js';
import { formatBytes } from '../utils/dates.js';
import { escapeHtml } from '../utils/dom.js';

export function renderSettings(state, storageInfo) {
  const { profile, installPrompt, appInstalled, online } = state;

  const installSection = appInstalled
    ? `<span class="badge badge-green">${icon('check', 14)} Installed on Device</span>`
    : installPrompt
      ? `<button
          type="button"
          id="install-pwa-btn"
          class="btn btn-primary"
          data-action="install-pwa"
        >
          ${icon('smartphone', 18)}
          Install HI Field Manager
        </button>`
      : `<p style="font-size: var(--text-sm); color: var(--text-secondary);">
          On Android Chrome, open the menu (<strong>⋮</strong>) at the top-right and tap
          <strong>Install app</strong> or <strong>Add to Home screen</strong> once hosted over HTTPS.
        </p>`;

  const swStatus = typeof navigator !== 'undefined' && 'serviceWorker' in navigator
    ? 'Supported'
    : 'Not available';

  return `
    <div class="screen-container">
      <section class="module-hero">
        <div class="module-hero-top">
          <div class="module-hero-icon">${icon('settings', 26)}</div>
          <div>
            <div class="module-hero-kicker">Module 12 of 12</div>
            <h1 class="module-hero-title">Settings</h1>
          </div>
        </div>
        <p class="module-hero-desc">
          Save your personal Health Inspector details locally on this phone, check offline storage status, and manage backups.
        </p>
      </section>

      <section class="card" aria-labelledby="profile-settings-heading">
        <div class="card-header">
          <h2 id="profile-settings-heading" class="card-title">
            ${icon('dbc', 18)}
            Inspector Profile (Stored Locally)
          </h2>
        </div>
        <form id="inspector-profile-form" class="card-padded form-stack">
          <div class="field-group">
            <label class="field-label" for="input-inspector-name">Inspector Name</label>
            <input
              id="input-inspector-name"
              name="inspectorName"
              type="text"
              class="field-input"
              placeholder="e.g., S. Karthikeyan"
              value="${escapeHtml(profile.inspectorName)}"
              autocomplete="name"
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="input-designation">Designation</label>
            <input
              id="input-designation"
              name="designation"
              type="text"
              class="field-input"
              placeholder="Health Inspector"
              value="${escapeHtml(profile.designation || 'Health Inspector')}"
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="input-phc-block">PHC / Block</label>
            <input
              id="input-phc-block"
              name="phcOrBlock"
              type="text"
              class="field-input"
              placeholder="Enter your PHC or Block name"
              value="${escapeHtml(profile.phcOrBlock)}"
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="input-hsc-area">HSC / Field Area</label>
            <input
              id="input-hsc-area"
              name="hscOrArea"
              type="text"
              class="field-input"
              placeholder="Enter your HSC or assigned area"
              value="${escapeHtml(profile.hscOrArea)}"
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="input-district">District (Tamil Nadu)</label>
            <input
              id="input-district"
              name="district"
              type="text"
              class="field-input"
              placeholder="e.g., Madurai, Salem, Thanjavur"
              value="${escapeHtml(profile.district)}"
            />
            <span class="field-hint">Saved only inside IndexedDB on your phone. Nothing is uploaded anywhere.</span>
          </div>

          <button id="save-profile-btn" type="submit" class="btn btn-primary btn-block">
            ${icon('check', 18)}
            Save Profile Locally
          </button>
        </form>
      </section>

      <section class="card card-padded" style="display: flex; flex-direction: column; gap: 12px;">
        <h2 class="card-title">
          ${icon('smartphone', 18)}
          Android App Installation
        </h2>
        ${installSection}
      </section>

      <section class="card" aria-labelledby="storage-info-heading">
        <div class="card-header">
          <h2 id="storage-info-heading" class="card-title">
            ${icon('database', 18)}
            Storage & Offline Status
          </h2>
          <span class="badge ${online ? 'badge-green' : 'badge-amber'}">${online ? 'Online' : 'Offline'}</span>
        </div>
        <div class="data-list">
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">Storage Engine</div>
              <div class="data-row-sub">${escapeHtml(storageInfo?.engine || 'IndexedDB (Local)')}</div>
            </div>
            <span class="badge badge-blue">v${storageInfo?.schemaVersion ?? 1}</span>
          </div>
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">Database Name</div>
              <div class="data-row-sub">${escapeHtml(storageInfo?.dbName || 'hi_field_manager_db')}</div>
            </div>
          </div>
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">Estimated Space Used</div>
              <div class="data-row-sub">
                ${escapeHtml(formatBytes(storageInfo?.usageBytes))}
                ${storageInfo?.quotaBytes ? ` of ${escapeHtml(formatBytes(storageInfo.quotaBytes))}` : ''}
              </div>
            </div>
          </div>
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">Offline Service Worker</div>
              <div class="data-row-sub">${swStatus}</div>
            </div>
          </div>
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">App Version</div>
              <div class="data-row-sub">${escapeHtml(APP_META.version)} • ${escapeHtml(APP_META.stage)}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="card card-padded" style="display: flex; flex-direction: column; gap: 12px;">
        <h2 class="card-title">
          ${icon('shield', 18)}
          Local Data Management
        </h2>
        <p style="font-size: var(--text-sm); color: var(--text-secondary);">
          Keep a backup copy on your device before clearing storage or changing phones.
        </p>
        <div class="btn-row">
          <button
            type="button"
            id="settings-export-json-btn"
            class="btn btn-secondary"
            data-action="export-backup"
          >
            ${icon('download', 18)}
            Export Backup (JSON)
          </button>
          <button
            type="button"
            id="settings-clear-data-btn"
            class="btn btn-danger-outline"
            data-action="clear-local-data"
          >
            ${icon('trash', 18)}
            Clear Local Data
          </button>
        </div>
      </section>
    </div>
  `;
}
