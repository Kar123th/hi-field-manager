import { APP_META, FIELDWORK_MODULES, getModuleById } from '../config/modules.js';
import { icon } from '../components/icons.js';
import { formatFullDate, formatShortDateTime } from '../utils/dates.js';
import { escapeHtml } from '../utils/dom.js';

export function renderDashboard(state) {
  const { summary, profile, dbReady, dbError } = state;
  const todayText = formatFullDate(new Date());
  const greetingName = profile.inspectorName ? profile.inspectorName : 'Health Inspector';
  const locationParts = [profile.hscOrArea, profile.phcOrBlock, profile.district].filter(Boolean);
  const locationLine = locationParts.length > 0
    ? locationParts.join(' • ')
    : 'Tamil Nadu • Set your PHC/Block details in Settings';

  const remindersHtml = summary.upcomingReminders.length > 0
    ? `<div class="data-list">
        ${summary.upcomingReminders.map((r) => `
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-row-title">${escapeHtml(r.title || 'Scheduled Reminder')}</div>
              <div class="data-row-sub">${escapeHtml(formatShortDateTime(r.remindAt))}</div>
            </div>
            <span class="badge badge-blue">Upcoming</span>
          </div>
        `).join('')}
      </div>`
    : `<div class="empty-state">
        <div class="empty-state-icon">${icon('reminders', 22)}</div>
        <div class="empty-state-title">No upcoming reminders</div>
        <p class="empty-state-text">
          Follow-up alerts and daily inspection reminders will appear here when reminder creation is added.
        </p>
      </div>`;

  const historyHtml = summary.recentActivities.length > 0
    ? `<div class="data-list">
        ${summary.recentActivities.map((item) => {
          const mod = getModuleById(item.moduleId);
          const statusTone = item.status === 'completed' ? 'badge-green' : 'badge-amber';
          const statusText = item.status === 'completed' ? 'Completed' : 'Pending';
          return `
            <div class="data-row">
              <div class="data-row-main">
                <div class="data-row-title">${escapeHtml(item.title || mod?.title || 'Activity')}</div>
                <div class="data-row-sub">${escapeHtml(mod?.title || 'Fieldwork')} • ${escapeHtml(formatShortDateTime(item.updatedAt || item.createdAt))}</div>
              </div>
              <span class="badge ${statusTone}">${statusText}</span>
            </div>
          `;
        }).join('')}
      </div>`
    : `<div class="empty-state">
        <div class="empty-state-icon">${icon('history', 22)}</div>
        <div class="empty-state-title">No activity history yet</div>
        <p class="empty-state-text">
          This app starts with clean local storage. Your recorded fieldwork entries will show here automatically.
        </p>
      </div>`;

  const dbBanner = dbError
    ? `<div class="info-banner is-warning" role="alert">
        <span class="info-banner-icon">${icon('alertTriangle', 20)}</span>
        <div><strong>Local storage warning:</strong> ${escapeHtml(dbError)}</div>
      </div>`
    : '';

  return `
    <div class="screen-container">
      ${dbBanner}

      <section class="hero-banner" aria-label="Today's overview">
        <div class="hero-top-row">
          <span class="hero-date-label">
            ${icon('calendar', 15)}
            Today
          </span>
          <span class="hero-stage-tag">${escapeHtml(APP_META.stage)}</span>
        </div>
        <h1 class="hero-heading">Welcome, ${escapeHtml(greetingName)}</h1>
        <p class="hero-date">${escapeHtml(todayText)}</p>
        <p class="hero-meta">${escapeHtml(locationLine)}</p>
      </section>

      <section aria-label="Today's fieldwork summary">
        <div class="kpi-grid">
          <article class="kpi-card tone-blue">
            <div class="kpi-header">
              <span class="kpi-icon-box">${icon('calendar', 20)}</span>
            </div>
            <div class="kpi-value tabular-nums">${summary.dueToday}</div>
            <div class="kpi-label">Due Today</div>
            <div class="kpi-sub">Total scheduled</div>
          </article>

          <article class="kpi-card tone-green">
            <div class="kpi-header">
              <span class="kpi-icon-box">${icon('checkCircle', 20)}</span>
            </div>
            <div class="kpi-value tabular-nums">${summary.completed}</div>
            <div class="kpi-label">Completed</div>
            <div class="kpi-sub">Finished entries</div>
          </article>

          <article class="kpi-card tone-amber">
            <div class="kpi-header">
              <span class="kpi-icon-box">${icon('clock', 20)}</span>
            </div>
            <div class="kpi-value tabular-nums">${summary.pending}</div>
            <div class="kpi-label">Pending</div>
            <div class="kpi-sub">In progress / open</div>
          </article>

          <article class="kpi-card tone-red">
            <div class="kpi-header">
              <span class="kpi-icon-box">${icon('alertTriangle', 20)}</span>
            </div>
            <div class="kpi-value tabular-nums">${summary.overdue}</div>
            <div class="kpi-label">Overdue</div>
            <div class="kpi-sub">Past due date</div>
          </article>
        </div>
      </section>

      <div class="split-grid">
        <section class="card" aria-labelledby="upcoming-reminders-heading">
          <div class="card-header">
            <h2 id="upcoming-reminders-heading" class="card-title">
              ${icon('reminders', 18)}
              Upcoming Reminders
            </h2>
            <button
              type="button"
              id="dashboard-open-reminders"
              class="card-action-link"
              data-route="/reminders"
            >
              View ${icon('chevronRight', 16)}
            </button>
          </div>
          ${remindersHtml}
        </section>

        <section class="card" aria-labelledby="recent-history-heading">
          <div class="card-header">
            <h2 id="recent-history-heading" class="card-title">
              ${icon('history', 18)}
              Recent Activity History
            </h2>
            <button
              type="button"
              id="dashboard-open-reports"
              class="card-action-link"
              data-route="/reports"
            >
              Reports ${icon('chevronRight', 16)}
            </button>
          </div>
          ${historyHtml}
        </section>
      </div>

      <section aria-labelledby="fieldwork-modules-heading">
        <div class="section-head" style="margin-bottom: 12px;">
          <div>
            <h2 id="fieldwork-modules-heading" class="section-title">Fieldwork Modules</h2>
            <p class="section-subtitle">Tap any module to view its structure and local record count</p>
          </div>
        </div>
        <div class="module-grid">
          ${FIELDWORK_MODULES.map((mod) => {
            const count = summary.moduleCounts?.[mod.id] ?? 0;
            return `
              <button
                type="button"
                id="tile-${mod.id}"
                class="module-tile"
                data-route="${mod.path}"
              >
                <div class="module-tile-top">
                  <span class="module-tile-icon">${icon(mod.icon, 20)}</span>
                  <span class="module-tile-count tabular-nums">${count}</span>
                </div>
                <span class="module-tile-title">${escapeHtml(mod.title)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <div class="info-banner">
        <span class="info-banner-icon">${icon('database', 20)}</span>
        <div>
          <strong>Local-first ready:</strong>
          ${dbReady
            ? 'IndexedDB storage is active on this device. No internet connection is required to open or navigate this app.'
            : 'Initializing local device storage…'}
        </div>
      </div>
    </div>
  `;
}
