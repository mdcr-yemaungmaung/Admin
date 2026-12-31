/* EzBookNow Shared UI Components Library (Icons, Header, KPI, Table, Controls, Modals, Toasts) */
const Components = (() => {
  const mk = (body) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

  const icons = {
    'alert-triangle': mk('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
    alertTriangle: mk('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
    alertCircle: mk('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'),
    arrowRight: mk('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'),
    award: mk('<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>'),
    barChart: mk('<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>'),
    bell: mk('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
    calendar: mk('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
    check: mk('<polyline points="20 6 9 17 4 12"/>'),
    checkCircle: mk('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'),
    chevronDown: mk('<polyline points="6 9 12 15 18 9"/>'),
    chevronLeft: mk('<polyline points="15 18 9 12 15 6"/>'),
    chevronRight: mk('<polyline points="9 18 15 12 9 6"/>'),
    chevronUp: mk('<polyline points="18 15 12 9 6 15"/>'),
    clipboard: mk('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>'),
    clock: mk('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
    copy: mk('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    database: mk('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>'),
    download: mk('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
    edit: mk('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>'),
    externalLink: mk('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'),
    eye: mk('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
    facebook: mk('<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'),
    fileText: mk('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>'),
    filter: mk('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>'),
    globe: mk('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
    grid: mk('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>'),
    gripVertical: mk('<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>'),
    helpCircle: mk('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
    info: mk('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'),
    link: mk('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
    list: mk('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),
    lock: mk('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    logOut: mk('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'),
    logout: mk('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'),
    mail: mk('<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>'),
    mapPin: mk('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
    menu: mk('<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>'),
    minus: mk('<line x1="5" y1="12" x2="19" y2="12"/>'),
    moreVertical: mk('<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>'),
    palette: mk('<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>'),
    pencil: mk('<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>'),
    phone: mk('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'),
    pieChart: mk('<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>'),
    plus: mk('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
    refresh: mk('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>'),
    search: mk('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'),
    send: mk('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>'),
    settings: mk('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    shield: mk('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
    shieldAlert: mk('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'),
    shop: mk('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'),
    sliders: mk('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>'),
    store: mk('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    tag: mk('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>'),
    trash: mk('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>'),
    'trash-2': mk('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>'),
    trending: mk('<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'),
    user: mk('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    users: mk('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    x: mk('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
    zap: mk('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
  };

  function icon(name, size = 18) {
    const svg = icons[name] || icons.info;
    return svg.replace(/width="18" height="18"/, `width="${size}" height="${size}"`);
  }

  function pageHeader(title, subtitle, actionsHtml = '') {
    return `<div class="page-header ${actionsHtml ? 'page-header--row' : ''}">
      <div>
        <h1 class="page-header__title">${title || ''}</h1>
        ${subtitle ? `<p class="page-header__subtitle">${subtitle}</p>` : ''}
      </div>
      ${actionsHtml ? `<div class="page-header__actions">${actionsHtml}</div>` : ''}
    </div>`;
  }

  function kpiCard(iconName, label, value, trend = '', trendDir = 'stable', tone = 'primary') {
    const arrow = trendDir === 'up' ? '▲ ' : trendDir === 'down' ? '▼ ' : '';
    return `<div class="card kpi-card">
      <div class="kpi-card__icon kpi-card__icon--${tone}">${icon(iconName, 20)}</div>
      <div class="kpi-card__label">${label || ''}</div>
      <div class="kpi-card__value">${value || '0'}</div>
      ${trend ? `<div class="kpi-card__trend kpi-card__trend--${trendDir}">${arrow}${trend}</div>` : ''}
    </div>`;
  }

  function statusBadge(status) {
    const s = String(status || '').toLowerCase();
    let cls = 'badge--info';
    if (['active', 'paid', 'approved', 'completed', 'resolved', 'enabled', 'published'].includes(s)) cls = 'badge--success';
    else if (['pending', 'requested', 'trial', 'unpaid', 'warning'].includes(s)) cls = 'badge--warning';
    else if (['suspended', 'overdue', 'rejected', 'failed', 'deleted', 'closed', 'cancelled', 'expired'].includes(s)) cls = 'badge--error';
    const label = s ? s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '—';
    return `<span class="badge ${cls}">${label}</span>`;
  }

  function dataTable(opts = {}) {
    const cols = Array.isArray(opts.columns) ? opts.columns : [];
    const rows = opts.rows || '';
    const searchPlaceholder = opts.searchPlaceholder || 'Search...';
    const actions = opts.actions || '';
    return `<div class="data-table-wrapper">
      <div class="data-table-toolbar">
        <div class="data-table-toolbar__search">
          <span class="search-icon">${icon('search', 16)}</span>
          <input type="text" placeholder="${searchPlaceholder}" oninput="const tb=this.closest('.data-table-wrapper').querySelector('tbody');const q=this.value.toLowerCase();if(tb){Array.from(tb.rows).forEach(r=>{r.style.display=r.textContent.toLowerCase().includes(q)?'':'none';});}">
        </div>
        ${actions ? `<div class="flex items-center gap-2">${actions}</div>` : ''}
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${rows || `<tr><td colspan="${Math.max(1, cols.length)}" style="text-align:center;padding:24px;color:var(--color-outline);">No records found</td></tr>`}</tbody>
        </table>
      </div>
    </div>`;
  }

  function customSelect(opts = {}) {
    const id = opts.id || 'sel-' + Math.random().toString(36).slice(2, 8);
    const options = Array.isArray(opts.options) ? opts.options : [];
    const value = opts.value != null ? String(opts.value) : '';
    const widthStyle = opts.fullWidth ? 'width:100%;' : '';
    const heightStyle = opts.size === 'sm' ? 'height:36px;font-size:13px;' : '';
    const onChangeExpr = typeof opts.onChange === 'string'
      ? opts.onChange.replace(/\bvalue\b/g, 'this.value').replace(/"/g, '&quot;')
      : '';
    return `<select id="${id}" class="form-select" style="${widthStyle}${heightStyle}" ${onChangeExpr ? `onchange="${onChangeExpr}"` : ''}>
      ${options.map(o => `<option value="${String(o.value)}" ${String(o.value) === value ? 'selected' : ''}>${o.label}</option>`).join('')}
    </select>`;
  }

  function datePicker(opts = {}) {
    const id = opts.id || 'dp-' + Math.random().toString(36).slice(2, 8);
    const name = opts.name || id;
    const value = opts.value || '';
    const min = opts.min ? `min="${opts.min}"` : '';
    const max = opts.max ? `max="${opts.max}"` : '';
    const placeholder = opts.placeholder ? `placeholder="${opts.placeholder}"` : '';
    const onChangeExpr = typeof opts.onChange === 'string'
      ? opts.onChange.replace(/\bvalue\b/g, 'this.value').replace(/"/g, '&quot;')
      : '';
    return `<input type="date" id="${id}" name="${name}" class="form-input" value="${value}" ${min} ${max} ${placeholder} style="height:36px;font-size:13px;" ${onChangeExpr ? `onchange="${onChangeExpr}"` : ''}>`;
  }

  function setDatePickerValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
  }

  function setDatePickerMin(id, min) {
    const el = document.getElementById(id);
    if (el) el.min = min || '';
  }

  function setDatePickerMax(id, max) {
    const el = document.getElementById(id);
    if (el) el.max = max || '';
  }

  function confirmModal(title, message, onConfirmCode = '', confirmLabel = 'Confirm', isDanger = false) {
    const btnClass = isDanger ? 'btn btn-danger' : 'btn btn-primary';
    return `<div class="modal-backdrop open" style="position:fixed;inset:0;background:rgba(15,23,42,0.5);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;" onclick="if(event.target===this)this.remove();">
      <div class="modal-dialog" style="background:var(--color-surface,#fff);border-radius:16px;max-width:460px;width:100%;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,0.2);border:1px solid var(--color-outline-variant,#e2e8f0);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="font-size:17px;font-weight:700;display:flex;align-items:center;gap:8px;margin:0;">${title}</h3>
          <button type="button" class="btn btn-ghost btn-sm" onclick="this.closest('.modal-backdrop').remove();">${icon('x', 16)}</button>
        </div>
        <div style="font-size:14px;color:var(--color-on-surface-variant,#475569);line-height:1.5;margin-bottom:20px;">${message}</div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-ghost" onclick="this.closest('.modal-backdrop').remove();">Cancel</button>
          <button type="button" class="${btnClass}" onclick="const m=this.closest('.modal-backdrop');if(m)m.remove();${String(onConfirmCode).replace(/"/g, '&quot;')}">${confirmLabel}</button>
        </div>
      </div>
    </div>`;
  }

  function ensureToastContainer() {
    let c = document.getElementById('ez-toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'ez-toast-container';
      c.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:100000;display:flex;flex-direction:column;gap:8px;max-width:360px;';
      document.body.appendChild(c);
    }
    return c;
  }

  function makeRequestId() {
    return 'req-' + Math.random().toString(36).slice(2, 10);
  }

  function toast(opts) {
    const { type = 'info', title = '', message = '', code = '', requestId = '' } = (opts && typeof opts === 'object') ? opts : { message: String(opts || '') };
    const c = ensureToastContainer();
    const borderColor = type === 'success' ? '#16a34a' : type === 'error' ? '#dc2626' : type === 'warning' ? '#d97706' : '#2563eb';
    const metaHtml = (code || requestId)
      ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--color-outline,#64748b);">
          ${code ? `<span style="background:var(--color-surface-container,#f1f5f9);padding:1px 6px;border-radius:4px;color:${borderColor};font-weight:700;">${code}</span>` : ''}
          ${requestId ? `<span title="Support reference ID">ID: ${requestId}</span>` : ''}
        </div>`
      : '';
    const el = document.createElement('div');
    el.style.cssText = `background:var(--color-surface,#fff);color:var(--color-on-surface,#0f172a);border-left:4px solid ${borderColor};border-radius:10px;padding:12px 14px;box-shadow:0 10px 25px rgba(15,23,42,0.16);font-family:Inter,sans-serif;font-size:13px;display:flex;flex-direction:column;gap:2px;`;
    el.innerHTML = `${title ? `<strong style="font-size:13px;">${title}</strong>` : ''}<span style="color:var(--color-on-surface-variant,#475569);">${message}</span>${metaHtml}`;
    c.appendChild(el);
    setTimeout(() => { el.remove(); }, code || requestId ? 5200 : 3600);
  }

  const ERROR_CODE_MESSAGES = {
    AUTH_IP_NOT_ALLOWED: {
      en: 'Access from an unpermitted IP network.',
      mm: 'ခွင့်မပြုထားသော IP ကွန်ရက်မှ ဝင်ရောက်မှု ဖြစ်နေပါသည်။',
      ja: '許可されていないネットワークからのアクセスです。'
    },
    AUTH_BOT_SUSPECTED: {
      en: 'Verification expired or failed. Please retry ALTCHA check.',
      mm: 'စစ်ဆေးမှု သက်တမ်းကုန် သို့မဟုတ် မအောင်မြင်ပါ။ ALTCHA ပြန်စစ်ပါ။',
      ja: '認証が期限切れまたは失敗しました。ALTCHAを再実行してください。'
    },
    RESV_GUEST_RATE_LIMITED: {
      en: 'Request limit reached. Please wait before trying again.',
      mm: 'တောင်းဆိုခွင့် အကြိမ်ရေ ပြည့်သွားပါသည်။ ခေတ္တစောင့်ပြီးမှ ပြန်လုပ်ပါ။',
      ja: 'リクエスト上限に達しました。しばらく待ってから再試行してください。'
    },
    RESV_LOOKUP_RATE_LIMITED: {
      en: 'Lookup locked after 5 failed attempts for this booking number.',
      mm: 'ဤ booking နံပါတ်အတွက် ၅ ကြိမ် မှားယွင်းသဖြင့် ရှာဖွေမှု ပိတ်ထားပါသည်။',
      ja: '5回連続で確認に失敗したため、この予約番号の照会はロックされました。'
    },
    MIN_SYSTEM_ADMINS: {
      en: 'At least 2 active System Admin accounts must remain enabled.',
      mm: 'အသက်ဝင်နေသော System Admin အနည်းဆုံး ၂ ဦး ရှိနေရပါမည်။',
      ja: '有効なSystem Adminを最低2名維持する必要があります。'
    },
    PLAN_RATE_IMMUTABLE: {
      en: 'Past and current month rates are read-only.',
      mm: 'ယခင်နှင့် လက်ရှိလ နှုန်းထားများကို ပြင်ဆင်၍ မရပါ။',
      ja: '過去月・当月の料金レートは変更できません。'
    },
    SLUG_IMMUTABLE: {
      en: 'Issued shop slug cannot be changed.',
      mm: 'ထုတ်ပေးပြီးသား ဆိုင် slug ကို ပြောင်းလဲ၍ မရပါ။',
      ja: '発行済みの店舗スラッグは変更できません。'
    }
  };

  function errorBanner(opts = {}) {
    const { code = 'UNKNOWN_ERROR', message = '', messageMm = '', messageJa = '', requestId = '' } = opts;
    const lang = (typeof I18n !== 'undefined' && I18n.getLang) ? I18n.getLang() : 'en';
    const mapped = ERROR_CODE_MESSAGES[code] || {};
    const text = lang === 'mm'
      ? (messageMm || mapped.mm || message || mapped.en || code)
      : lang === 'ja'
        ? (messageJa || mapped.ja || message || mapped.en || code)
        : (message || mapped.en || code);
    const rid = requestId || makeRequestId();
    const ridLabel = lang === 'mm' ? 'အကူအညီရည်ညွှန်းနံပါတ်' : lang === 'ja' ? 'リクエストID' : 'Request ID';
    return `<div role="alert" style="background:var(--color-error-container,#fef2f2);border:1px solid var(--color-error,#dc2626);border-radius:10px;padding:12px 14px;display:flex;align-items:flex-start;gap:10px;font-family:Inter,sans-serif;font-size:13px;color:var(--color-on-error-container,#7f1d1d);">
      <span style="flex-shrink:0;margin-top:1px;color:var(--color-error,#dc2626);">${icon('alertCircle', 16)}</span>
      <div style="flex:1;min-width:0;">
        <div style="font-weight:600;line-height:1.4;">${text}</div>
        <div style="margin-top:4px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-family:'JetBrains Mono',monospace;font-size:11px;opacity:0.9;">
          <span style="background:rgba(255,255,255,0.7);padding:1px 6px;border-radius:4px;font-weight:700;">${code}</span>
          <span>${ridLabel}: <strong>${rid}</strong></span>
        </div>
      </div>
    </div>`;
  }

  function maskedField(opts = {}) {
    const { value = '***', revealed = false, onReveal = '', label = 'Reveal' } = opts;
    if (revealed) {
      return `<span style="font-family:'JetBrains Mono',monospace;font-size:12.5px;color:var(--color-on-surface,#0f172a);">${value}</span>`;
    }
    return `<span style="display:inline-flex;align-items:center;gap:6px;">
      <span style="font-family:'JetBrains Mono',monospace;font-size:12.5px;color:var(--color-outline,#64748b);letter-spacing:0.04em;">${value}</span>
      ${onReveal ? `<button type="button" class="btn btn-ghost btn-sm" style="height:24px;padding:0 8px;font-size:11px;border:1px solid var(--color-outline-variant,#cbd5e1);" onclick="${String(onReveal).replace(/"/g, '&quot;')}">${icon('eye', 12)} ${label}</button>` : ''}
    </span>`;
  }

  function revealPiiModal(opts = {}) {
    const { title = 'Reveal Masked Personal Data', targetLabel = '', onConfirm = '' } = opts;
    const isMm = typeof I18n !== 'undefined' && I18n.getLang && I18n.getLang() === 'mm';
    const modalId = 'ez-reveal-pii-modal';
    const existing = document.getElementById(modalId);
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="modal-backdrop open" id="${modalId}" style="position:fixed;inset:0;background:rgba(15,23,42,0.5);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;" onclick="if(event.target===this)this.remove();">
      <div class="modal-dialog" style="background:var(--color-surface,#fff);border-radius:16px;max-width:460px;width:100%;padding:24px;box-shadow:0 20px 50px rgba(0,0,0,0.2);border:1px solid var(--color-outline-variant,#e2e8f0);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h3 style="font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px;margin:0;color:var(--color-primary);">${icon('shield', 18)} ${title}</h3>
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('${modalId}').remove();">${icon('x', 16)}</button>
        </div>
        <div style="background:var(--color-warning-container,#fef3c7);border:1px solid #f59e0b;border-radius:8px;padding:8px 12px;font-size:12px;color:#92400e;margin-bottom:12px;">
          ${isMm ? 'ဤဖွင့်ကြည့်မှုကို ရည်ရွယ်ချက်နှင့်အတူ operation_logs တွင် မှတ်တမ်းတင်ပါမည်။' : 'This access will be recorded in the audit log along with your stated reason.'}
        </div>
        ${targetLabel ? `<div style="font-size:12.5px;color:var(--color-on-surface-variant,#475569);margin-bottom:10px;"><strong>${isMm ? 'ဖွင့်ကြည့်မည့်အချက်' : 'Target'}:</strong> ${targetLabel}</div>` : ''}
        <label class="form-label" style="font-size:12.5px;font-weight:600;display:block;margin-bottom:4px;">${isMm ? 'ဖွင့်ကြည့်ရသည့် အကြောင်းရင်း *' : 'Reason for Access *'}</label>
        <textarea id="ez-reveal-pii-reason" class="form-input" rows="2" placeholder="${isMm ? 'ဥပမာ - ဖောက်သည် identity စစ်ဆေးရန်' : 'e.g. Verifying customer identity for booking inquiry'}" style="width:100%;height:auto;padding:8px 10px;margin-bottom:16px;"></textarea>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-ghost" onclick="document.getElementById('${modalId}').remove();">${isMm ? 'ပယ်ဖျက်မည်' : 'Cancel'}</button>
          <button type="button" class="btn btn-primary" onclick="const r=(document.getElementById('ez-reveal-pii-reason').value||'').trim();if(!r){Components.toast({type:'error',code:'REASON_REQUIRED',requestId:Components.makeRequestId(),title:'Reason Required',message:'Please state why you need to view this personal data.'});return;}document.getElementById('${modalId}').remove();${String(onConfirm).replace(/"/g, '&quot;')}">${icon('eye', 14)} ${isMm ? 'မှတ်တမ်းတင်ပြီး ဖွင့်ကြည့်မည်' : 'Log & Reveal'}</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(wrap.firstElementChild);
  }

  return {
    icons,
    icon,
    pageHeader,
    kpiCard,
    statusBadge,
    dataTable,
    customSelect,
    datePicker,
    setDatePickerValue,
    setDatePickerMin,
    setDatePickerMax,
    confirmModal,
    toast,
    errorBanner,
    maskedField,
    revealPiiModal,
    makeRequestId,
  };
})();
window.Components = Components;

function showToast(type, title, message, meta) {
  Components.toast({ type, title, message, ...(meta || {}) });
}
window.showToast = showToast;

function renderBadge(status) {
  return Components.statusBadge(status);
}
window.renderBadge = renderBadge;

function formatDate(iso) {
  return typeof MockData !== 'undefined' && MockData.formatDate ? MockData.formatDate(iso) : String(iso || '—');
}
window.formatDate = formatDate;
