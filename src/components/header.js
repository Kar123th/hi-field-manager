import { APP_META } from '../config/modules.js';
import { resolveRoute } from '../router/router.js';
import { icon } from './icons.js';
import { escapeHtml } from '../utils/dom.js';

export function renderHeader(state) {
  const resolved = resolveRoute(state.currentPath);
  const statusLabel = state.online ? 'Online' : 'Offline';
  const statusClass = state.online ? '' : 'is-offline';

  return `
    <header class="app-header">
      <div class="header-left">
        <button
          id="menu-toggle-btn"
          type="button"
          class="header-icon-btn menu-toggle-btn"
          aria-label="Open main menu"
          aria-expanded="${state.drawerOpen ? 'true' : 'false'}"
          aria-controls="app-drawer"
          data-action="toggle-drawer"
        >
          ${icon('menu', 24)}
        </button>
        <div class="header-titles">
          <span class="header-app-name">${escapeHtml(APP_META.name)}</span>
          <span class="header-screen-title">${escapeHtml(resolved.target.title)}</span>
        </div>
      </div>
      <div class="header-right">
        <span
          class="status-pill ${statusClass}"
          title="${state.online ? 'Connected. Data is still stored locally first.' : 'Working offline from local device storage.'}"
        >
          <span class="status-dot" aria-hidden="true"></span>
          ${statusLabel}
        </span>
      </div>
    </header>
  `;
}
