import { FIELDWORK_MODULES } from '../config/modules.js';
import { DAILY_REGISTERS } from '../config/registers.js';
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
          Live record totals read directly from your device's IndexedDB storage. Export Excel-ready CSV files per register or download a full JSON backup anytime.
        </p>
        <div class="summary-strip">
          <div class="summary-box">
            <div class="summary-box-label">Total Records</div>
            <div class="summary-box-value tabular-nums">${summary.totalRecords}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Logged Today</div>
            <div class="summary-box-value tabular-nums" style="color: var(--blue-700);">${summary.dueToday}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Pending / Overdue</div>
            <div class="summary-box-value tabular-nums" style="color: var(--status-warning);">${summary.pending + summary.overdue}</div>
          </div>
        </div>
      </section>

      <section class="card" aria-labelledby="register-reports-heading">
        <div class="card-header">
          <h2 id="register-reports-heading" class="card-title">
            ${icon('spreadsheet', 18)}
            Daily Registers Export (CSV)
          </h2>
          <span class="badge badge-blue tabular-nums">${summary.totalRegisterEntries ?? 0}</span>
        </div>
        <div class="data-list">
          ${DAILY_REGISTERS.map((reg) => {
            const total = summary.registerCounts?.[reg.id] ?? 0;
            const today = summary.registerTodayCounts?.[reg.id] ?? 0;
            return `
              <div class="data-row">
                <span class="drawer-item-icon" style="color: var(--blue-700);">${icon(reg.icon, 20)}</span>
                <button
                  type="button"
                  class="data-row-main"
                  style="text-align: left;"
                  data-route="${reg.path}"
                >
                  <div class="data-row-title">${escapeHtml(reg.title)}</div>
                  <div class="data-row-sub">Today: ${today} • Total: ${total} (tap to open)</div>
                </button>
                <button
                  type="button"
                  class="card-action-link"
                  style="border: 1px solid var(--border-strong); padding: 0 10px;"
                  data-action="export-register-csv"
                  data-register-id="${escapeHtml(reg.id)}"
                >
                  ${icon('download', 15)} CSV
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="card" aria-labelledby="module-breakdown-heading">
        <div class="card-header">
          <h2 id="module-breakdown-heading" class="card-title">
            ${icon('grid', 18)}
            Fieldwork Module Totals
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
          Export Full Data Backup
        </h2>
        <p style="font-size: var(--text-sm); color: var(--text-secondary);">
          Download a complete JSON snapshot of your profile and all 7 daily registers onto your phone.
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
    </div>
  `;
}
