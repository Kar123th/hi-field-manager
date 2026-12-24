/**
 * Safe HTML escaping, JSON backup export, and Excel-ready CSV export helpers.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadJsonFile(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  });
  triggerDownload(blob, filename);
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadRegisterCsv(register, entries, filename) {
  const headers = ['Sl No', ...register.fields.map((f) => f.label)];
  const sorted = [...entries].sort((a, b) => (Number(a.slNo) || 0) - (Number(b.slNo) || 0));

  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of sorted) {
    const vals = [row.slNo ?? '', ...register.fields.map((f) => row.values?.[f.key] ?? '')];
    lines.push(vals.map(escapeCsvCell).join(','));
  }

  // Add UTF-8 BOM so Excel / Google Sheets / WPS Office on Android opens cleanly
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;'
  });
  triggerDownload(blob, filename);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
