/* ============================================================
   EzBookNow Screen AD-03 — Operator Account Management (formerly AD-15)
   Fully aligned with prototype/DESIGN.md & AD-18 standard (Components.icon())
   - Colors: Deep Navy, Vibrant Lime CTAs, Crisp Off-white (100% semantic var(--ez-*) tokens)
   - Glassmorphism: Backdrop blur (16px), 1px solid white 10% opacity top/left border
   - High Contrast CTA: Deep Navy text/icons on Vibrant Lime Green buttons
   - Typography: Outfit (Headlines & Display Numbers), Inter (Body, Labels & Controls)
   - Corner Radii: 12px Containers, 8px Buttons/Inputs, 9999px Status Chips/Badges
   ============================================================ */

const ScreenAD03 = (() => {
  // Initial admin users list matching admin_users table specification (DB §3.25)
  let adminUsersList = [
    {
      id: 'adm-001',
      name: 'Ko Aung',
      email: 'superadmin@ezbooknow.com',
      role: 'system_admin',
      ip_whitelist: ['103.25.12.84', '192.168.1.100'],
      two_fa_status: 'enabled', // 'enabled' | 'pending'
      is_active: true,
      preferred_lang: 'en', // 'en' | 'my' | 'ja' (DB §3.25, BD §3.35 ③)
      lastLogin: new Date(Date.now() - 15 * 60000).toISOString(),
      createdAt: '2026-01-01'
    },
    {
      id: 'adm-002',
      name: 'Kyaw Kyaw',
      email: 'kyawkyaw@ezbooknow.com',
      role: 'operator',
      ip_whitelist: ['103.25.12.84'],
      two_fa_status: 'enabled',
      is_active: true,
      preferred_lang: 'en',
      lastLogin: new Date(Date.now() - 120 * 60000).toISOString(),
      createdAt: '2026-02-15'
    },
    {
      id: 'adm-003',
      name: 'Su Su Hlaing',
      email: 'susu@ezbooknow.com',
      role: 'operator',
      ip_whitelist: ['103.25.12.84', '172.16.0.0/16'],
      two_fa_status: 'pending', // 2FA Pending setup
      is_active: true,
      preferred_lang: 'my',
      lastLogin: new Date(Date.now() - 1440 * 60000).toISOString(),
      createdAt: '2026-05-10'
    },
    {
      id: 'adm-004',
      name: 'Mg Mg',
      email: 'mgmg@ezbooknow.com',
      role: 'operator',
      ip_whitelist: ['192.168.1.120'],
      two_fa_status: 'enabled',
      is_active: false, // Suspended (is_active = FALSE)
      preferred_lang: 'en',
      lastLogin: new Date(Date.now() - 43200 * 60000).toISOString(),
      createdAt: '2026-03-20'
    },
    {
      id: 'adm-005',
      name: 'Htet Aung',
      email: 'htetaung@ezbooknow.com',
      role: 'system_admin',
      ip_whitelist: ['103.25.12.84'],
      two_fa_status: 'enabled',
      is_active: true,
      preferred_lang: 'my',
      lastLogin: new Date(Date.now() - 45 * 60000).toISOString(),
      createdAt: '2026-01-18'
    }
  ];

  // Search Filter State - Initial baseline empty filter (Aligned with AD-05)
  let filterState = {
    searchQuery: '',
    role: 'all',
    status: 'all',
    mfa: 'all',
    dateFrom: '',
    dateTo: '',
    createdDate: ''
  };

  // Temp state for modal IP Whitelist tags
  let newIpTags = ['103.25.12.84', '192.168.1.105'];
  let langListenerAttached = false;
  let deepLinkedAdminId = '';

  // ── Icon Helper (AD-18 Standard with flex-shrink defense) ──
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      const svg = Components.icon(name, size);
      if (svg) {
        return svg.replace('<svg ', '<svg style="flex-shrink:0; display:inline-block; vertical-align:middle;" ');
      }
    }
    return '';
  }

  function renderStatusBadge(variant, iconName, label, extraClass = '') {
    const cls = extraClass ? `badge badge--${variant} ${extraClass}` : `badge badge--${variant}`;
    return `<span class="${cls}">${getIcon(iconName, 12)} ${label}</span>`;
  }

  function findAdminIndex(idOrIdx) {
    if (typeof idOrIdx === 'number') return idOrIdx;
    return adminUsersList.findIndex(a => a.id === idOrIdx);
  }

  // Live filter handlers (Instant Live Filtering matching AD-05)
  function setSearch(val) {
    filterState.searchQuery = val || '';
    applyTableFilter();
  }

  function setRoleFilter(val) {
    filterState.role = val || 'all';
    applyTableFilter();
  }

  function setStatusFilter(val) {
    filterState.status = val || 'all';
    applyTableFilter();
  }

  function setMfaFilter(val) {
    filterState.mfa = val || 'all';
    applyTableFilter();
  }

  function onDateFromChange(val) {
    filterState.dateFrom = val || '';
    if (filterState.dateFrom && filterState.dateTo && filterState.dateFrom > filterState.dateTo) {
      filterState.dateTo = filterState.dateFrom;
      if (typeof Components !== 'undefined' && typeof Components.setDatePickerValue === 'function') {
        Components.setDatePickerValue('ad03-created-date-to', filterState.dateTo);
      }
    }
    if (typeof Components !== 'undefined') {
      if (typeof Components.setDatePickerMin === 'function') {
        Components.setDatePickerMin('ad03-created-date-to', filterState.dateFrom || '');
      }
      if (typeof Components.setDatePickerMax === 'function') {
        Components.setDatePickerMax('ad03-created-date-from', filterState.dateTo || '');
      }
    }
    applyTableFilter();
  }

  function onDateToChange(val) {
    filterState.dateTo = val || '';
    if (filterState.dateFrom && filterState.dateTo && filterState.dateFrom > filterState.dateTo) {
      filterState.dateFrom = filterState.dateTo;
      if (typeof Components !== 'undefined' && typeof Components.setDatePickerValue === 'function') {
        Components.setDatePickerValue('ad03-created-date-from', filterState.dateFrom);
      }
    }
    if (typeof Components !== 'undefined') {
      if (typeof Components.setDatePickerMax === 'function') {
        Components.setDatePickerMax('ad03-created-date-from', filterState.dateTo || '');
      }
      if (typeof Components.setDatePickerMin === 'function') {
        Components.setDatePickerMin('ad03-created-date-to', filterState.dateFrom || '');
      }
    }
    applyTableFilter();
  }

  function triggerSearch() {
    const searchInput = document.getElementById('ad03-search-input') || document.getElementById('ad15-search-input');
    const roleSelect = document.getElementById('ad03-role-filter') || document.getElementById('ad03-role-select') || document.getElementById('ad15-role-select');
    const statusSelect = document.getElementById('ad03-status-filter') || document.getElementById('ad03-status-select') || document.getElementById('ad15-status-select');
    const mfaSelect = document.getElementById('ad03-mfa-filter') || document.getElementById('ad03-mfa-select') || document.getElementById('ad15-mfa-select');
    const dateFromInput = document.getElementById('ad03-created-date-from');
    const dateToInput = document.getElementById('ad03-created-date-to');

    filterState.searchQuery = searchInput ? searchInput.value : '';
    filterState.role = roleSelect ? roleSelect.value : 'all';
    filterState.status = statusSelect ? statusSelect.value : 'all';
    filterState.mfa = mfaSelect ? mfaSelect.value : 'all';
    filterState.dateFrom = dateFromInput ? dateFromInput.value : '';
    filterState.dateTo = dateToInput ? dateToInput.value : '';

    applyTableFilter();
  }

  function resetFilters() {
    filterState = {
      searchQuery: '',
      role: 'all',
      status: 'all',
      mfa: 'all',
      dateFrom: '',
      dateTo: '',
      createdDate: ''
    };
    render();
    if (typeof showToast === 'function') {
      showToast('info', 'Filters Reset', 'Search filters restored to default.');
    }
  }

  function getFilteredUsers() {
    return adminUsersList.filter(adm => {
      // 1. Search Query (Name, Email, or ID)
      if (filterState.searchQuery) {
        const q = filterState.searchQuery.toLowerCase().trim();
        const matchName = (adm.name || '').toLowerCase().includes(q);
        const matchEmail = (adm.email || '').toLowerCase().includes(q);
        const matchId = (adm.id || '').toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchId) return false;
      }
      // 2. Role Filter
      if (filterState.role && filterState.role !== 'all') {
        if (adm.role !== filterState.role) return false;
      }
      // 3. Status Filter ('active' excludes pending password/2FA setup, 'pending', 'suspended')
      if (filterState.status && filterState.status !== 'all') {
        if (filterState.status === 'active' && (!adm.is_active || adm.two_fa_status === 'pending')) return false;
        if (filterState.status === 'pending' && (!adm.is_active || adm.two_fa_status !== 'pending')) return false;
        if (filterState.status === 'suspended' && adm.is_active) return false;
      }
      // 4. MFA Filter ('enabled' vs 'pending')
      if (filterState.mfa && filterState.mfa !== 'all') {
        if (adm.two_fa_status !== filterState.mfa) return false;
      }
      // 5. Created Range Date Filter (From ~ To matching AD-05)
      if (filterState.dateFrom) {
        if ((adm.createdAt || '') < filterState.dateFrom) return false;
      }
      if (filterState.dateTo) {
        if ((adm.createdAt || '') > filterState.dateTo) return false;
      }
      if (filterState.createdDate) {
        if (!(adm.createdAt || '').startsWith(filterState.createdDate)) return false;
      }
      return true;
    });
  }

  function applyTableFilter() {
    closeRowActionMenu();
    const tbody = document.querySelector('.ad03-card tbody') || document.querySelector('.ad03-card-container tbody') || document.querySelector('.ad15-card-container tbody');
    const countEl = document.querySelector('.ad03-table-count');
    const resetBtnContainer = document.querySelector('.ad03-reset-btn-container');

    if (!tbody) {
      render();
      return;
    }
    const filteredUsers = getFilteredUsers();
    tbody.innerHTML = buildTableRowsHtml(filteredUsers);

    if (countEl) {
      const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
      countEl.innerHTML = (lang === 'mm' ? 'ပြသနေသည်' : 'Showing') + ` <strong>${filteredUsers.length}</strong> / ${adminUsersList.length} ` + (lang === 'mm' ? 'ဦး' : 'operators');
    }

    if (resetBtnContainer) {
      const hasActive = Boolean(
        filterState.searchQuery.trim() ||
        (filterState.role && filterState.role !== 'all') ||
        (filterState.status && filterState.status !== 'all') ||
        (filterState.mfa && filterState.mfa !== 'all') ||
        filterState.dateFrom ||
        filterState.dateTo ||
        filterState.createdDate
      );
      const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
      resetBtnContainer.innerHTML = hasActive ? `
        <button type="button" class="ad03-action-btn" onclick="ScreenAD03.resetFilters()" style="height:36px; padding:0 12px; border-radius:8px; border:1px solid var(--color-outline-variant, #e2e8f0); background:var(--color-surface, #ffffff); color:var(--color-on-surface-variant, #475569); font-size:12px; font-weight:600; font-family:'Inter',sans-serif; display:inline-flex; align-items:center; gap:6px; cursor:pointer; transition:all 0.15s ease;" title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
          ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
        </button>
      ` : '';
    }
  }

  function logAuditEvent(actionType, target, details) {
    if (typeof MockData !== 'undefined' && MockData.auditLogs) {
      MockData.auditLogs.unshift({
        id: 'log-' + Date.now(),
        operator: 'Ko Aung',
        type: actionType,
        target_type: 'admin_users',
        target: target,
        details: details,
        timestamp: new Date().toISOString()
      });
    }
  }

  // IP Chips/Tags inside Modal (Fully Rounded Pill Shape)
  function renderIpTagsContainer() {
    const container = document.getElementById('ip-tags-container');
    if (!container) return;

    const tagsHtml = newIpTags.map((ip, idx) => `
      <span style="font-size:12px; font-family:monospace; font-weight:700; background:var(--ez-primary-container, var(--color-primary-container)); color:var(--ez-primary, var(--color-primary)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:4px 12px; border-radius:9999px; display:inline-flex; align-items:center; gap:6px;">
        ${ip}
        <span style="cursor:pointer; font-size:12px; color:var(--ez-error, var(--color-error)); display:inline-flex; align-items:center;" onclick="ScreenAD03.removeIpTag(${idx})">${getIcon('x', 12)}</span>
      </span>
    `).join('');

    const inputHtml = `
      <div style="display:flex; gap:6px; align-items:center; flex-grow:1; min-width:200px;">
        <input type="text" id="ip-tag-input" placeholder="+ Add IP (e.g. 192.168.1.100)"
               style="border:none; outline:none; font-size:12px; font-family:monospace; width:100%; padding:4px; background:transparent; color:var(--ez-text, var(--color-on-surface));"
               onkeydown="ScreenAD03.handleIpTagInput(event)">
        <button type="button" style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-primary, var(--color-primary)); color:var(--ez-surface, var(--color-surface)); border:none; border-radius:8px; padding:6px 12px; cursor:pointer; display:inline-flex; align-items:center; gap:4px;" onclick="ScreenAD03.addIpTagFromInput()">
          ${getIcon('plus', 12)} Add
        </button>
      </div>
    `;

    container.innerHTML = tagsHtml + inputHtml;
  }

  function handleIpTagInput(e) {
    if (e && (e.key === 'Enter' || e.key === ',')) {
      if (e.preventDefault) e.preventDefault();
      addIpTagFromInput();
    }
  }

  function addIpTagFromInput() {
    const inputEl = document.getElementById('ip-tag-input');
    if (!inputEl) return;
    const val = inputEl.value.trim().replace(/,/g, '');
    if (val) {
      if (!newIpTags.includes(val)) {
        newIpTags.push(val);
        renderIpTagsContainer();
      } else {
        showToast('info', 'Duplicate IP', 'This IP address is already added.');
      }
    }
  }

  function removeIpTag(idx) {
    newIpTags.splice(idx, 1);
    renderIpTagsContainer();
  }

  // ── Floating Row Actions Menu (Consolidated ⋮ Dropdown) ──
  let activeActionMenuAdminId = null;
  let actionListenersAttached = false;

  function closeRowActionMenu() {
    const existing = document.getElementById('ad03-floating-action-menu');
    if (existing) existing.remove();
    activeActionMenuAdminId = null;
  }

  function attachActionListeners() {
    if (actionListenersAttached) return;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#ad03-floating-action-menu') && !e.target.closest('.ad03-action-trigger')) {
        closeRowActionMenu();
      }
    });
    window.addEventListener('resize', closeRowActionMenu);
    window.addEventListener('scroll', closeRowActionMenu, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeRowActionMenu();
    });
    actionListenersAttached = true;
  }

  function toggleRowActionMenu(adminId, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (activeActionMenuAdminId === adminId) {
      closeRowActionMenu();
      return;
    }

    closeRowActionMenu();

    const idx = findAdminIndex(adminId);
    const adm = adminUsersList[idx];
    if (!adm) return;

    const triggerBtn = (event && event.currentTarget)
      ? event.currentTarget
      : (document.getElementById(`ad03-action-trigger-${adminId}`) || document.getElementById(`ad03-action-trigger-mobile-${adminId}`));
    if (!triggerBtn) return;

    activeActionMenuAdminId = adminId;
    const rect = triggerBtn.getBoundingClientRect();
    const isSelf = adm.id === 'adm-001';

    const menuEl = document.createElement('div');
    menuEl.id = 'ad03-floating-action-menu';
    menuEl.setAttribute('role', 'menu');
    menuEl.style.cssText = `
      position: fixed;
      z-index: 10000;
      background: var(--ez-surface, var(--color-surface));
      border: 1px solid var(--ez-outline-variant, var(--color-outline-variant));
      border-radius: 10px;
      box-shadow: 0 10px 25px -5px rgba(19, 21, 70, 0.12), 0 8px 10px -6px rgba(19, 21, 70, 0.08);
      min-width: 210px;
      padding: 6px;
      font-family: 'Inter', sans-serif;
      display: flex;
      flex-direction: column;
      gap: 2px;
      animation: modalFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    const menuEstimatedHeight = isSelf ? 170 : 220;
    const fitsBelow = (rect.bottom + menuEstimatedHeight + 10) <= window.innerHeight;
    if (fitsBelow) {
      menuEl.style.top = `${rect.bottom + 6}px`;
    } else {
      menuEl.style.top = `${Math.max(10, rect.top - menuEstimatedHeight - 6)}px`;
    }

    const rightOffset = Math.max(10, window.innerWidth - rect.right);
    menuEl.style.right = `${rightOffset}px`;

    const createMenuItem = ({ icon, label, onClick, isDestructive = false, isDisabled = false, disabledTooltip = '' }) => {
      const hoverBg = isDestructive ? 'var(--ez-error-container, var(--color-error-container))' : 'var(--ez-surface-container, var(--color-surface-container))';
      const textColor = isDisabled ? 'var(--ez-outline, var(--color-outline))' : isDestructive ? 'var(--ez-error, var(--color-error))' : 'var(--ez-text, var(--color-on-surface))';
      const mouseEvents = !isDisabled ? `onmouseover="this.style.background='${hoverBg}';" onmouseout="this.style.background='transparent';"` : '';
      const clickHandler = !isDisabled ? `onclick="ScreenAD03.closeRowActionMenu(); ${onClick};"` : '';
      const disabledAttrs = isDisabled ? `disabled title="${disabledTooltip}"` : '';

      return `
        <button type="button" role="menuitem"
                class="ad03-menu-item"
                ${disabledAttrs}
                style="width:100%; border:none; background:transparent; display:flex; align-items:center; gap:8px; padding:8px 12px; border-radius:6px; font-size:12.5px; font-weight:500; font-family:'Inter',sans-serif; text-align:left; cursor:${isDisabled ? 'not-allowed' : 'pointer'}; color:${textColor}; opacity:${isDisabled ? '0.6' : '1'}; transition:background 0.12s ease;"
                ${mouseEvents}
                ${clickHandler}>
          ${getIcon(icon, 15)}
          <span style="flex:1;">${label}</span>
        </button>
      `;
    };

    let itemsHtml = '';

    // 1. Change Role
    if (isSelf) {
      itemsHtml += createMenuItem({
        icon: 'shield',
        label: I18n.t('operator_btn_change_role') || 'Change Role',
        isDisabled: true,
        disabledTooltip: I18n.t('operator_role_cant_demote_self') || 'You cannot change your own role.'
      });
    } else {
      itemsHtml += createMenuItem({
        icon: 'shield',
        label: I18n.t('operator_btn_change_role') || 'Change Role',
        onClick: `ScreenAD03.showEditRoleModal('${adm.id}')`
      });
    }

    // 2. Edit Allowed IPs
    itemsHtml += createMenuItem({
      icon: 'globe',
      label: I18n.t('operator_btn_edit_ip_menu') || 'Edit Allowed IPs',
      onClick: `ScreenAD03.showEditIpModal('${adm.id}')`
    });

    // 3. Force Logout
    itemsHtml += createMenuItem({
      icon: 'logout',
      label: I18n.t('operator_btn_force_logout') || 'Force Logout',
      onClick: `ScreenAD03.forceLogoutSessions('${adm.id}', '${adm.name.replace(/'/g, "\\'")}')`
    });

    // 4. Role/User specific actions
    if (isSelf) {
      itemsHtml += createMenuItem({
        icon: 'globe',
        label: `${I18n.t('operator_btn_lang_menu') || 'Language Settings'} (${(adm.preferred_lang || 'en').toUpperCase()})`,
        onClick: `ScreenAD03.showLanguageModal('${adm.id}')`
      });
    } else {
      itemsHtml += createMenuItem({
        icon: adm.is_active ? 'x' : 'check',
        label: adm.is_active ? (I18n.t('operator_btn_suspend') || 'Suspend Account') : (I18n.t('operator_btn_activate') || 'Activate Account'),
        onClick: `ScreenAD03.confirmToggleAccountStatus('${adm.id}')`
      });

      // Divider before destructive action
      itemsHtml += `<div style="height:1px; background:var(--ez-outline-variant, var(--color-outline-variant)); margin:4px 0;"></div>`;

      // 5. Delete Account
      itemsHtml += createMenuItem({
        icon: 'trash',
        label: I18n.t('operator_btn_delete_menu') || 'Delete Account',
        onClick: `ScreenAD03.deleteAdminAccount('${adm.id}')`,
        isDestructive: true
      });
    }

    menuEl.innerHTML = itemsHtml;
    document.body.appendChild(menuEl);
  }

  function buildTableRowsHtml(filteredUsers) {
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    if (!filteredUsers || filteredUsers.length === 0) {
      return `
        <tr>
          <td colspan="7" style="padding:48px 20px; text-align:center;">
            <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
              <span style="color:var(--ez-outline, var(--color-outline)); display:flex;" aria-hidden="true">${getIcon('users', 40)}</span>
              <div style="font-size:16px; color:var(--ez-text, var(--color-on-surface)); font-weight:700; font-family:'Outfit',sans-serif;">
                ${lang === 'mm' ? 'အော်ပရေတာ မတွေ့ပါ' : 'No operator accounts found'}
              </div>
              <div style="font-size:13px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); font-family:'Inter',sans-serif;">
                ${lang === 'mm' ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော အော်ပရေတာများ မရှိပါ။ ရှာဖွေမှုသတ်မှတ်ချက်များကို ပြန်လည်စစ်ဆေးပါ။' : 'No operator accounts match your search. Try adjusting or resetting your search filters.'}
              </div>
              <button type="button" class="ad03-action-btn" style="margin-top:8px; height:36px; padding:0 14px; font-size:12.5px; font-weight:600; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text-secondary, var(--color-on-surface-variant)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; transition:all 0.15s ease;"
                      onmouseover="this.style.background='var(--ez-surface-container, var(--color-surface-container))';" onmouseout="this.style.background='var(--ez-surface, var(--color-surface))';"
                      onclick="ScreenAD03.resetFilters()">
                ${getIcon('refresh', 14)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : (I18n.t('operator_btn_reset') || 'Reset')}
              </button>
            </div>
          </td>
        </tr>
      `;
    }

    return filteredUsers.map((adm) => {
      const isSystemAdmin = adm.role === 'system_admin';
      const isSelf = adm.id === 'adm-001';

      // Mini Chips/Tags for IP Whitelist (Pill-shaped 9999px radius per DESIGN.md)
      const ipChipsHtml = (adm.ip_whitelist || []).map(ip => `
        <span style="font-size:11px; font-family:monospace; font-weight:600; background:var(--ez-surface-container-low, var(--color-surface-container-low)); color:var(--ez-primary, var(--color-primary)); padding:3px 10px; border-radius:9999px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); display:inline-block; margin:2px;">
          ${ip}
        </span>
      `).join('');

      // Read-Only 2FA Status Indicator Badge (Unified .badge Pill)
      const twoFaBadge = adm.two_fa_status === 'enabled'
        ? renderStatusBadge('info', 'shieldCheck', lang === 'mm' ? 'ဖွင့်ထားသည်' : 'Enabled', 'ad03-cell-nowrap')
        : renderStatusBadge('warning', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending', 'ad03-cell-nowrap');

      // Read-Only Status Badge (Pending password/2FA setup is excluded from Active per r262)
      const activeBadge = !adm.is_active
        ? renderStatusBadge('warning', 'alertCircle', lang === 'mm' ? 'ဆိုင်းငံ့' : 'Suspended', 'ad03-cell-nowrap')
        : adm.two_fa_status === 'pending'
          ? renderStatusBadge('info', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending', 'ad03-cell-nowrap')
          : renderStatusBadge('success', 'check', lang === 'mm' ? 'အသက်ဝင်' : 'Active', 'ad03-cell-nowrap');

      // Role (Plain text per UI standard)
      const roleText = isSystemAdmin
        ? (lang === 'mm' ? 'စနစ်စီမံခန့်ခွဲသူ' : 'System Admin')
        : (lang === 'mm' ? 'အော်ပရေတာ' : 'Operator');

      const isDeepLinked = deepLinkedAdminId === adm.id;
      return `
        <tr class="ad03-table-row" data-admin-id="${adm.id}" style="${isDeepLinked ? 'background:var(--ez-primary-container, var(--color-primary-container)); outline:2px solid var(--ez-primary, var(--color-primary)); outline-offset:-2px;' : ''}">
          <td style="padding:14px 16px; white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:8px; white-space:nowrap;">
              <span style="font-weight:700; font-family:'Outfit',sans-serif; color:var(--ez-text, var(--color-on-surface)); font-size:14.5px; white-space:nowrap;">${adm.name}</span>
              <span style="font-size:11px; font-family:monospace; color:var(--ez-outline, var(--color-outline));">(${adm.id})</span>
              ${isSelf ? `<span style="font-size:11px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-primary-container, var(--color-primary-container)); color:var(--ez-primary, var(--color-primary)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:2px 8px; border-radius:9999px; white-space:nowrap;">${I18n.t('operator_you_badge') || '(You)'}</span>` : ''}
            </div>
          </td>
          <td style="padding:14px 16px; font-size:13.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); font-family:'Inter',sans-serif;">
            ${adm.email}
          </td>
          <td class="ad03-cell-nowrap" style="padding:14px 12px; font-size:13.5px; font-weight:500; font-family:'Inter',sans-serif; color:var(--ez-text, var(--color-on-surface));">
            ${roleText}
          </td>
          <td style="padding:14px 12px; max-width:220px;">
            ${ipChipsHtml}
          </td>
          <td class="ad03-cell-nowrap" style="padding:14px 12px;">
            ${twoFaBadge}
          </td>
          <td class="ad03-cell-nowrap" style="padding:14px 12px;">
            ${activeBadge}
          </td>
          
          <!-- Actions Column (Compact Actions Menu: Single ⋮ Trigger) -->
          <td class="ad03-cell-nowrap" style="padding:14px 12px; text-align:center; width:60px; min-width:60px;">
            <button type="button" class="ad03-action-trigger"
                    id="ad03-action-trigger-${adm.id}"
                    aria-label="${I18n.t('operator_action_menu') || 'Actions'}"
                    style="height:32px; width:32px; min-width:32px; font-size:12px; font-weight:600; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; padding:0; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; transition:all 0.15s ease;"
                    onmouseover="this.style.background='var(--ez-surface-container, var(--color-surface-container))';this.style.borderColor='var(--ez-primary, var(--color-primary))';"
                    onmouseout="this.style.background='var(--ez-surface, var(--color-surface))';this.style.borderColor='var(--ez-outline-variant, var(--color-outline-variant))';"
                    onclick="ScreenAD03.toggleRowActionMenu('${adm.id}', event)"
                    title="${I18n.t('operator_action_menu') || 'Actions'}">
              ${getIcon('moreVertical', 16)}
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function buildMobileCardsHtml(filteredUsers) {
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    if (!filteredUsers || filteredUsers.length === 0) {
      return `
        <div class="card p-6 text-center" style="background:var(--ez-surface, var(--color-surface)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:12px; padding:36px 16px; font-family:'Inter',sans-serif;">
          <div style="margin-bottom:10px; display:flex; justify-content:center;">${getIcon('search', 32)}</div>
          <div style="font-weight:700; font-family:'Outfit',sans-serif; font-size:15px; color:var(--ez-text, var(--color-on-surface));">${lang === 'mm' ? 'အော်ပရေတာ မတွေ့ပါ' : 'No operator accounts found'}</div>
          <div style="font-size:12.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:4px;">${lang === 'mm' ? 'ရှာဖွေမှုသတ်မှတ်ချက်များကို ပြန်လည်စစ်ဆေးပါ။' : 'Try adjusting or resetting your search filters.'}</div>
          <button type="button" class="btn btn-sm" style="margin-top:14px; font-size:12px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-primary, var(--color-primary)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; padding:6px 14px; cursor:pointer; display:inline-flex; align-items:center; gap:6px;"
                  onclick="ScreenAD03.resetFilters()">
            ${getIcon('refresh', 14)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : (I18n.t('operator_btn_reset') || 'Reset')}
          </button>
        </div>
      `;
    }

    return filteredUsers.map((adm) => {
      const isSystemAdmin = adm.role === 'system_admin';
      const isSelf = adm.id === 'adm-001';

      // IP Whitelist Chips
      const ipChipsHtml = (adm.ip_whitelist && adm.ip_whitelist.length > 0)
        ? (adm.ip_whitelist || []).map(ip => `
            <span style="font-size:11px; font-family:monospace; font-weight:600; background:var(--ez-surface-container-low, var(--color-surface-container-low)); color:var(--ez-primary, var(--color-primary)); padding:3px 8px; border-radius:9999px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); display:inline-block; margin:2px;">
              ${ip}
            </span>
          `).join('')
        : `<span style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); font-style:italic;">${lang === 'mm' ? 'မရှိပါ' : 'None'}</span>`;

      // Read-Only 2FA Status Indicator Badge (Unified .badge Pill)
      const twoFaBadge = adm.two_fa_status === 'enabled'
        ? renderStatusBadge('info', 'shieldCheck', lang === 'mm' ? 'ဖွင့်ထားသည်' : 'Enabled')
        : renderStatusBadge('warning', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending');

      // Read-Only Status Badge (Pending password/2FA setup is excluded from Active per r262)
      const activeBadge = !adm.is_active
        ? renderStatusBadge('warning', 'alertCircle', lang === 'mm' ? 'ဆိုင်းငံ့' : 'Suspended')
        : adm.two_fa_status === 'pending'
          ? renderStatusBadge('info', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending')
          : renderStatusBadge('success', 'check', lang === 'mm' ? 'အသက်ဝင်' : 'Active');

      // Role (Plain text per UI standard)
      const roleText = isSystemAdmin
        ? (lang === 'mm' ? 'စနစ်စီမံခန့်ခွဲသူ' : 'System Admin')
        : (lang === 'mm' ? 'အော်ပရေတာ' : 'Operator');

      return `
        <div class="ad03-operator-card" style="background:var(--ez-surface, var(--color-surface)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:12px; padding:16px; box-shadow:0 2px 8px rgba(19,21,70,0.04); font-family:'Inter',sans-serif;">
          <!-- Card Header: Name + Status Badge + Actions Kebab -->
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:12px;">
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span style="font-weight:700; font-family:'Outfit',sans-serif; font-size:15.5px; color:var(--ez-text, var(--color-on-surface));">${adm.name}</span>
                ${isSelf ? `
                  <span style="font-size:10.5px; font-weight:700; background:var(--ez-primary-container, var(--color-primary-container)); color:var(--ez-primary, var(--color-primary)); border:1px solid var(--ez-primary, var(--color-primary)); padding:1px 6px; border-radius:9999px;">
                    ${lang === 'mm' ? '(သင်)' : '(You)'}
                  </span>
                ` : ''}
              </div>
              <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:2px; word-break:break-all;">
                ${adm.email}
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
              ${activeBadge}
              <button type="button" class="btn btn-sm ad03-action-trigger"
                      id="ad03-action-trigger-mobile-${adm.id}"
                      aria-label="${I18n.t('operator_action_menu') || 'Actions'}"
                      style="height:32px; width:32px; min-width:32px; font-size:12px; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; padding:0; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; transition:all 0.15s ease;"
                      onmouseover="this.style.background='var(--ez-surface-container, var(--color-surface-container))';this.style.borderColor='var(--ez-primary, var(--color-primary))';"
                      onmouseout="this.style.background='var(--ez-surface, var(--color-surface))';this.style.borderColor='var(--ez-outline-variant, var(--color-outline-variant))';"
                      onclick="ScreenAD03.toggleRowActionMenu('${adm.id}', event)"
                      title="${I18n.t('operator_action_menu') || 'Actions'}">
                ${getIcon('moreVertical', 16)}
              </button>
            </div>
          </div>

          <!-- Key-Value Details (Role & 2FA Status) -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px; font-size:12px; background:var(--ez-surface-container-lowest, var(--color-surface-container-lowest)); padding:10px 12px; border-radius:8px; border:1px solid var(--ez-surface-container, var(--color-surface-container));">
            <div>
              <div style="font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-bottom:2px;">
                ${I18n.t('operator_col_role')}
              </div>
              <div style="font-weight:600; color:var(--ez-text, var(--color-on-surface)); font-size:12.5px;">
                ${roleText}
              </div>
            </div>
            <div>
              <div style="font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-bottom:2px;">
                ${I18n.t('operator_col_2fa')}
              </div>
              <div>${twoFaBadge}</div>
            </div>
          </div>

          <!-- Whitelist IPs -->
          <div>
            <div style="font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-bottom:4px;">
              ${I18n.t('operator_col_ip')}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:4px; align-items:center;">
              ${ipChipsHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function render() {
    closeRowActionMenu();
    if (!langListenerAttached) {
      window.addEventListener('langchange', () => {
        if (window.location.hash.includes('/admin/operators')) {
          render();
        }
      });
      langListenerAttached = true;
    }

    const lang = I18n.getLang();
    const routeParams = new URLSearchParams((window.location.hash.split('?')[1] || '').split('#')[0]);
    const routeAdminId = routeParams.get('admin_id');
    if (routeAdminId && adminUsersList.some(admin => admin.id === routeAdminId)) {
      deepLinkedAdminId = routeAdminId;
      filterState.searchQuery = routeAdminId;
    } else {
      deepLinkedAdminId = '';
    }
    const auth = (typeof Router !== 'undefined' && Router.getAuth) ? Router.getAuth() : null;
    const isSuperAdmin = !auth || !auth.role || auth.role === 'super_admin' || auth.role === 'system_admin';

    if (!isSuperAdmin) {
      const forbiddenContent = `
        <div class="card p-8 text-center" style="max-width:540px; margin:48px auto; border-radius:16px; border:1px solid var(--color-outline-variant, #e2e8f0); background:var(--color-surface, #ffffff); box-shadow:0 4px 12px rgba(0,0,0,0.05); font-family:'Inter',sans-serif;">
          <div style="width:64px; height:64px; margin:0 auto 16px; border-radius:50%; background:var(--color-error-container, #fee2e2); display:flex; align-items:center; justify-content:center; color:var(--color-error, #dc2626);">
            ${getIcon('shield', 32)}
          </div>
          <h2 style="font-size:22px; font-weight:700; color:var(--color-primary, #1e293b); margin-bottom:8px; font-family:'Outfit',sans-serif;">
            ${lang === 'mm' ? '၄၀၃ ခွင့်ပြုချက်မရှိပါ — ဝင်ရောက်ခွင့် ပိတ်ပင်ထားသည်' : '403 Forbidden — Access Denied'}
          </h2>
          <p style="font-size:13.5px; color:var(--color-on-surface-variant, #64748b); margin-bottom:20px; line-height:1.6;">
            ${lang === 'mm'
              ? 'အော်ပရေတာ စီမံခန့်ခွဲမှုသည် <strong>System Admin</strong> များသာ ဝင်ရောက်ခွင့်ရှိပါသည်။ Operator လုပ်ပိုင်ခွင့်ဖြင့် ပြင်ဆင်ခွင့် မရှိပါ။'
              : 'Operator Management is strictly restricted to <strong>System Administrator</strong> privileges. Operators cannot manage or mutate admin accounts.'}
          </p>
          <div style="display:flex; justify-content:center; gap:12px;">
            <button class="btn btn-primary btn-sm" onclick="Router.navigate('/admin/dashboard')" style="background:var(--color-primary); color:var(--color-surface); font-weight:700; display:inline-flex; align-items:center; gap:6px; padding:10px 18px; border-radius:8px; border:none; cursor:pointer;">
              ${getIcon('chevronLeft', 14)} ${lang === 'mm' ? 'ဒက်ရှ်ဘုတ်သို့ ပြန်သွားမည်' : 'Return to Dashboard'}
            </button>
          </div>
        </div>
      `;
      App.renderAdminPage('admin', lang === 'mm' ? 'အော်ပရေတာ စီမံခန့်ခွဲမှု' : (I18n.t('sidebar_operators') || 'Operator Management'), forbiddenContent);
      return;
    }

    const totalAdmins = adminUsersList.length;
    const activeAdmins = adminUsersList.filter(a => a.is_active && a.two_fa_status === 'enabled').length;
    const pendingAdmins = adminUsersList.filter(a => a.is_active && a.two_fa_status === 'pending').length;
    const suspendedAdmins = adminUsersList.filter(a => !a.is_active).length;
    const enabled2FA = adminUsersList.filter(a => a.two_fa_status === 'enabled').length;

    const filteredUsers = getFilteredUsers();

    const activeFilterCount = (filterState.searchQuery.trim() ? 1 : 0) +
      (filterState.role && filterState.role !== 'all' ? 1 : 0) +
      (filterState.status && filterState.status !== 'all' ? 1 : 0) +
      (filterState.mfa && filterState.mfa !== 'all' ? 1 : 0) +
      (filterState.dateFrom ? 1 : 0) +
      (filterState.dateTo ? 1 : 0) +
      (filterState.createdDate ? 1 : 0);

    const hasActiveFilters = Boolean(
      filterState.searchQuery.trim() ||
      (filterState.role && filterState.role !== 'all') ||
      (filterState.status && filterState.status !== 'all') ||
      (filterState.mfa && filterState.mfa !== 'all') ||
      filterState.dateFrom ||
      filterState.dateTo ||
      filterState.createdDate
    );

    // 1. Top Summary KPI Cards (Kinetic Glassmorphism: 12px radius, backdrop blur, light top/left glass borders - BD §3.35 ①)
    const summaryCardsHtml = `
      <div class="ad03-kpi-summary-grid grid grid-3 gap-6 mb-8 form-row-responsive" style="grid-template-columns: repeat(3, 1fr); font-family:'Inter', sans-serif;">
        
        <div style="border-radius:12px; padding:20px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); background:rgba(255,255,255,0.7); backdrop-filter:blur(16px); box-shadow:0 2px 8px rgba(19,21,70,0.03);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase;">${I18n.t('operator_kpi_total')}</span>
            <span style="background:rgba(19,21,70,0.06); color:var(--ez-primary, var(--color-primary)); padding:8px; border-radius:12px; display:inline-flex; align-items:center; justify-content:center;">${getIcon('shield', 20)}</span>
          </div>
          <div style="font-family:'Outfit', sans-serif; font-size:24px; font-weight:700; color:var(--ez-text, var(--color-on-surface));">${totalAdmins} ${lang === 'mm' ? 'ဦး' : 'Admins'}</div>
          <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:6px;">
            ${lang === 'mm' ? `စနစ်စီမံခန့်ခွဲသူ: ${adminUsersList.filter(a => a.role === 'system_admin').length} • အော်ပရေတာ: ${adminUsersList.filter(a => a.role === 'operator').length}` : I18n.t('operator_counts_summary', { sysAdmins: adminUsersList.filter(a => a.role === 'system_admin').length, operators: adminUsersList.filter(a => a.role === 'operator').length })}
          </div>
        </div>

        <div style="border-radius:12px; padding:20px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); background:rgba(255,255,255,0.7); backdrop-filter:blur(16px); box-shadow:0 2px 8px rgba(19,21,70,0.03);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase;">${I18n.t('operator_kpi_active')}</span>
            <span style="background:var(--ez-success-container, var(--color-success-container)); color:var(--ez-success, var(--color-success)); padding:8px; border-radius:12px; display:inline-flex; align-items:center; justify-content:center;">${getIcon('check', 20)}</span>
          </div>
          <div style="font-family:'Outfit', sans-serif; font-size:24px; font-weight:700; color:var(--ez-text, var(--color-on-surface));">${activeAdmins} ${lang === 'mm' ? 'ဦး အသက်ဝင်' : 'Active'}</div>
          <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:6px;">
            ${lang === 'mm' ? `အသက်ဝင်: ${activeAdmins} • စောင့်ဆိုင်းဆဲ: ${pendingAdmins} • ဆိုင်းငံ့: ${suspendedAdmins}` : `${activeAdmins} Active • ${pendingAdmins} Pending • ${suspendedAdmins} Suspended`}
          </div>
        </div>

        <div style="border-radius:12px; padding:20px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); background:rgba(255,255,255,0.7); backdrop-filter:blur(16px); box-shadow:0 2px 8px rgba(19,21,70,0.03);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase;">${I18n.t('operator_kpi_2fa')}</span>
            <span style="background:rgba(19,21,70,0.06); color:var(--ez-primary, var(--color-primary)); padding:8px; border-radius:12px; display:inline-flex; align-items:center; justify-content:center;">${getIcon('lock', 20)}</span>
          </div>
          <div style="font-family:'Outfit', sans-serif; font-size:24px; font-weight:700; color:var(--ez-text, var(--color-on-surface));">${enabled2FA} / ${totalAdmins}</div>
          <div style="font-size:12px; color:${enabled2FA === totalAdmins ? 'var(--ez-on-secondary-container, var(--color-on-secondary-container))' : 'var(--ez-error, var(--color-error))'}; font-weight:700; margin-top:6px; display:inline-flex; align-items:center; gap:4px;">
            ${enabled2FA === totalAdmins ? `${getIcon('check', 12)} ${I18n.t('operator_2fa_all_enabled')}` : `${getIcon('alertCircle', 12)} ${I18n.t('operator_2fa_pending_count', { count: totalAdmins - enabled2FA })}`}
          </div>
        </div>

      </div>
    `;

    // 2. Horizontal Filter Bar (Aligned with AD-05)
    const searchFilterHtml = `
      <div class="ad03-filter-container">
        <div class="ad03-filter-row">
          <!-- Search Input -->
          <div style="position:relative; width:240px; flex-shrink:0;">
            <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--ez-outline, var(--color-outline)); display:flex; pointer-events:none;" aria-hidden="true">${getIcon('search', 15)}</span>
            <input type="text" id="ad03-search-input" class="form-input"
                   aria-label="${lang === 'mm' ? 'အော်ပရေတာ ရှာဖွေရန်' : 'Search operators'}"
                   placeholder="${lang === 'mm' ? 'အမည်၊ အီးမေးလ်၊ ID...' : (I18n.t('operator_search_placeholder') || 'Search name, email, or ID...')}"
                   value="${filterState.searchQuery}"
                   oninput="ScreenAD03.setSearch(this.value)"
                   style="width:100%; box-sizing:border-box; padding-left:36px; padding-right:12px; height:36px; font-size:13px; font-family:'Inter',sans-serif; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); outline:none;">
          </div>

          <!-- Role Filter -->
          <div style="display:flex; align-items:center;">
            ${Components.customSelect({
              id: 'ad03-role-filter',
              value: filterState.role || 'all',
              size: 'sm',
              options: [
                { value: 'all', label: lang === 'mm' ? 'တာဝန် အားလုံး' : (I18n.t('operator_filter_role_all') || 'All Roles') },
                { value: 'system_admin', label: lang === 'mm' ? 'စနစ်စီမံခန့်ခွဲသူ' : 'System Admin' },
                { value: 'operator', label: lang === 'mm' ? 'အော်ပရေတာ' : 'Operator' }
              ],
              onChange: 'ScreenAD03.setRoleFilter(value)'
            })}
          </div>

          <!-- Status Filter -->
          <div style="display:flex; align-items:center;">
            ${Components.customSelect({
              id: 'ad03-status-filter',
              value: filterState.status || 'all',
              size: 'sm',
              options: [
                { value: 'all', label: lang === 'mm' ? 'အခြေအနေ အားလုံး' : (I18n.t('operator_filter_status_all') || 'All Status') },
                { value: 'active', label: lang === 'mm' ? 'အသက်ဝင်' : (I18n.t('operator_filter_status_active') || 'Active') },
                { value: 'pending', label: lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending' },
                { value: 'suspended', label: lang === 'mm' ? 'ဆိုင်းငံ့' : (I18n.t('operator_filter_status_suspended') || 'Suspended') }
              ],
              onChange: 'ScreenAD03.setStatusFilter(value)'
            })}
          </div>

          <!-- MFA Filter -->
          <div style="display:flex; align-items:center;">
            ${Components.customSelect({
              id: 'ad03-mfa-filter',
              value: filterState.mfa || 'all',
              size: 'sm',
              options: [
                { value: 'all', label: lang === 'mm' ? '2FA အားလုံး' : (I18n.t('operator_filter_mfa_all') || 'All 2FA') },
                { value: 'enabled', label: lang === 'mm' ? 'ဖွင့်ထားသည်' : (I18n.t('operator_filter_mfa_enabled') || '2FA Enabled') },
                { value: 'pending', label: lang === 'mm' ? 'မသတ်မှတ်ရသေး' : (I18n.t('operator_filter_mfa_pending') || '2FA Pending') }
              ],
              onChange: 'ScreenAD03.setMfaFilter(value)'
            })}
          </div>

          <!-- Creation Date Range (From ~ To) -->
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <div style="width:140px;">
              ${Components.datePicker({
                id: 'ad03-created-date-from',
                name: 'createdDateFrom',
                value: filterState.dateFrom || '',
                max: filterState.dateTo || '',
                presetType: 'past',
                placeholder: lang === 'mm' ? 'စတင်ရက်' : 'From Date',
                onChange: 'ScreenAD03.onDateFromChange(value)'
              })}
            </div>
            <span style="font-size:13px; font-weight:600; color:var(--ez-outline, var(--color-outline));">~</span>
            <div style="width:140px;">
              ${Components.datePicker({
                id: 'ad03-created-date-to',
                name: 'createdDateTo',
                value: filterState.dateTo || '',
                min: filterState.dateFrom || '',
                presetType: 'past',
                placeholder: lang === 'mm' ? 'ပြီးဆုံးရက်' : 'To Date',
                onChange: 'ScreenAD03.onDateToChange(value)'
              })}
            </div>
          </div>

          <!-- Dynamic Reset Button Container -->
          <div class="ad03-reset-btn-container" style="display:flex; align-items:center;">
            ${hasActiveFilters ? `
              <button type="button" class="ad03-action-btn" onclick="ScreenAD03.resetFilters()" style="height:36px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-text-secondary, var(--color-on-surface-variant)); font-size:12px; font-weight:600; font-family:'Inter',sans-serif; display:inline-flex; align-items:center; gap:6px; cursor:pointer; transition:all 0.15s ease;" title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
                ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    // Toolbar Action Button (Shop Management AD-04 Primary CTA standard: Deep Navy with White text & icon)
    const toolbarActions = `
      <button id="ad03-btn-invite" class="btn btn-sm"
              style="padding:10px 18px; border-radius:8px; border:none; background:var(--color-primary); color:var(--color-surface); font-size:13px; font-weight:700; font-family:'Inter',sans-serif; cursor:pointer; display:inline-flex; align-items:center; gap:8px; box-shadow:0 4px 14px rgba(15,17,66,0.25); transition:all 0.15s ease;"
              onmouseenter="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 18px rgba(15,17,66,0.32)';"
              onmouseleave="this.style.transform='none'; this.style.boxShadow='0 4px 14px rgba(15,17,66,0.25)';"
              onclick="ScreenAD03.showInviteModal()">
        ${getIcon('plus', 15)} ${I18n.t('operator_btn_invite')}
      </button>
    `;

    // 3. Data Table Layout (Aligned with AD-05)
    const tableHtml = `
      <div class="ad03-card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;" role="region" aria-label="${lang === 'mm' ? 'အော်ပရေတာ စာရင်း ဇယား' : 'Operator list table'}">
          <table class="ad03-table">
            <colgroup>
              <col style="width:22%;">
              <col style="width:22%;">
              <col style="width:13%;">
              <col style="width:18%;">
              <col style="width:11%;">
              <col style="width:9%;">
              <col style="width:5%;">
            </colgroup>
            <thead>
              <tr style="background:var(--ez-surface-container-low, var(--color-surface-container-low)); border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant));">
                <th scope="col">${I18n.t('operator_col_user') || (lang === 'mm' ? 'အော်ပရေတာ' : 'Operator')}</th>
                <th scope="col">${I18n.t('operator_col_email') || (lang === 'mm' ? 'အီးမေးလ်' : 'Email')}</th>
                <th scope="col">${I18n.t('operator_col_role') || (lang === 'mm' ? 'တာဝန်' : 'Role')}</th>
                <th scope="col">${I18n.t('operator_col_ip') || (lang === 'mm' ? 'IP ခွင့်ပြုချက်' : 'IP Whitelist')}</th>
                <th scope="col">${I18n.t('operator_col_2fa') || '2FA'}</th>
                <th scope="col">${I18n.t('operator_col_status') || (lang === 'mm' ? 'အခြေအနေ' : 'Status')}</th>
                <th scope="col" style="text-align:center;">${I18n.t('operator_col_actions') || (lang === 'mm' ? 'လုပ်ဆောင်ချက်' : 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              ${buildTableRowsHtml(filteredUsers)}
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Cursor Pagination Controls (matching AD-05) -->
        <div class="ad03-table-footer">
          <div class="ad03-table-count" style="font-size:13px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); font-family:'Inter',sans-serif;">
            ${lang === 'mm' ? 'ပြသနေသည်' : 'Showing'} <strong>${filteredUsers.length}</strong> / ${adminUsersList.length} ${lang === 'mm' ? 'ဦး' : 'operators'}
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button class="ad03-action-btn" aria-label="Previous Page" disabled style="height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-outline, var(--color-outline)); font-size:12px; font-family:'Inter',sans-serif; cursor:not-allowed; display:inline-flex; align-items:center; gap:4px; opacity:0.6;">
              ${getIcon('chevronLeft', 14)} ${lang === 'mm' ? 'ယခင်' : 'Prev'}
            </button>
            <span style="font-size:12.5px; font-weight:600; font-family:'Inter',sans-serif; color:var(--ez-text, var(--color-on-surface));">${lang === 'mm' ? 'စာမျက်နှာ ၁' : 'Page 1'}</span>
            <button class="ad03-action-btn" aria-label="Next Page" disabled style="height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-outline, var(--color-outline)); font-size:12px; font-family:'Inter',sans-serif; cursor:not-allowed; display:inline-flex; align-items:center; gap:4px; opacity:0.6;">
              ${lang === 'mm' ? 'ရှေ့သို့' : 'Next'} ${getIcon('chevronRight', 14)}
            </button>
          </div>
        </div>
      </div>
    `;

    const content = `
      <style>
        .ad03-operators-screen {
          width: 100%;
          padding-bottom: 90px;
        }
        .ad03-filter-container {
          position: sticky;
          top: var(--header-height, 64px);
          z-index: 40;
          padding: 14px 16px;
          margin-bottom: 18px;
          border-radius: 12px;
          border: 1px solid var(--ez-outline-variant, var(--color-outline-variant));
          border-top: 1px solid rgba(255, 255, 255, 0.8);
          border-left: 1px solid rgba(255, 255, 255, 0.8);
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 2px 8px rgba(19, 21, 70, 0.03);
          font-family: 'Inter', sans-serif;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ad03-filter-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .ad03-card {
          position: relative;
          z-index: 1;
          border-radius: 12px;
          border: 1px solid var(--ez-outline-variant, var(--color-outline-variant));
          border-top: 1px solid rgba(255, 255, 255, 0.8);
          border-left: 1px solid rgba(255, 255, 255, 0.8);
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 2px 8px rgba(19, 21, 70, 0.03);
          font-family: 'Inter', sans-serif;
        }
        .ad03-table {
          width: 100%;
          border-collapse: collapse;
          font-family: 'Inter', sans-serif;
        }
        .ad03-table th {
          padding: 12px 16px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--ez-text-secondary, var(--color-on-surface-variant));
          border-bottom: 1px solid var(--ez-outline-variant, var(--color-outline-variant));
          white-space: nowrap;
        }
        .ad03-table td {
          border-bottom: 1px solid var(--ez-outline-variant, var(--color-outline-variant));
          vertical-align: middle;
        }
        .ad03-table-row {
          transition: background 0.15s ease;
        }
        .ad03-table-row:hover {
          background: var(--ez-surface-container-low, var(--color-surface-container-low));
        }
        .ad03-cell-nowrap {
          white-space: nowrap;
        }
        .ad03-table-footer {
          padding: 12px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--ez-outline-variant, var(--color-outline-variant));
          background: var(--ez-surface, var(--color-surface));
          border-bottom-left-radius: 12px;
          border-bottom-right-radius: 12px;
        }
        @media (max-width: 768px) {
          .ad03-filter-container {
            top: var(--mobile-nav-height, 56px);
            padding: 12px 14px;
            margin-bottom: 14px;
          }
          .ad03-kpi-summary-grid {
            display: grid !important;
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 10px !important;
            margin-bottom: 16px !important;
          }
          .ad03-kpi-summary-grid > div {
            padding: 14px 12px !important;
            border-radius: 10px !important;
          }
          .ad03-kpi-summary-grid > div div:nth-child(2) {
            font-size: 18px !important;
            line-height: 1.2 !important;
          }
          .ad03-kpi-summary-grid > div div:nth-child(3) {
            font-size: 11px !important;
            margin-top: 4px !important;
          }
        }
        @media (max-width: 480px) {
          .ad03-kpi-summary-grid {
            display: flex !important;
            flex-direction: row !important;
            gap: 8px !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding-bottom: 4px !important;
            margin-bottom: 14px !important;
          }
          .ad03-kpi-summary-grid::-webkit-scrollbar {
            display: none;
          }
          .ad03-kpi-summary-grid > div {
            flex: 1 0 115px !important;
            min-width: 110px !important;
            padding: 10px 8px !important;
          }
        }
      </style>
      <div class="ad03-operators-screen" style="font-family:'Inter', sans-serif;">
        ${Components.pageHeader(
          I18n.t('operator_mgmt_title'),
          I18n.t('operator_mgmt_subtitle'),
          toolbarActions
        )}

        ${summaryCardsHtml}

        ${searchFilterHtml}

        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_operators'), content);

    attachActionListeners();

    // Natural scrolling with CSS sticky docking handles scroll behavior
    setupChainedScroll();

    // Sync with StateDock if available
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }
  }

  let wheelHandlerAttached = false;

  function setupChainedScroll() {
    // Retained for compatibility; natural scrolling with CSS sticky docking handles scroll behavior
  }

  // Helper: Active System Admin count (must keep >= 2 per r262 AD-03)
  function getActiveSystemAdminCount() {
    return adminUsersList.filter(a => a.role === 'system_admin' && a.is_active && a.two_fa_status === 'enabled').length;
  }

  function wouldViolateMinSysAdmins(adm) {
    return Boolean(adm && adm.role === 'system_admin' && adm.is_active && adm.two_fa_status === 'enabled' && getActiveSystemAdminCount() <= 2);
  }

  function showMinSysAdminBlockedToast(actionLabel) {
    const lang = typeof I18n !== 'undefined' && I18n.getLang ? I18n.getLang() : 'en';
    const msg = lang === 'mm'
      ? `အသက်ဝင်နေသော System Admin အနည်းဆုံး ၂ ဦး ရှိနေရပါမည်။ ဤ ${actionLabel} လုပ်ဆောင်ချက်ကြောင့် ၂ ဦးအောက် လျော့ကျသွားမည်ဖြစ်၍ တားမြစ်ထားပါသည်။`
      : `Cannot ${actionLabel}: at least 2 active System Admin accounts must remain enabled at all times.`;
    if (typeof Components !== 'undefined' && typeof Components.toast === 'function') {
      Components.toast({
        type: 'error',
        code: 'MIN_SYSTEM_ADMINS',
        requestId: Components.makeRequestId ? Components.makeRequestId() : 'req-min-adm',
        title: lang === 'mm' ? 'အနည်းဆုံး Admin ကန့်သတ်ချက်' : 'Minimum 2 System Admins Required',
        message: msg
      });
    } else {
      showToast('error', 'Minimum 2 System Admins Required', msg);
    }
  }

  // Force Logout / Revoke Sessions Function (revokes sessions, keeps account Active)
  function forceLogoutSessions(adminId, adminName) {
    const confirmHtml = Components.confirmModal(
      `${getIcon('alertCircle', 18)} Force Logout Confirmation`,
      `Are you sure you want to terminate all active login sessions for "<strong>${adminName}</strong>"?<br><br>All active browser/device sessions will be revoked immediately. The account status remains <strong>Active</strong>.`,
      `ScreenAD03.executeForceLogout('${adminId}', '${adminName}')`,
      `${getIcon('logout', 14)} Force Logout`,
      true
    );
    const div = document.createElement('div');
    div.innerHTML = confirmHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeForceLogout(adminId, adminName) {
    logAuditEvent('FORCE_LOGOUT_REVOKE_SESSIONS', `admin_users (${adminId})`, `Revoked all active sessions for ${adminName} (account remains Active)`);
    showToast('warning', 'Sessions Terminated', `All active sessions for ${adminName} have been revoked. Account remains Active.`);
    applyTableFilter();
  }

  // Toggle Account Active/Suspended Status with Confirmation Modal (BD §共通仕様 L2302)
  function confirmToggleAccountStatus(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    if (adm.is_active) {
      if (wouldViolateMinSysAdmins(adm)) {
        showMinSysAdminBlockedToast('suspend');
        return;
      }
      const confirmHtml = Components.confirmModal(
        `${getIcon('alertTriangle', 18)} Suspend Administrator`,
        `Are you sure you want to suspend administrator "<strong>${adm.name}</strong>" (${adm.email})?<br><br>Their active sessions will be terminated immediately, and they will not be able to log in until reactivated.`,
        `ScreenAD03.executeToggleAccountStatus('${adm.id}')`,
        `${getIcon('x', 14)} Suspend Account`,
        true
      );
      const div = document.createElement('div');
      div.innerHTML = confirmHtml;
      document.body.appendChild(div.firstElementChild);
    } else {
      executeToggleAccountStatus(adm.id);
    }
  }

  function executeToggleAccountStatus(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (adm) {
      if (adm.is_active && wouldViolateMinSysAdmins(adm)) {
        showMinSysAdminBlockedToast('suspend');
        return;
      }
      adm.is_active = !adm.is_active;
      
      if (!adm.is_active) {
        logAuditEvent('suspend_admin', `admin_users (${adm.id})`, `Suspended admin account ${adm.name}`);
        showToast('error', 'Account Suspended', `${adm.name} is now suspended. Active sessions revoked.`);
      } else {
        logAuditEvent('activate_admin', `admin_users (${adm.id})`, `Re-activated admin account ${adm.name}`);
        showToast('success', 'Account Activated', `${adm.name} account is active.`);
      }
      applyTableFilter();
    }
  }

  // Alias for backward compatibility
  function toggleAccountStatus(idOrIdx) {
    confirmToggleAccountStatus(idOrIdx);
  }

  // Delete Admin Account
  function deleteAdminAccount(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;
    if (wouldViolateMinSysAdmins(adm)) {
      showMinSysAdminBlockedToast('delete');
      return;
    }
    const confirmHtml = Components.confirmModal(
      `${getIcon('trash', 18)} Delete Admin Account`,
      `Are you sure you want to delete admin account "<strong>${adm.name}</strong>" (${adm.email})?<br><br>This account will be permanently deactivated and removed from active operations.`,
      `ScreenAD03.executeDeleteAdmin('${adm.id}')`,
      `${getIcon('trash', 14)} Delete Account`,
      true
    );
    const div = document.createElement('div');
    div.innerHTML = confirmHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeDeleteAdmin(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;
    if (wouldViolateMinSysAdmins(adm)) {
      showMinSysAdminBlockedToast('delete');
      return;
    }
    adminUsersList.splice(idx, 1);
    logAuditEvent('delete_admin', `admin_users (${adm.id})`, `Soft-deleted admin account ${adm.name}`);
    showToast('success', 'Account Deleted', `Admin account ${adm.name} removed.`);
    applyTableFilter();
  }

  // ── Role Editing Modal & Actions (BD §3.35, CHK-SCR-AD03-ACTN-012) ──
  let selectedRoleInModal = 'operator';

  function showEditRoleModal(idOrIdx) {
    closeRowActionMenu();
    const lang = typeof I18n !== 'undefined' && I18n.getLang ? I18n.getLang() : 'en';
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    if (adm.id === 'adm-001') {
      showToast('warning', 'Permission Guard', I18n.t('operator_role_cant_demote_self') || 'You cannot change your own role.');
      return;
    }

    document.getElementById('edit-role-modal')?.remove();
    selectedRoleInModal = adm.role || 'operator';

    const isCurrentSysAdmin = adm.role === 'system_admin';
    const isOnlySysAdmin = wouldViolateMinSysAdmins(adm);

    const initials = (adm.name || 'Admin')
      .split(' ')
      .filter(Boolean)
      .map(w => w[0].toUpperCase())
      .slice(0, 2)
      .join('');

    const modalHtml = `
      <div id="edit-role-modal" class="modal-backdrop" style="position:fixed; inset:0; z-index:9999; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; padding:16px; font-family:'Inter',sans-serif;"
           onclick="if(event.target === this) document.getElementById('edit-role-modal')?.remove();">
        <div class="modal animate-scale-in" style="background:var(--ez-surface, var(--color-surface)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); border-radius:16px; width:100%; max-width:520px; box-shadow:0 20px 40px rgba(19,21,70,0.16); overflow:hidden;">
          
          <!-- Header -->
          <div style="padding:20px 24px; border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant)); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="background:var(--ez-primary-container, var(--color-primary-container)); color:var(--ez-primary, var(--color-primary)); width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                ${getIcon('shield', 22)}
              </div>
              <div>
                <h3 style="margin:0; font-family:'Outfit',sans-serif; font-size:18px; font-weight:700; color:var(--ez-text, var(--color-on-surface));">
                  ${I18n.t('operator_modal_role_title') || 'Change Operator Role'}
                </h3>
                <p style="margin:2px 0 0 0; font-size:12.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant));">
                  ${I18n.t('operator_modal_role_desc') || 'Select a new administrative role for this account.'}
                </p>
              </div>
            </div>
            <!-- Borderless Ghost Close Button -->
            <button type="button" aria-label="${I18n.t('close') || 'Close'}"
                    style="background:transparent; border:none; cursor:pointer; color:var(--ez-outline, var(--color-outline)); padding:6px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; transition:all 0.15s ease;"
                    onmouseover="this.style.background='var(--ez-surface-container, var(--color-surface-container))';this.style.color='var(--ez-text, var(--color-on-surface))';"
                    onmouseout="this.style.background='transparent';this.style.color='var(--ez-outline, var(--color-outline))';"
                    onclick="document.getElementById('edit-role-modal')?.remove();">
              ${getIcon('x', 18)}
            </button>
          </div>

          <!-- Body -->
          <div style="padding:24px;">
            
            <!-- User Summary Banner with Initials Avatar -->
            <div style="background:var(--ez-surface-container-lowest, var(--color-surface-container-lowest)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:12px; padding:12px 16px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
              <div style="display:flex; align-items:center; gap:12px;">
                <div style="width:38px; height:38px; border-radius:9999px; background:var(--ez-primary-container, var(--color-primary-container)); color:var(--ez-primary, var(--color-primary)); font-family:'Outfit',sans-serif; font-weight:700; font-size:14px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                  ${initials}
                </div>
                <div>
                  <div style="font-weight:700; font-family:'Outfit',sans-serif; font-size:15px; color:var(--ez-text, var(--color-on-surface));">
                    ${adm.name}
                  </div>
                  <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:1px;">
                    ${adm.email}
                  </div>
                </div>
              </div>
              <div style="text-align:right; flex-shrink:0;">
                <span style="font-size:10px; text-transform:uppercase; font-weight:700; letter-spacing:0.5px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); display:block; margin-bottom:2px;">
                  Current Role
                </span>
                <span style="font-size:11.5px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-surface-container-low, var(--color-surface-container-low)); color:var(--ez-primary, var(--color-primary)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:2px 8px; border-radius:9999px;">
                  ${adm.role === 'system_admin' ? 'System Admin' : 'Operator'}
                </span>
              </div>
            </div>

            <!-- Role Choices (Visual Radio Cards with Custom Radio Dot) -->
            <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:20px;">
              
              <!-- Option 1: System Admin -->
              <label id="role-card-system_admin"
                     style="display:flex; align-items:flex-start; gap:12px; padding:14px 16px; border-radius:12px; border:1.5px solid ${selectedRoleInModal === 'system_admin' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))'}; background:${selectedRoleInModal === 'system_admin' ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))'}; cursor:pointer; transition:all 0.15s ease;"
                     onmouseover="if(selectedRoleInModal!=='system_admin')this.style.borderColor='var(--ez-outline, var(--color-outline))';"
                     onmouseout="if(selectedRoleInModal!=='system_admin')this.style.borderColor='var(--ez-outline-variant, var(--color-outline-variant))';"
                     onclick="ScreenAD03.selectRoleInModal('system_admin')">
                <!-- Custom Radio Dot -->
                <div id="role-radio-dot-system_admin"
                     style="margin-top:2px; width:18px; height:18px; border-radius:50%; border:2px solid ${selectedRoleInModal === 'system_admin' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline, var(--color-outline))'}; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:var(--ez-surface, var(--color-surface));">
                  <div style="width:8px; height:8px; border-radius:50%; background:${selectedRoleInModal === 'system_admin' ? 'var(--ez-primary, var(--color-primary))' : 'transparent'};"></div>
                </div>
                <div style="flex:1;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-weight:700; font-family:'Outfit',sans-serif; font-size:14.5px; color:var(--ez-text, var(--color-on-surface));">
                      ${I18n.t('operator_role_sysadmin_title') || 'System Admin'}
                    </span>
                    <span style="font-size:10.5px; font-weight:700; background:var(--ez-primary-container, var(--color-primary-container)); color:var(--ez-primary, var(--color-primary)); padding:1px 6px; border-radius:4px;">
                      Full Access
                    </span>
                  </div>
                  <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:3px; line-height:1.45;">
                    ${I18n.t('operator_role_sysadmin_desc') || 'Full administrative access to all system modules, configurations, security policies, and operator accounts.'}
                  </div>
                </div>
              </label>

              <!-- Option 2: Operator -->
              <label id="role-card-operator"
                     style="display:flex; align-items:flex-start; gap:12px; padding:14px 16px; border-radius:12px; border:1.5px solid ${selectedRoleInModal === 'operator' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))'}; background:${selectedRoleInModal === 'operator' ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))'}; cursor:${isOnlySysAdmin ? 'not-allowed' : 'pointer'}; opacity:${isOnlySysAdmin ? '0.6' : '1'}; transition:all 0.15s ease;"
                     ${!isOnlySysAdmin ? `onmouseover="if(selectedRoleInModal!=='operator')this.style.borderColor='var(--ez-outline, var(--color-outline))';" onmouseout="if(selectedRoleInModal!=='operator')this.style.borderColor='var(--ez-outline-variant, var(--color-outline-variant))';" onclick="ScreenAD03.selectRoleInModal('operator')"` : ''}>
                <!-- Custom Radio Dot -->
                <div id="role-radio-dot-operator"
                     style="margin-top:2px; width:18px; height:18px; border-radius:50%; border:2px solid ${selectedRoleInModal === 'operator' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline, var(--color-outline))'}; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:var(--ez-surface, var(--color-surface));">
                  <div style="width:8px; height:8px; border-radius:50%; background:${selectedRoleInModal === 'operator' ? 'var(--ez-primary, var(--color-primary))' : 'transparent'};"></div>
                </div>
                <div style="flex:1;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-weight:700; font-family:'Outfit',sans-serif; font-size:14.5px; color:var(--ez-text, var(--color-on-surface));">
                      ${I18n.t('operator_role_operator_title') || 'Operator'}
                    </span>
                    <span style="font-size:10.5px; font-weight:700; background:var(--ez-surface-container, var(--color-surface-container)); color:var(--ez-text-secondary, var(--color-on-surface-variant)); padding:1px 6px; border-radius:4px;">
                      Standard
                    </span>
                  </div>
                  <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin-top:3px; line-height:1.45;">
                    ${I18n.t('operator_role_operator_desc') || 'Standard operational access to manage shops, reservations, customer reviews, and reports.'}
                  </div>
                  ${isOnlySysAdmin ? `
                    <div style="margin-top:6px; font-size:11.5px; font-weight:600; color:var(--ez-error, var(--color-error)); display:flex; align-items:center; gap:4px;">
                      ${getIcon('alertCircle', 13)} ${lang === 'mm' ? 'အသက်ဝင်နေသော System Admin အနည်းဆုံး ၂ ဦး ရှိရမည်ဖြစ်၍ ရာထူးလျှော့၍ မရပါ။' : 'Cannot demote: minimum 2 active System Admins required.'}
                    </div>
                  ` : ''}
                </div>
              </label>

            </div>

            <!-- Security Warning if Demoting -->
            <div id="role-demote-warning" style="display:${isCurrentSysAdmin && selectedRoleInModal === 'operator' ? 'flex' : 'none'}; align-items:flex-start; gap:10px; background:var(--ez-warning-container, var(--color-warning-container)); border:1px solid var(--ez-warning, var(--color-warning)); border-radius:10px; padding:12px 14px; margin-bottom:16px;">
              <div style="color:var(--ez-warning, var(--color-warning)); flex-shrink:0; margin-top:1px;">${getIcon('alertTriangle', 18)}</div>
              <div style="font-size:12.5px; color:var(--ez-text, var(--color-on-surface)); line-height:1.4;">
                <strong>Privilege Reduction Warning:</strong> Demoting this operator will immediately revoke access to System Settings, Security Configuration, Audit Logs, and Operator Account Management.
              </div>
            </div>

          </div>

          <!-- Footer Actions (Ghost Cancel + Primary Save) -->
          <div style="padding:16px 24px; background:var(--ez-surface-container-lowest, var(--color-surface-container-lowest)); border-top:1px solid var(--ez-outline-variant, var(--color-outline-variant)); display:flex; justify-content:flex-end; align-items:center; gap:12px;">
            <button type="button"
                    style="height:38px; padding:0 18px; font-size:13px; font-weight:600; font-family:'Inter',sans-serif; border:none; background:transparent; color:var(--ez-text-secondary, var(--color-on-surface-variant)); border-radius:8px; cursor:pointer; transition:all 0.15s ease;"
                    onmouseover="this.style.background='var(--ez-surface-container, var(--color-surface-container))';this.style.color='var(--ez-text, var(--color-on-surface))';"
                    onmouseout="this.style.background='transparent';this.style.color='var(--ez-text-secondary, var(--color-on-surface-variant))';"
                    onclick="document.getElementById('edit-role-modal')?.remove();">
              ${I18n.t('cancel') || 'Cancel'}
            </button>
            <button type="button" class="btn btn-primary btn-sm"
                    style="height:38px; padding:0 20px; font-size:13px; font-weight:700; font-family:'Inter',sans-serif; border-radius:8px; border:none; background:var(--ez-primary, var(--color-primary)); color:var(--ez-on-primary, #ffffff); cursor:pointer; display:inline-flex; align-items:center; gap:6px; box-shadow:0 1px 3px rgba(19,21,70,0.1); transition:all 0.15s ease;"
                    onmouseover="this.style.opacity='0.92';"
                    onmouseout="this.style.opacity='1';"
                    onclick="ScreenAD03.saveOperatorRole('${adm.id}')">
              ${getIcon('check', 16)} ${I18n.t('operator_btn_save_role') || 'Save Role Change'}
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }

  function selectRoleInModal(newRole) {
    selectedRoleInModal = newRole;
    const cardSysAdmin = document.getElementById('role-card-system_admin');
    const cardOperator = document.getElementById('role-card-operator');
    const dotSysAdmin = document.getElementById('role-radio-dot-system_admin');
    const dotOperator = document.getElementById('role-radio-dot-operator');
    const warningEl = document.getElementById('role-demote-warning');

    if (cardSysAdmin && dotSysAdmin) {
      const isSelected = newRole === 'system_admin';
      cardSysAdmin.style.borderColor = isSelected ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))';
      cardSysAdmin.style.background = isSelected ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))';
      dotSysAdmin.style.borderColor = isSelected ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline, var(--color-outline))';
      dotSysAdmin.firstElementChild.style.background = isSelected ? 'var(--ez-primary, var(--color-primary))' : 'transparent';
    }

    if (cardOperator && dotOperator) {
      const isSelected = newRole === 'operator';
      cardOperator.style.borderColor = isSelected ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))';
      cardOperator.style.background = isSelected ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))';
      dotOperator.style.borderColor = isSelected ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline, var(--color-outline))';
      dotOperator.firstElementChild.style.background = isSelected ? 'var(--ez-primary, var(--color-primary))' : 'transparent';
    }

    if (warningEl) {
      warningEl.style.display = (newRole === 'operator') ? 'flex' : 'none';
    }
  }

  function saveOperatorRole(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    if (adm.id === 'adm-001') {
      showToast('error', 'Action Restricted', I18n.t('operator_role_cant_demote_self') || 'You cannot change your own role.');
      return;
    }

    const newRole = selectedRoleInModal;
    const oldRole = adm.role;

    if (newRole === oldRole) {
      document.getElementById('edit-role-modal')?.remove();
      return;
    }

    if (oldRole === 'system_admin' && newRole === 'operator') {
      if (wouldViolateMinSysAdmins(adm)) {
        showMinSysAdminBlockedToast('demote');
        return;
      }
    }

    adm.role = newRole;

    if (typeof MockData !== 'undefined' && MockData.adminUsers) {
      const targetMock = MockData.adminUsers.find(u => u.id === adm.id);
      if (targetMock) {
        targetMock.role = newRole;
      }
    }

    logAuditEvent('update_admin_role', `admin_users (${adm.id})`, `Updated role for ${adm.name} from ${oldRole} to ${newRole}`);
    showToast('success', I18n.t('operator_role_updated_toast') || 'Role updated successfully', `${adm.name} role changed to ${newRole === 'system_admin' ? 'System Admin' : 'Operator'}.`);

    document.getElementById('edit-role-modal')?.remove();
    applyTableFilter();
  }

  // Show Secure Invitation Modal (Glassmorphism & AD-18 standard)
  function showInviteModal() {
    newIpTags = ['103.25.12.84', '192.168.1.105'];

    document.getElementById('invite-admin-modal')?.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="invite-admin-modal" style="background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; position:fixed; inset:0; z-index:9000; overflow-y:auto; padding:24px 10px;" onclick="if(event.target===this)this.remove()">
        <div class="modal animate-scale-in" style="border-radius:12px; background:var(--ez-surface, var(--color-surface)); max-width:540px; width:100%; max-height:calc(100vh - 40px); display:flex; flex-direction:column; box-shadow:0 12px 32px rgba(19,21,70,0.12); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); margin:auto; overflow:hidden; font-family:'Inter',sans-serif;">
          
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <div>
              <h3 style="font-family:'Outfit', sans-serif; font-size:20px; font-weight:700; color:var(--ez-text, var(--color-on-surface)); margin:0; display:flex; align-items:center; gap:8px;">
                ${getIcon('mail', 20)} ${I18n.t('operator_modal_invite_title')}
              </h3>
              <p style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin:4px 0 0 0;">
                ${I18n.t('operator_modal_invite_subtitle')}
              </p>
            </div>
            <button style="background:none; border:none; font-size:20px; cursor:pointer; color:var(--ez-outline, var(--color-outline)); display:inline-flex; align-items:center;" onclick="document.getElementById('invite-admin-modal').remove()">${getIcon('x', 20)}</button>
          </div>

          <div style="padding:24px; overflow-y:auto; flex:1;">
            <form id="invite-admin-form" onsubmit="ScreenAD03.submitInvitation(event)" style="display:flex; flex-direction:column; gap:16px;">
              
              <div>
                <label style="display:block; font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase; margin-bottom:6px;">
                  ${I18n.t('operator_field_fullname')} *
                </label>
                <input type="text" id="inv-name" required value="Hla Hla Win (Support Operator)" placeholder="E.g. Hla Hla Win"
                       style="width:100%; box-sizing:border-box; height:44px; padding:0 12px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; font-size:14px; font-family:'Inter',sans-serif; outline:none; background:var(--ez-bg, var(--color-bg)); color:var(--ez-text, var(--color-on-surface));"
                       onfocus="this.style.borderColor='var(--ez-primary, var(--color-primary))';this.style.background='var(--ez-surface, var(--color-surface))'" onblur="this.style.borderColor='var(--ez-outline-variant, var(--color-outline-variant))'">
              </div>

              <div>
                <label style="display:block; font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase; margin-bottom:6px;">
                  ${I18n.t('operator_field_email')} *
                </label>
                <input type="email" id="inv-email" required value="hlahla@ezbooknow.com" placeholder="hlahla@ezbooknow.com"
                       style="width:100%; box-sizing:border-box; height:44px; padding:0 12px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; font-size:14px; font-family:'Inter',sans-serif; outline:none; background:var(--ez-bg, var(--color-bg)); color:var(--ez-text, var(--color-on-surface));"
                       onfocus="this.style.borderColor='var(--ez-primary, var(--color-primary))';this.style.background='var(--ez-surface, var(--color-surface))'" onblur="this.style.borderColor='var(--ez-outline-variant, var(--color-outline-variant))'">
              </div>

              <div>
                <label style="display:block; font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase; margin-bottom:6px;">
                  ${I18n.t('operator_field_role')} *
                </label>
                ${Components.customSelect({
                  id: 'inv-role',
                  value: 'operator',
                  fullWidth: true,
                  options: [
                    { value: 'operator', label: 'Operator (Standard System Management Access)' },
                    { value: 'system_admin', label: 'System Admin (Full Platform & Audit Privileges)' }
                  ]
                })}
              </div>

              <div>
                <label style="display:block; font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase; margin-bottom:6px;">
                  Allowed IP Addresses (CIDR / IPv4)
                </label>
                <div style="border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:12px; padding:8px 12px; background:var(--ez-surface, var(--color-surface)); min-height:54px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;" id="ip-tags-container">
                </div>
                <p style="font-size:12px; color:var(--ez-outline, var(--color-outline)); margin:6px 0 0 0;">
                  Type an IP or CIDR (e.g. <code>103.25.12.84</code>) and click + Add or press Enter.
                </p>
              </div>

            </form>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px; border-top:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:16px 24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:600; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text-secondary, var(--color-on-surface-variant)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; padding:10px 20px; cursor:pointer;" onclick="document.getElementById('invite-admin-modal').remove()">
              Cancel
            </button>
            <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-secondary-container, var(--color-secondary-container)); color:var(--ez-primary, var(--color-primary)); border:none; border-radius:8px; padding:10px 22px; box-shadow:0 3px 10px rgba(170,244,87,0.3); cursor:pointer; display:inline-flex; align-items:center; gap:6px;" onclick="document.getElementById('invite-admin-form').requestSubmit()">
              ${getIcon('send', 16)} ${I18n.t('operator_btn_send_invite')}
            </button>
          </div>

        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);

    renderIpTagsContainer();
  }

  function submitInvitation(e) {
    if (e) e.preventDefault();
    
    const nameEl = document.getElementById('inv-name');
    const emailEl = document.getElementById('inv-email');
    const roleEl = document.getElementById('inv-role');

    const name = nameEl ? nameEl.value.trim() : 'Hla Hla Win (Support Operator)';
    const email = emailEl ? emailEl.value.trim() : 'hlahla@ezbooknow.com';
    const role = roleEl ? roleEl.value : 'operator';

    if (!name || !email) {
      showToast('error', 'Validation Failed', 'Please provide Admin Name and Email Address.');
      return;
    }

    // 1. RFC Email Format Validation (BD §3.35 ④, CHK-SCR-AD03-VALD-011)
    const rfcEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!rfcEmailRegex.test(email)) {
      showToast('error', 'Validation Failed', 'Please enter a valid email address (RFC format).');
      return;
    }

    // 2. Corporate Operator Domain Restriction (@ezbooknow.com per BD §3.35 ④)
    const domainPart = email.split('@')[1]?.toLowerCase();
    if (domainPart !== 'ezbooknow.com') {
      showToast('error', 'Domain Restriction', 'Operator invite email must belong to corporate domain (@ezbooknow.com).');
      return;
    }

    let existingIndex = adminUsersList.findIndex(a => a.email.toLowerCase() === email.toLowerCase());
    let targetId = '';

    if (existingIndex === -1) {
      targetId = `adm-${Date.now()}`;
      const newAdmin = {
        id: targetId,
        name,
        email,
        role,
        ip_whitelist: newIpTags.length > 0 ? [...newIpTags] : ['103.25.12.84'],
        two_fa_status: 'pending',
        is_active: true,
        preferred_lang: 'en',
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString().split('T')[0]
      };
      adminUsersList.push(newAdmin);
    } else {
      targetId = adminUsersList[existingIndex].id;
    }

    logAuditEvent('ADMIN_INVITED', `admin_users (${targetId})`, `Sent Set Password invitation email via Better Auth + Amazon SES to ${email} with role=${role}`);

    showToast('success', 'Invitation Email Sent!', `Set Password link sent to ${email}. Operator invitation created successfully.`);
    
    const modalEl = document.getElementById('invite-admin-modal');
    if (modalEl) modalEl.remove();
    
    render();

    setTimeout(() => {
      showSimulatedEmailDemoModal(targetId);
    }, 400);
  }

  function showSimulatedEmailDemoModal(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    document.getElementById('demo-email-modal')?.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="demo-email-modal" style="background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; position:fixed; inset:0; z-index:9000; overflow-y:auto; padding:24px 10px;" onclick="if(event.target===this)this.remove()">
        <div class="modal animate-scale-in" style="border-radius:12px; background:var(--ez-surface, var(--color-surface)); max-width:540px; width:100%; max-height:calc(100vh - 40px); display:flex; flex-direction:column; box-shadow:0 12px 32px rgba(19,21,70,0.12); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); margin:auto; overflow:hidden; font-family:'Inter',sans-serif;">
          
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <div>
              <h3 style="font-family:'Outfit', sans-serif; font-size:20px; font-weight:700; color:var(--ez-text, var(--color-on-surface)); margin:0; display:flex; align-items:center; gap:8px;">
                ${getIcon('mail', 20)} Simulated Better Auth / Amazon SES Email
              </h3>
              <p style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin:4px 0 0 0;">
                Simulating Invitee (${adm.email}) receiving Set Password Link
              </p>
            </div>
            <button style="background:none; border:none; font-size:20px; cursor:pointer; color:var(--ez-outline, var(--color-outline)); display:inline-flex; align-items:center;" onclick="document.getElementById('demo-email-modal').remove()">${getIcon('x', 20)}</button>
          </div>

          <div style="padding:24px; overflow-y:auto; flex:1;">
            <div style="background:var(--ez-bg, var(--color-bg)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:12px; padding:18px; margin-bottom:20px; font-size:14px; line-height:1.6; color:var(--ez-text, var(--color-on-surface));">
              <div style="font-weight:700; font-family:'Outfit',sans-serif; color:var(--ez-primary, var(--color-primary)); border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding-bottom:8px; margin-bottom:12px;">
                From: auth@ezbooknow.com<br>
                To: ${adm.email}<br>
                Subject: Welcome to EzBookNow Admin Portal - Configure Password & 2FA
              </div>
              <p style="margin:0 0 10px 0;">Hello <strong>${adm.name}</strong>,</p>
              <p style="margin:0 0 16px 0;">You have been granted <strong>${adm.role.toUpperCase()}</strong> access on EzBookNow Enterprise Portal. Please click below to configure your 12+ character password and 2FA Authenticator TOTP.</p>
              
              <div style="display:flex; flex-direction:column; gap:10px; margin:16px 0;">
                <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-secondary-container, var(--color-secondary-container)); color:var(--ez-primary, var(--color-primary)); border:none; border-radius:8px; padding:12px 24px; box-shadow:0 3px 10px rgba(170,244,87,0.3); cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px;"
                        onclick="document.getElementById('demo-email-modal')?.remove(); Router.navigate('/admin/reset-password?token=PR-INVITE-${adm.id}&email=' + encodeURIComponent('${adm.email}') + '&role=${adm.role}')">
                  ${getIcon('arrowRight', 16)} Open S-02-A Setup Wizard (Password + 2FA) →
                </button>
                <button type="button" class="btn btn-sm" style="font-size:12px; font-weight:600; font-family:'Inter',sans-serif; background:none; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); color:var(--ez-text, var(--color-on-surface)); border-radius:8px; padding:8px 16px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:6px;"
                        onclick="ScreenAD03.simulateCompleteSetPasswordAnd2FA('${adm.id}')">
                  ${getIcon('zap', 14)} Quick 1-Click Auto-Complete (Demo Action)
                </button>
              </div>
            </div>

            <div style="font-size:12px; color:var(--ez-outline, var(--color-outline)); text-align:center;">
              * Click the button above to simulate invited admin completing password setup and 2FA activation.
            </div>
          </div>

        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function simulateCompleteSetPasswordAnd2FA(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (adm) {
      adm.two_fa_status = 'enabled';
      adm.is_active = true;

      logAuditEvent('2FA_ACTIVATED_FIRST_LOGIN', `admin_users (${adm.id})`, `Invited admin ${adm.name} completed 12+ char password setup and 2FA TOTP enrollment.`);

      showToast('success', '2FA & Password Setup Complete!', `${adm.name} has set up password and 2FA TOTP. 2FA Status is now ENABLED!`);
      
      const modalEl = document.getElementById('demo-email-modal');
      if (modalEl) modalEl.remove();

      render();
    }
  }

  function showEditIpModal(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    newIpTags = [...(adm.ip_whitelist || [])];

    document.getElementById('edit-ip-modal')?.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="edit-ip-modal" style="background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; position:fixed; inset:0; z-index:9000; overflow-y:auto; padding:24px 10px;" onclick="if(event.target===this)this.remove()">
        <div class="modal animate-scale-in" style="border-radius:12px; background:var(--ez-surface, var(--color-surface)); width:100%; max-width:480px; max-height:calc(100vh - 40px); display:flex; flex-direction:column; box-shadow:0 12px 32px rgba(19,21,70,0.12); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); margin:auto; overflow:hidden; font-family:'Inter',sans-serif;">
          
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <h3 style="font-family:'Outfit', sans-serif; font-size:20px; font-weight:700; color:var(--ez-text, var(--color-on-surface)); margin:0; display:flex; align-items:center; gap:8px;">
              ${getIcon('globe', 20)} ${I18n.t('operator_modal_ip_title')} (${adm.name})
            </h3>
            <button style="background:none; border:none; font-size:20px; cursor:pointer; color:var(--ez-outline, var(--color-outline)); display:inline-flex; align-items:center;" onclick="document.getElementById('edit-ip-modal').remove()">${getIcon('x', 20)}</button>
          </div>

          <div style="padding:24px; overflow-y:auto; flex:1;">
            <label style="display:block; font-size:12px; font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.05em; color:var(--ez-text-secondary, var(--color-on-surface-variant)); text-transform:uppercase; margin-bottom:6px;">
              Allowed IP Addresses (CIDR / IPv4)
            </label>
            <div style="border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:12px; padding:8px 12px; background:var(--ez-surface, var(--color-surface)); min-height:54px; display:flex; flex-wrap:wrap; gap:6px; align-items:center;" id="ip-tags-container">
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px; border-top:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:16px 24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:600; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text-secondary, var(--color-on-surface-variant)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; padding:10px 20px; cursor:pointer;" onclick="document.getElementById('edit-ip-modal').remove()">
              Cancel
            </button>
            <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-secondary-container, var(--color-secondary-container)); color:var(--ez-primary, var(--color-primary)); border:none; border-radius:8px; padding:10px 22px; box-shadow:0 3px 10px rgba(170,244,87,0.3); cursor:pointer; display:inline-flex; align-items:center; gap:6px;" onclick="ScreenAD03.saveEditedIps('${adm.id}')">
              ${getIcon('check', 16)} ${I18n.t('operator_btn_save_ip')}
            </button>
          </div>

        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);

    renderIpTagsContainer();
  }

  function saveEditedIps(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (adm) {
      adm.ip_whitelist = [...newIpTags];
      logAuditEvent('IP_WHITELIST_UPDATED', `admin_users (${adm.id})`, `Updated IP Whitelist for ${adm.name}: ${newIpTags.join(', ')}`);
      showToast('success', 'IP Whitelist Saved', `Updated IPs for ${adm.name}.`);
      document.getElementById('edit-ip-modal')?.remove();
      applyTableFilter();
    }
  }

  // Show Preferred Language Modal (BD §0.2:L47, §3.35 ③:L1832, §3.37.1, CHK-SCR-AD03-ACTN-008, CHK-SCR-AD03-ACTN-013, CHK-SCR-AD03-GAP-002)
  function showLanguageModal(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    document.getElementById('edit-language-modal')?.remove();

    const currentLang = adm.preferred_lang || 'en';
    const lang = I18n.getLang();

    const modalHtml = `
      <div class="modal-backdrop" id="edit-language-modal" style="background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; position:fixed; inset:0; z-index:9000; overflow-y:auto; padding:24px 10px;" onclick="if(event.target===this)this.remove()">
        <div class="modal animate-scale-in" style="border-radius:12px; background:var(--ez-surface, var(--color-surface)); max-width:520px; width:100%; max-height:calc(100vh - 40px); display:flex; flex-direction:column; box-shadow:0 12px 32px rgba(19,21,70,0.12); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-top:1px solid rgba(255,255,255,0.8); border-left:1px solid rgba(255,255,255,0.8); margin:auto; overflow:hidden; font-family:'Inter',sans-serif;">
          
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <div>
              <h3 style="font-family:'Outfit', sans-serif; font-size:20px; font-weight:700; color:var(--ez-text, var(--color-on-surface)); margin:0; display:flex; align-items:center; gap:8px;">
                ${getIcon('globe', 20)} ${I18n.t('operator_modal_lang_title')}
              </h3>
              <p style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); margin:4px 0 0 0;">
                Preferred Interface Language (${adm.name})
              </p>
            </div>
            <button style="background:none; border:none; font-size:20px; cursor:pointer; color:var(--ez-outline, var(--color-outline)); display:inline-flex; align-items:center;" onclick="document.getElementById('edit-language-modal').remove()">${getIcon('x', 20)}</button>
          </div>

          <div style="padding:24px; overflow-y:auto; flex:1;">
            <form id="edit-lang-form" onsubmit="event.preventDefault(); ScreenAD03.savePreferredLanguage('${adm.id}');" style="display:flex; flex-direction:column; gap:12px;">
              <label style="border:1.5px solid ${currentLang === 'en' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))'}; border-radius:10px; padding:14px; display:flex; align-items:center; gap:12px; cursor:pointer; background:${currentLang === 'en' ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))'};">
                <input type="radio" name="operator_lang" value="en" ${currentLang === 'en' ? 'checked' : ''} style="accent-color:var(--ez-primary, var(--color-primary)); width:18px; height:18px;">
                <div>
                  <div style="font-weight:700; font-size:14px; color:var(--ez-text, var(--color-on-surface));">${I18n.t('operator_lang_en')}</div>
                  <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant));">Standard International English Interface</div>
                </div>
              </label>

              <label style="border:1.5px solid ${currentLang === 'my' || currentLang === 'mm' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))'}; border-radius:10px; padding:14px; display:flex; align-items:center; gap:12px; cursor:pointer; background:${currentLang === 'my' || currentLang === 'mm' ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))'};">
                <input type="radio" name="operator_lang" value="my" ${currentLang === 'my' || currentLang === 'mm' ? 'checked' : ''} style="accent-color:var(--ez-primary, var(--color-primary)); width:18px; height:18px;">
                <div>
                  <div style="font-weight:700; font-size:14px; color:var(--ez-text, var(--color-on-surface));">${I18n.t('operator_lang_mm')}</div>
                  <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant));">Unicode Myanmar Localization</div>
                </div>
              </label>

              <label style="border:1.5px solid ${currentLang === 'ja' ? 'var(--ez-primary, var(--color-primary))' : 'var(--ez-outline-variant, var(--color-outline-variant))'}; border-radius:10px; padding:14px; display:flex; align-items:center; gap:12px; cursor:pointer; background:${currentLang === 'ja' ? 'rgba(19,21,70,0.03)' : 'var(--ez-surface, var(--color-surface))'};">
                <input type="radio" name="operator_lang" value="ja" ${currentLang === 'ja' ? 'checked' : ''} style="accent-color:var(--ez-primary, var(--color-primary)); width:18px; height:18px;">
                <div>
                  <div style="font-weight:700; font-size:14px; color:var(--ez-text, var(--color-on-surface)); display:flex; align-items:center; gap:6px;">
                    ${I18n.t('operator_lang_ja')}
                    <span style="font-size:11px; background:var(--ez-secondary-container, var(--color-secondary-container)); color:var(--ez-on-secondary-container, var(--color-on-secondary-container)); padding:2px 8px; border-radius:9999px; font-weight:700;">Admin Exclusive</span>
                  </div>
                  <div style="font-size:12px; color:var(--ez-text-secondary, var(--color-on-surface-variant));">Japanese Operations Management Interface</div>
                </div>
              </label>
            </form>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px; border-top:1px solid var(--ez-outline-variant, var(--color-outline-variant)); padding:16px 24px; background:var(--ez-surface, var(--color-surface)); flex-shrink:0;">
            <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:600; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text-secondary, var(--color-on-surface-variant)); border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); border-radius:8px; padding:10px 20px; cursor:pointer;" onclick="document.getElementById('edit-language-modal').remove()">
              Cancel
            </button>
            <button type="button" class="btn btn-sm" style="font-size:14px; font-weight:700; font-family:'Inter',sans-serif; background:var(--ez-secondary-container, var(--color-secondary-container)); color:var(--ez-primary, var(--color-primary)); border:none; border-radius:8px; padding:10px 22px; box-shadow:0 3px 10px rgba(170,244,87,0.3); cursor:pointer; display:inline-flex; align-items:center; gap:6px;" onclick="ScreenAD03.savePreferredLanguage('${adm.id}')">
              ${getIcon('check', 16)} ${I18n.t('operator_btn_save_lang')}
            </button>
          </div>

        </div>
      </div>
    `;

    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function savePreferredLanguage(idOrIdx) {
    const idx = findAdminIndex(idOrIdx);
    const adm = adminUsersList[idx];
    if (!adm) return;

    const selectedRadio = document.querySelector('input[name="operator_lang"]:checked');
    const selectedLang = selectedRadio ? selectedRadio.value : 'en';

    adm.preferred_lang = selectedLang;

    // Synchronously log mutation audit per BD §3.35 L1861 and simulate PATCH /api/v1/admin/operators/me/language
    logAuditEvent('UPDATE_ADMIN_LANGUAGE', `admin_users (${adm.id})`, `Updated preferred UI language to ${selectedLang.toUpperCase()} via PATCH /api/v1/admin/operators/me/language`);

    if (typeof I18n !== 'undefined' && typeof I18n.setLang === 'function') {
      I18n.setLang(selectedLang);
    }

    showToast('success', 'Language Preference Saved', `Preferred language set to ${selectedLang.toUpperCase()}. Active on administrator account.`);
    document.getElementById('edit-language-modal')?.remove();
    applyTableFilter();
  }

  const demoStates = {
    title: 'AD-03 Admin Account Management',
    currentState: () => {
      if (filterState.searchQuery === '__empty_match__') return 'empty_results';
      if (filterState.mfa === 'pending') return 'pending_2fa';
      if (filterState.status === 'suspended') return 'suspended_accounts';
      if (filterState.role === 'system_admin') return 'system_admin_only';
      return 'all_accounts';
    },
    actions: [
      {
        label: 'Open Preferred Language Modal (Admin Self Row)',
        icon: 'globe',
        closeDrawer: true,
        helpMm: 'System Admin အကောင့်အတွက် စနစ်အသုံးပြုမည့် ဘာသာစကား (en / my / ja) ရွေးချယ်သည့် မိုဒယ်ဖွင့်ခြင်း',
        action: () => showLanguageModal('adm-001')
      },
      {
        label: 'Open Invite New Admin Modal',
        icon: 'plus',
        primary: true,
        closeDrawer: true,
        helpMm: 'Operator အသစ် ဖိတ်ခေါ်ရန် အီးမေးလ်နှင့် အခန်းကဏ္ဍ သတ်မှတ်သည့် မိုဒယ်ဖွင့်ခြင်း',
        action: () => showInviteModal()
      },
      {
        label: 'Simulate 2FA Setup for Pending Operator',
        icon: 'checkCircle',
        helpMm: 'ဖိတ်ခေါ်ထားသော Su Su Hlaing အကောင့်အတွက် စကားဝှက်နှင့် 2FA တပ်ဆင်မှု အောင်မြင်ခြင်းကို စမ်းသပ်ခြင်း',
        action: () => simulateCompleteSetPasswordAnd2FA('adm-003')
      },
      {
        label: 'Edit IP Whitelist for Kyaw Kyaw',
        icon: 'globe',
        closeDrawer: true,
        helpMm: 'Kyaw Kyaw အကောင့်အတွက် IP Whitelist ဝင်ရောက်ခွင့် မိုဒယ်ဖွင့်ခြင်း',
        action: () => showEditIpModal('adm-002')
      },
      {
        label: 'Toggle Account Status (Suspend/Activate)',
        icon: 'alertTriangle',
        helpMm: 'Mg Mg အကောင့်ကို ယာယီရပ်ဆိုင်းခြင်း သို့မဟုတ် ပုံမှန်အဖြစ် ပြန်လည်ဖွင့်လှစ်ခြင်း',
        action: () => toggleAccountStatus('adm-004')
      },
      {
        label: 'Change Role for Kyaw Kyaw (Operator -> System Admin)',
        icon: 'shield',
        closeDrawer: true,
        helpMm: 'Kyaw Kyaw အကောင့်အတွက် စီမံခန့်ခွဲခွင့် အခန်းကဏ္ဍ (Role) ပြောင်းလဲသည့် မိုဒယ်ဖွင့်ခြင်း',
        action: () => showEditRoleModal('adm-002')
      },
      {
        label: 'Force Logout Operator Sessions',
        icon: 'logout',
        helpMm: 'Kyaw Kyaw ၏ စက်ပစ္စည်းအားလုံးရှိ Active Session များကို ချက်ချင်း ပြန်လည်ရုပ်သိမ်းခြင်း',
        action: () => forceLogoutSessions('adm-002', 'Kyaw Kyaw')
      },
      {
        label: 'Reset All Table Filters',
        icon: 'refresh',
        helpMm: 'စစ်ထုတ်မှုများနှင့် ရှာဖွေမှုများကို မူလအတိုင်း အားလုံး ပြန်လည်ဖော်ပြခြင်း',
        action: () => resetFilters()
      }
    ],
    states: [
      {
        id: 'all_accounts',
        label: '[Baseline] All Registered Admin Accounts',
        icon: 'checkCircle',
        helpMm: 'မှတ်ပုံတင်ထားသော စနစ်စီမံခန့်ခွဲသူ အကောင့်အားလုံးကို ဖော်ပြသည့် အခြေအနေ',
        apply: () => {
          resetFilters();
        }
      },
      {
        id: 'pending_2fa',
        label: '[Security Audit] Pending 2FA Enrolment Queue',
        icon: 'clock',
        helpMm: '2FA TOTP စနစ် မဖွင့်ရသေးသော အကောင့်များကို စစ်ထုတ်ပြသခြင်း',
        apply: () => {
          const adm03 = adminUsersList.find(a => a.id === 'adm-003');
          if (adm03) adm03.two_fa_status = 'pending';
          filterState.searchQuery = '';
          filterState.role = 'all';
          filterState.status = 'all';
          filterState.mfa = 'pending';
          filterState.dateFrom = '';
          filterState.dateTo = '';
          filterState.createdDate = '';
          render();
        }
      },
      {
        id: 'suspended_accounts',
        label: '[Governance] Suspended Operator Accounts',
        icon: 'alertTriangle',
        helpMm: 'ယာယီ ရပ်ဆိုင်းထားသော Admin အကောင့်များကို စစ်ထုတ်ပြသခြင်း',
        apply: () => {
          const adm04 = adminUsersList.find(a => a.id === 'adm-004');
          if (adm04) adm04.is_active = false;
          filterState.searchQuery = '';
          filterState.role = 'all';
          filterState.status = 'suspended';
          filterState.mfa = 'all';
          filterState.dateFrom = '';
          filterState.dateTo = '';
          filterState.createdDate = '';
          render();
        }
      },
      {
        id: 'system_admin_only',
        label: '[Privilege] System Admin Role Accounts',
        icon: 'shield',
        helpMm: 'အဆင့်မြင့်ဆုံး System Admin အကောင့်များကိုသာ သီးသန့် စစ်ထုတ်ပြသခြင်း',
        apply: () => {
          filterState.searchQuery = '';
          filterState.role = 'system_admin';
          filterState.status = 'all';
          filterState.mfa = 'all';
          filterState.dateFrom = '';
          filterState.dateTo = '';
          filterState.createdDate = '';
          render();
        }
      },
      {
        id: 'empty_results',
        label: '[Empty State] No Matching Accounts',
        icon: 'x',
        helpMm: 'ကိုက်ညီသော အကောင့်မရှိသည့် ကွက်လပ် အခြေအနေကို စစ်ဆေးခြင်း',
        apply: () => {
          filterState.searchQuery = '__empty_match__';
          filterState.role = 'all';
          filterState.status = 'all';
          filterState.mfa = 'all';
          filterState.dateFrom = '';
          filterState.dateTo = '';
          filterState.createdDate = '';
          render();
        }
      }
    ],
    renderDiagnostics: () => {
      const total = adminUsersList.filter(a => !a.deletedAt).length;
      const superAdmins = adminUsersList.filter(a => a.role === 'system_admin' && !a.deletedAt).length;
      const operators = adminUsersList.filter(a => a.role === 'operator' && !a.deletedAt).length;
      const active = adminUsersList.filter(a => a.is_active && !a.deletedAt).length;
      const mfaEnabled = adminUsersList.filter(a => a.two_fa_status === 'enabled' && !a.deletedAt).length;
      const mfaRatio = total > 0 ? Math.round((mfaEnabled / total) * 100) : 100;
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-03 Admin Account Management</strong></div>
          <div>Total Admin Users: <strong>${total}</strong> (System Admins: ${superAdmins}, Operators: ${operators})</div>
          <div>Active Status: <strong style="color:var(--ez-secondary-container, var(--color-secondary-container));">${active} Active</strong> / ${total - active} Suspended</div>
          <div>2FA Enforced: <strong>${mfaEnabled}/${total} (${mfaRatio}%)</strong></div>
          <div>Self Protection: <strong style="color:var(--ez-secondary-container, var(--color-secondary-container));">adm-001 (Locked against self-delete)</strong></div>
          <div>Invariant: <strong>BD §3.35 (Admin User Governance)</strong></div>
        </div>
      `;
    }
  };

  return { 
    render, 
    setSearch,
    setRoleFilter,
    setStatusFilter,
    setMfaFilter,
    onDateFromChange,
    onDateToChange,
    triggerSearch,
    resetFilters,
    showInviteModal,
    showEditIpModal,
    showLanguageModal,
    savePreferredLanguage,
    showSimulatedEmailDemoModal,
    simulateCompleteSetPasswordAnd2FA,
    saveEditedIps,
    addIpTagFromInput,
    handleIpTagInput,
    removeIpTag,
    submitInvitation,
    forceLogoutSessions,
    executeForceLogout,
    confirmToggleAccountStatus,
    executeToggleAccountStatus,
    toggleAccountStatus,
    deleteAdminAccount,
    executeDeleteAdmin,
    toggleRowActionMenu,
    closeRowActionMenu,
    showEditRoleModal,
    selectRoleInModal,
    saveOperatorRole,
    getAdminUsersList: () => adminUsersList,
    addAdminUser: (u) => { adminUsersList.push(u); render(); },
    demoStates
  };
})();

window.ScreenAD03 = ScreenAD03;
window.ScreenAD15 = ScreenAD03;
window.ScreenAD03DemoStates = ScreenAD03.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-03', ScreenAD03.demoStates);
  StateDock.register('/admin/operators', ScreenAD03.demoStates);
}
