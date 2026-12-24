import { icon } from '../components/icons.js';
import { computeDengueIndices } from '../config/registers.js';
import { getLocalDateKey } from '../utils/dates.js';
import { escapeHtml } from '../utils/dom.js';

function getDefaultFieldValues(register, profile) {
  const today = getLocalDateKey();
  const vals = {};
  for (const field of register.fields) {
    if (field.defaultToday) {
      vals[field.key] = today;
    } else if (field.prefillFromProfile && profile?.[field.prefillFromProfile]) {
      vals[field.key] = profile[field.prefillFromProfile];
    } else {
      vals[field.key] = '';
    }
  }
  return vals;
}

function getIodineTone(val) {
  if (val === 'Nil') return 'badge-red';
  if (val === '<15 PPM') return 'badge-amber';
  if (val === '>15 PPM') return 'badge-green';
  return 'badge-blue';
}

function renderEntryHighlightBadge(register, values) {
  if (register.id === 'iodine-register' && values.iodineContent) {
    return `<span class="badge ${getIodineTone(values.iodineContent)}">${escapeHtml(values.iodineContent)}</span>`;
  }
  if (register.id === 'chlorination-register' && values.sourceType) {
    const chl = values.chlorineContent ? ` • ${values.chlorineContent}` : '';
    return `<span class="badge badge-blue">${escapeHtml(values.sourceType + chl)}</span>`;
  }
  if (register.id === 'fever-ip-op-register' && values.ipOrOp) {
    const tone = values.ipOrOp === 'IP' ? 'badge-red' : 'badge-blue';
    return `<span class="badge ${tone}">${escapeHtml(values.ipOrOp)}</span>`;
  }
  if (register.id === 'school-visit-register' && values.feverAffectedChildren !== '' && values.feverAffectedChildren !== undefined) {
    const n = Number(values.feverAffectedChildren) || 0;
    return `<span class="badge ${n > 0 ? 'badge-amber' : 'badge-green'}">Fever: ${n}</span>`;
  }
  if (register.id === 'dengue-register' && (values.houseIndex || values.breteauIndex)) {
    return `<span class="badge badge-red">HI ${escapeHtml(values.houseIndex || '0')}% • BI ${escapeHtml(values.breteauIndex || '0')}</span>`;
  }
  return '';
}

function renderFieldInput(field, value) {
  const reqMark = field.required ? '<span class="req-mark" aria-hidden="true">*</span>' : '';
  const reqAttr = field.required ? 'required' : '';

  if (field.type === 'chips') {
    return `
      <div class="field-group">
        <span class="field-label">${escapeHtml(field.label)} ${reqMark}</span>
        <div class="chip-row" data-chip-group="${escapeHtml(field.key)}">
          ${field.options.map((opt) => {
            const active = value === opt;
            return `
              <button
                type="button"
                class="choice-chip ${active ? 'is-selected' : ''}"
                data-chip-key="${escapeHtml(field.key)}"
                data-chip-value="${escapeHtml(opt)}"
                aria-pressed="${active ? 'true' : 'false'}"
              >${escapeHtml(opt)}</button>
            `;
          }).join('')}
        </div>
        <input
          type="hidden"
          name="${escapeHtml(field.key)}"
          value="${escapeHtml(value)}"
          ${reqAttr}
        />
      </div>
    `;
  }

  if (field.type === 'textarea') {
    return `
      <div class="field-group">
        <label class="field-label" for="reg-field-${escapeHtml(field.key)}">${escapeHtml(field.label)} ${reqMark}</label>
        <textarea
          id="reg-field-${escapeHtml(field.key)}"
          name="${escapeHtml(field.key)}"
          class="field-input field-textarea"
          rows="2"
          placeholder="${escapeHtml(field.placeholder || '')}"
          ${reqAttr}
        >${escapeHtml(value)}</textarea>
      </div>
    `;
  }

  if (field.type === 'computed') {
    return `
      <div class="computed-box">
        <div class="computed-label">${escapeHtml(field.label)}</div>
        <div class="computed-value tabular-nums" data-computed-key="${escapeHtml(field.key)}">${value ? escapeHtml(value) : '—'}</div>
        <div class="computed-formula">${escapeHtml(field.formula || 'Auto-calculated')}</div>
        <input type="hidden" name="${escapeHtml(field.key)}" value="${escapeHtml(value)}" />
      </div>
    `;
  }

  const inputType = field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : field.type === 'tel' ? 'tel' : 'text';
  const minAttr = field.min !== undefined ? `min="${field.min}"` : '';
  const extraAttr = field.calcGroup ? `data-calc-group="${escapeHtml(field.calcGroup)}"` : '';

  return `
    <div class="field-group">
      <label class="field-label" for="reg-field-${escapeHtml(field.key)}">${escapeHtml(field.label)} ${reqMark}</label>
      <input
        id="reg-field-${escapeHtml(field.key)}"
        name="${escapeHtml(field.key)}"
        type="${inputType}"
        class="field-input"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(field.placeholder || '')}"
        ${minAttr}
        ${extraAttr}
        ${reqAttr}
      />
    </div>
  `;
}

function renderEntryCard(register, entry, expanded) {
  const vals = entry.values || {};
  const primaryVal = vals[register.primaryField] || '(No title)';
  const secondaryVal = vals[register.secondaryField] || '';
  const highlightBadge = renderEntryHighlightBadge(register, vals);

  const detailRows = register.fields
    .filter((f) => vals[f.key] !== '' && vals[f.key] !== undefined)
    .map((f) => `
      <div class="entry-detail-row">
        <span class="entry-detail-label">${escapeHtml(f.label)}</span>
        <span class="entry-detail-value">${escapeHtml(vals[f.key])}</span>
      </div>
    `)
    .join('');

  return `
    <article class="entry-card">
      <div class="entry-card-top">
        <div class="entry-card-meta">
          <span class="entry-sl tabular-nums">Sl #${entry.slNo}</span>
          <span class="entry-date">${escapeHtml(entry.entryDate || '')}</span>
          ${highlightBadge}
        </div>
        <div class="entry-card-title">${escapeHtml(primaryVal)}</div>
        ${secondaryVal ? `<div class="entry-card-sub">${escapeHtml(secondaryVal)}</div>` : ''}
      </div>

      ${expanded ? `<div class="entry-details-grid">${detailRows}</div>` : ''}

      <div class="entry-card-actions">
        <button
          type="button"
          class="entry-action-btn"
          data-action="toggle-entry-details"
          data-entry-id="${escapeHtml(entry.id)}"
        >
          ${expanded ? 'Hide Details' : 'View Details'}
        </button>
        <button
          type="button"
          class="entry-action-btn"
          data-action="edit-register-entry"
          data-entry-id="${escapeHtml(entry.id)}"
        >
          ${icon('edit', 15)} Edit
        </button>
        <button
          type="button"
          class="entry-action-btn is-danger"
          data-action="delete-register-entry"
          data-entry-id="${escapeHtml(entry.id)}"
        >
          ${icon('trash', 15)} Delete
        </button>
      </div>
    </article>
  `;
}

export function renderRegisterScreen(register, state, ui) {
  const entries = ui.entries || [];
  const todayKey = getLocalDateKey();
  const todayCount = entries.filter((e) => (e.entryDate || '').slice(0, 10) === todayKey).length;

  const query = (ui.searchQuery || '').trim().toLowerCase();
  const filtered = entries.filter((entry) => {
    if (ui.dateFilter === 'today' && (entry.entryDate || '').slice(0, 10) !== todayKey) {
      return false;
    }
    if (!query) return true;
    const blob = Object.values(entry.values || {}).join(' ').toLowerCase();
    return blob.includes(query) || String(entry.slNo || '').includes(query);
  });

  const formValues = ui.editingEntry
    ? { ...getDefaultFieldValues(register, state.profile), ...ui.editingEntry.values }
    : (ui.draftValues || getDefaultFieldValues(register, state.profile));

  if (register.autoIndices) {
    Object.assign(formValues, computeDengueIndices(formValues));
  }

  const formSection = ui.formOpen
    ? `
      <section class="card" aria-labelledby="register-form-heading">
        <div class="card-header">
          <h2 id="register-form-heading" class="card-title">
            ${icon(ui.editingEntry ? 'edit' : 'plus', 18)}
            ${ui.editingEntry ? `Edit Entry (Sl #${ui.editingEntry.slNo})` : `New ${escapeHtml(register.title)} Entry`}
          </h2>
          <button
            type="button"
            class="card-action-link"
            data-action="close-register-form"
          >
            Cancel
          </button>
        </div>
        <form id="daily-register-form" class="card-padded form-stack" data-register-id="${escapeHtml(register.id)}">
          ${register.autoIndices
            ? `<div class="info-banner" style="padding: 10px 12px; font-size: 0.85rem;">
                <span class="info-banner-icon">${icon('info', 18)}</span>
                <div><strong>Auto-calculation enabled:</strong> Enter Houses Searched, House Positive, Containers Checked, and Container Positive to calculate HI, CI, and BI automatically.</div>
              </div>`
            : ''}
          <div class="register-form-grid">
            ${register.fields.map((field) => renderFieldInput(field, formValues[field.key] ?? '')).join('')}
          </div>
          <div class="btn-row" style="margin-top: 4px;">
            <button id="save-register-entry-btn" type="submit" class="btn btn-primary" style="flex: 1;">
              ${icon('check', 18)}
              ${ui.editingEntry ? 'Update Entry' : 'Save Entry Offline'}
            </button>
            <button type="button" class="btn btn-secondary" data-action="close-register-form">
              Cancel
            </button>
          </div>
        </form>
      </section>
    `
    : '';

  const listHtml = filtered.length > 0
    ? `<div class="entry-list">
        ${filtered.map((entry) => renderEntryCard(register, entry, ui.expandedEntryId === entry.id)).join('')}
      </div>`
    : `<div class="card empty-state">
        <div class="empty-state-icon">${icon(register.icon, 22)}</div>
        <div class="empty-state-title">${entries.length === 0 ? `No ${escapeHtml(register.title)} entries yet` : 'No matching entries found'}</div>
        <p class="empty-state-text">
          ${entries.length === 0
            ? 'Tap "+ Add New Entry" above to record your daily fieldwork offline on this device.'
            : 'Try clearing the search text or switching back to "All".'}
        </p>
      </div>`;

  return `
    <div class="screen-container">
      <section class="module-hero">
        <div class="module-hero-top">
          <div class="module-hero-icon">${icon(register.icon, 25)}</div>
          <div style="min-width: 0; flex: 1;">
            <div class="module-hero-kicker">Daily Register</div>
            <h1 class="module-hero-title">${escapeHtml(register.title)}</h1>
          </div>
        </div>
        <p class="module-hero-desc">${escapeHtml(register.description)}</p>
        <div class="summary-strip">
          <div class="summary-box">
            <div class="summary-box-label">Today</div>
            <div class="summary-box-value tabular-nums" style="color: var(--blue-700);">${todayCount}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Total Entries</div>
            <div class="summary-box-value tabular-nums">${entries.length}</div>
          </div>
          <div class="summary-box">
            <div class="summary-box-label">Columns</div>
            <div class="summary-box-value tabular-nums">${register.fields.length + 1}</div>
          </div>
        </div>
        <div class="btn-row">
          <button
            type="button"
            id="add-register-entry-btn"
            class="btn btn-primary"
            style="flex: 1;"
            data-action="open-register-form"
          >
            ${icon('plus', 18)}
            Add New Entry
          </button>
          <button
            type="button"
            id="export-register-csv-btn"
            class="btn btn-secondary"
            data-action="export-register-csv"
            data-register-id="${escapeHtml(register.id)}"
          >
            ${icon('spreadsheet', 18)}
            Export CSV
          </button>
        </div>
      </section>

      ${formSection}

      <section style="display: flex; flex-direction: column; gap: 10px;">
        <div class="filter-toolbar">
          <div class="filter-tabs" role="tablist" aria-label="Filter entries by date">
            <button
              type="button"
              class="filter-tab ${ui.dateFilter === 'all' ? 'is-active' : ''}"
              data-action="set-register-filter"
              data-filter="all"
            >
              All (${entries.length})
            </button>
            <button
              type="button"
              class="filter-tab ${ui.dateFilter === 'today' ? 'is-active' : ''}"
              data-action="set-register-filter"
              data-filter="today"
            >
              Today (${todayCount})
            </button>
          </div>
          <div class="search-wrap">
            <span class="search-icon">${icon('search', 16)}</span>
            <input
              id="register-search-input"
              type="search"
              class="field-input search-input"
              placeholder="Search village, name, school..."
              value="${escapeHtml(ui.searchQuery || '')}"
            />
          </div>
        </div>

        ${listHtml}
      </section>

      <div class="btn-row">
        <button type="button" class="btn btn-secondary" data-route="/">
          ${icon('back', 18)}
          Back to Dashboard
        </button>
      </div>
    </div>
  `;
}
