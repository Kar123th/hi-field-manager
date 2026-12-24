import { icon } from './icons.js';

const PRIMARY_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/' },
  { id: 'reports', label: 'Reports', icon: 'reports', path: '/reports' },
  { id: 'reminders', label: 'Reminders', icon: 'reminders', path: '/reminders' },
  { id: 'menu', label: 'Menu', icon: 'menu', action: 'toggle-drawer' }
];

export function renderBottomNav(state) {
  return `
    <nav class="bottom-nav" aria-label="Quick navigation">
      ${PRIMARY_TABS.map((tab) => {
        const isActive = tab.path ? state.currentPath === tab.path : state.drawerOpen;
        const attrs = tab.path
          ? `data-route="${tab.path}" aria-current="${isActive ? 'page' : 'false'}"`
          : `data-action="${tab.action}" aria-expanded="${state.drawerOpen ? 'true' : 'false'}"`;
        return `
          <button
            type="button"
            id="bottom-nav-${tab.id}"
            class="bottom-nav-btn ${isActive ? 'is-active' : ''}"
            ${attrs}
          >
            ${icon(tab.icon, 22)}
            <span>${tab.label}</span>
          </button>
        `;
      }).join('')}
    </nav>
  `;
}
