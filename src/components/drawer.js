import { APP_META, MENU_MODULES } from '../config/modules.js';
import { DAILY_REGISTERS } from '../config/registers.js';
import { icon } from './icons.js';
import { escapeHtml } from '../utils/dom.js';

function renderGroup(items, state) {
  return items
    .map((item) => {
      const isActive = state.currentPath === item.path;
      let countBadge = '';
      if (item.group === 'fieldwork') {
        const count = state.summary.moduleCounts?.[item.id] ?? 0;
        countBadge = `<span class="drawer-item-count tabular-nums">${count}</span>`;
      } else if (item.id === 'reminders') {
        const rCount = state.summary.upcomingReminders?.length ?? 0;
        countBadge = `<span class="drawer-item-count tabular-nums">${rCount}</span>`;
      }

      return `
        <button
          type="button"
          id="nav-item-${item.id}"
          class="drawer-item ${isActive ? 'is-active' : ''}"
          data-route="${item.path}"
          aria-current="${isActive ? 'page' : 'false'}"
        >
          <span class="drawer-item-icon">${icon(item.icon, 20)}</span>
          <span class="drawer-item-label">${escapeHtml(item.title)}</span>
          ${countBadge}
        </button>
      `;
    })
    .join('');
}

function renderRegisterLinks(state) {
  return DAILY_REGISTERS.map((reg) => {
    const isActive = state.currentPath === reg.path;
    const count = state.summary.registerCounts?.[reg.id] ?? 0;
    return `
      <button
        type="button"
        id="nav-reg-${reg.id}"
        class="drawer-item ${isActive ? 'is-active' : ''}"
        data-route="${reg.path}"
        aria-current="${isActive ? 'page' : 'false'}"
      >
        <span class="drawer-item-icon">${icon(reg.icon, 19)}</span>
        <span class="drawer-item-label">${escapeHtml(reg.title)}</span>
        <span class="drawer-item-count tabular-nums">${count}</span>
      </button>
    `;
  }).join('');
}

export function renderDrawer(state) {
  const mainItems = MENU_MODULES.filter((m) => m.group === 'main');
  const fieldworkItems = MENU_MODULES.filter((m) => m.group === 'fieldwork');
  const systemItems = MENU_MODULES.filter((m) => m.group === 'system');

  const profileName = state.profile.inspectorName || 'Health Inspector';
  const profileAreaParts = [state.profile.phcOrBlock, state.profile.district].filter(Boolean);
  const profileArea = profileAreaParts.length > 0
    ? profileAreaParts.join(', ')
    : 'Tamil Nadu • Local Profile Not Set';

  return `
    <div
      id="drawer-backdrop"
      class="drawer-backdrop ${state.drawerOpen ? 'is-open' : ''}"
      data-action="close-drawer"
      aria-hidden="${state.drawerOpen ? 'false' : 'true'}"
    ></div>
    <aside
      id="app-drawer"
      class="app-drawer ${state.drawerOpen ? 'is-open' : ''}"
      aria-label="Main navigation menu"
    >
      <div class="drawer-header">
        <div class="drawer-brand">
          <div class="drawer-logo">
            <img src="./icons/icon-192.png" alt="HI Field Manager emblem" />
          </div>
          <div class="drawer-brand-text">
            <div class="drawer-title">${escapeHtml(APP_META.name)}</div>
            <div class="drawer-subtitle">Tamil Nadu Fieldwork Monitor</div>
          </div>
        </div>
        <button
          id="drawer-close-btn"
          type="button"
          class="drawer-close-btn"
          aria-label="Close navigation menu"
          data-action="close-drawer"
        >
          ${icon('close', 22)}
        </button>
      </div>

      <div class="drawer-profile-strip">
        <div class="drawer-profile-name">${escapeHtml(profileName)}</div>
        <div class="drawer-profile-role">${escapeHtml(profileArea)}</div>
      </div>

      <nav class="drawer-nav">
        <div class="drawer-section-label">Overview</div>
        ${renderGroup(mainItems, state)}

        <div class="drawer-section-label">Daily Registers (7)</div>
        ${renderRegisterLinks(state)}

        <div class="drawer-section-label">Fieldwork Modules</div>
        ${renderGroup(fieldworkItems, state)}

        <div class="drawer-section-label">System</div>
        ${renderGroup(systemItems, state)}
      </nav>

      <div class="drawer-footer">
        <span>Local-First Storage</span>
        <span>v${escapeHtml(APP_META.version)}</span>
      </div>
    </aside>
  `;
}
