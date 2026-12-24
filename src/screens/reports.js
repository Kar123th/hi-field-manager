import { FIELDWORK_MODULES } from '../config/modules.js';
import { icon } from '../components/icons.js';
import { escapeHtml } from '../utils/dom.js';

export function renderReports(state) {
  const { summary } = state;

  return `
    <div class="screen-container">
      <section class="module-hero">
        <div class="module-hero-top">
          <div class="module-hero-icon">${icon('reports', 26)}</div>
          <div>
            <div class="module-hero-kicker">Module 10 of 12</div>
            <h1 class="module-hero-title">Reports</h1>
          </div>
        </div>
        <p class="module-hero-desc">
          Live record totals read directly from your device's IndexedDB storage. Export a JSON backup file anytime — no internet required.
        </p>
        <div class="summary-strip">
          <div class="summary-box">
            <div class="summary-box-label">Total Records</div>
            <div class="summary-box-value tabular-nums">${summary.totalRecords}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Completed</div>
            <div class="summary-box-value tabular-nums" style="color: var(--status-success);">${summary.completed}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Pending / Overdue</div>
            <div class="summary-box-value tabular-nums" style="color: var(--status-warning);">${summary.pending + summary.overdue}</div>
          </div>
        </div>
      </section>

      <section class="card" aria-labelledby="module-breakdown-heading">
        <div class="card-header">
          <h2 id="module-breakdown-heading" class="card-title">
            ${icon('grid', 18)}
            Category Breakdown
          </h2>
          <span class="badge badge-blue">Live DB</span>
        </div>
        <div class="data-list">
          ${FIELDWORK_MODULES.map((mod) => {
            const count = summary.moduleCounts?.[mod.id] ?? 0;
            return `
              <button
                type="button"
                id="report-row-${mod.id}"
                class="data-row row-btn"
                data-route="${mod.path}"
              >
                <span class="drawer-item-icon" style="color: var(--blue-700);">${icon(mod.icon, 20)}</span>
                <div class="data-row-main">
                  <div class="data-row-title">${escapeHtml(mod.title)}</div>
                  <div class="data-row-sub">Tap to open module screen</div>
                </div>
                <span class="badge ${count > 0 ? 'badge-green' : 'badge-blue'} tabular-nums">${count}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <section class="card card-padded" style="display: flex; flex-direction: column; gap: 12px;">
        <h2 class="card-title">
          ${icon('download', 18)}
          Export Local Data Backup
        </h2>
        <p style="font-size: var(--text-sm); color: var(--text-secondary);">
          Download a real JSON snapshot of all local IndexedDB stores (profile, activities, reminders, and custom types) onto your phone.
        </p>
        <div class="btn-row">
          <button
            type="button"
            id="reports-export-json-btn"
            class="btn btn-primary"
            data-action="export-backup"
          >
            ${icon('download', 18)}
            Download JSON Backup
          </button>
        </div>
      </section>

      <div class="info-banner">
        <span class="info-banner-icon">${icon('info', 20)}</span>
        <div>
          <strong>Future reports:</strong> Daily, weekly, and monthly PDF/Excel report formats for Tamil Nadu Health Inspector submissions can be added once activity entry forms are finalized.
        </div>
      </div>
    </div>
  `;
}
