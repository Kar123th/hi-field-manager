import { icon } from '../components/icons.js';
import { escapeHtml } from '../utils/dom.js';

export function renderModuleOverview(module, state) {
  const count = state.summary.moduleCounts?.[module.id] ?? 0;
  const scopeItems = module.plannedScope || [];

  return `
    <div class="screen-container">
      <section class="module-hero">
        <div class="module-hero-top">
          <div class="module-hero-icon">${icon(module.icon, 26)}</div>
          <div>
            <div class="module-hero-kicker">Module ${module.order} of 12</div>
            <h1 class="module-hero-title">${escapeHtml(module.title)}</h1>
          </div>
        </div>
        <p class="module-hero-desc">${escapeHtml(module.description)}</p>
        <div class="summary-strip">
          <div class="summary-box">
            <div class="summary-box-label">Saved Records</div>
            <div class="summary-box-value tabular-nums">${count}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Storage</div>
            <div class="summary-box-value" style="font-size: 0.95rem;">Local IndexedDB</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Current Stage</div>
            <div class="summary-box-value" style="font-size: 0.95rem; color: var(--blue-700);">UI Structure</div>
          </div>
        </div>
      </section>

      <div class="info-banner">
        <span class="info-banner-icon">${icon('info', 20)}</span>
        <div>
          <strong>Foundation ready — forms not added yet.</strong>
          No data-entry form is active in Stage 1. When you share the exact fields you want for
          <strong>${escapeHtml(module.title)}</strong>, the form will connect directly to this screen and local IndexedDB storage.
        </div>
      </div>

      <section class="card" aria-labelledby="scope-heading-${module.id}">
        <div class="card-header">
          <h2 id="scope-heading-${module.id}" class="card-title">
            ${icon('shield', 18)}
            Planned Scope
          </h2>
          <span class="badge badge-blue">Next Stage</span>
        </div>
        <ul class="scope-list">
          ${scopeItems.map((line) => `
            <li class="scope-item">
              <span class="scope-check">${icon('check', 13)}</span>
              <span>${escapeHtml(line)}</span>
            </li>
          `).join('')}
        </ul>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">
            ${icon('database', 18)}
            Local Records
          </h2>
          <span class="badge badge-amber">${count} Entries</span>
        </div>
        <div class="empty-state">
          <div class="empty-state-icon">${icon(module.icon, 22)}</div>
          <div class="empty-state-title">No ${escapeHtml(module.title)} records yet</div>
          <p class="empty-state-text">
            Once entry forms are added, every record saved under ${escapeHtml(module.title)} will be stored offline on your Android device and listed here.
          </p>
        </div>
      </section>

      <div class="btn-row">
        <button
          type="button"
          id="back-to-dashboard-btn"
          class="btn btn-secondary"
          data-route="/"
        >
          ${icon('back', 18)}
          Back to Dashboard
        </button>
        <button
          type="button"
          id="go-to-reports-btn"
          class="btn btn-primary"
          data-route="/reports"
        >
          ${icon('reports', 18)}
          View Reports Summary
        </button>
      </div>
    </div>
  `;
}
