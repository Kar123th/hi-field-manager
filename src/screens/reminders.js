import { icon } from '../components/icons.js';
import { formatShortDateTime } from '../utils/dates.js';
import { escapeHtml } from '../utils/dom.js';

function getNotificationStatus() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      supported: false,
      label: 'Not Supported',
      badge: 'badge-amber',
      note: 'This browser does not expose Web Notifications. Native Android reminders can be added later with Capacitor Local Notifications.'
    };
  }

  const perm = Notification.permission;
  if (perm === 'granted') {
    return {
      supported: true,
      permission: perm,
      label: 'Allowed',
      badge: 'badge-green',
      note: 'Browser notification permission is granted on this device.'
    };
  }
  if (perm === 'denied') {
    return {
      supported: true,
      permission: perm,
      label: 'Blocked',
      badge: 'badge-red',
      note: 'Notifications are currently blocked in browser site settings. You can allow them anytime in Chrome settings.'
    };
  }
  return {
    supported: true,
    permission: perm,
    label: 'Not Requested',
    badge: 'badge-blue',
    note: 'You can enable browser notification permission now so future field reminders can alert you.'
  };
}

export function renderReminders(state) {
  const { upcomingReminders } = state.summary;
  const notif = getNotificationStatus();

  const listHtml = upcomingReminders.length > 0
    ? `<div class="data-list">
        ${upcomingReminders.map((r) => `
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">${escapeHtml(r.title || 'Field Reminder')}</div>
              <div class="data-row-sub">${escapeHtml(formatShortDateTime(r.remindAt))}</div>
            </div>
            <span class="badge badge-blue">Scheduled</span>
          </div>
        `).join('')}
      </div>`
    : `<div class="empty-state">
        <div class="empty-state-icon">${icon('reminders', 22)}</div>
        <div class="empty-state-title">No reminders scheduled</div>
        <p class="empty-state-text">
          Reminder creation will be added in a later stage along with repeat alerts for chlorination, fogging rounds, and inspection follow-ups.
        </p>
      </div>`;

  return `
    <div class="screen-container">
      <section class="module-hero">
        <div class="module-hero-top">
          <div class="module-hero-icon">${icon('reminders', 26)}</div>
          <div>
            <div class="module-hero-kicker">Module 11 of 12</div>
            <h1 class="module-hero-title">Reminders</h1>
          </div>
        </div>
        <p class="module-hero-desc">
          View upcoming follow-up reminders stored locally on your device and check notification permission status.
        </p>
      </section>

      <section class="card" aria-labelledby="reminders-list-heading">
        <div class="card-header">
          <h2 id="reminders-list-heading" class="card-title">
            ${icon('reminders', 18)}
            Upcoming Reminders
          </h2>
          <span class="badge badge-blue tabular-nums">${upcomingReminders.length}</span>
        </div>
        ${listHtml}
      </section>

      <section class="card card-padded" style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
          <h2 class="card-title">
            ${icon('smartphone', 18)}
            Device Notification Permission
          </h2>
          <span class="badge ${notif.badge}">${notif.label}</span>
        </div>
        <p style="font-size: var(--text-sm); color: var(--text-secondary);">
          ${escapeHtml(notif.note)}
        </p>
        ${notif.supported && notif.permission === 'default'
          ? `<div class="btn-row">
              <button
                type="button"
                id="request-notif-btn"
                class="btn btn-primary"
                data-action="request-notifications"
              >
                ${icon('reminders', 18)}
                Allow Notifications
              </button>
            </div>`
          : ''}
      </section>

      <div class="info-banner">
        <span class="info-banner-icon">${icon('info', 20)}</span>
        <div>
          <strong>Capacitor Android note:</strong> When this app is packaged into an Android APK using Capacitor, exact offline alarms will use <code>@capacitor/local-notifications</code>.
        </div>
      </div>
    </div>
  `;
}
