/* ============================================================
   EzBookNow Screen AD-07 — Operation Log View (操作ログ閲覧)
   Function B-06 · Audit Log Viewer & RPT-07 CSV Export
   PDPA Section 24 Compliant · BAT-10 Auto-Archiving Integrated
   Basic Design v2.7 / Revision 244 Architecture:
   - 9-Section Workflow:
     ① IP Whitelist Guard (403 AUTH_IP_NOT_ALLOWED)
     ② Search Origin Segment (すべて / 店舗で探す / ユーザーで探す)
     ③ Integrated Search & Period Presets (Auto-detected query type, 3-month limit)
     ④ Quick View Tabs (8 Tabs with dynamic badges: 要確認, 認証・不審アクセス, etc.)
     ④-2 Collapsible Advanced Filters (詳細条件: Severity, Grouped Actor Types, etc.)
     ⑤ Active Filter Chips & Clear All (適用中の条件・件数, 0-result guidance)
     ⑥ Suspicious Access Indicators Panel (不審アクセスの兆候: 4 threat indicators)
     ⑦ Log Table (Cell quick-filter & exclude actions)
     ⑧ Log Detail Drawer (Syntax JSON, 3 Follow Sequence buttons, Retention note)
     ⑨ CSV Export Modal (Audit the Auditor notification, Async job)
   Fully aligned with prototype/DESIGN.md & AD-18 standard (Components.icon())
   ============================================================ */

const ScreenAD07 = (() => {
  // State
  let viewMode = 'all'; // 'all' (Standard), 'shop' (Search by Shop), 'user' (Search by User)
  let activeQuickView = 'needs_review'; // 'needs_review', 'auth', 'account', 'reservation', 'shop', 'data_access', 'system', 'all'
  let datePreset = 'last_7_days'; // Default per BD §3.34: 'last_7_days'
  let fromDate = '2026-07-14';
  let toDate = '2026-07-21';
  let dateRangeError = null; // null | 'period_too_long' | 'date_range'

  // Advanced filters state (collapsible)
  let showAdvancedFilters = false;
  let severityFilter = 'ALL'; // 'ALL', 'critical', 'warning', 'info'
  let actorTypeFilter = 'ALL'; // 'ALL', 'system_admin', 'operator', 'shop_owner', 'shop_staff', 'user', 'guest', 'system'
  let actionFilter = 'ALL';
  let targetTypeFilter = 'ALL';
  let targetIdQuery = '';

  // Excluded conditions state (BD §3.34 ⑤ & ⑦)
  let excludedConditions = []; // Array of { type: 'action'|'ip'|'actor'|'shop'|'user'|'category', value: string, label: string }

  // Search parameters
  let shopIdSearch = '';
  let shopSearchInputQuery = '';
  let isShopAutocompleteOpen = false;
  let userIdSearch = '';
  let userSearchInputQuery = '';
  let selectedUserCandidate = null; // { type: 'member'|'guest', id, name, email, phone, status, registeredAt, lastLogin, noShows, shopName, date, time }
  let isUserCandidateOpen = false;
  let userSearchCandidates = { members: [], guestBookings: [] };
  let isGlobalSearchCandidateOpen = false;
  let globalSearchCandidates = { members: [], guestBookings: [] };
  let searchQuery = '';
  let userSearchKeyType = 'email'; // 'email', 'phone', 'user_id', 'reservation_no' (BD §3.34 ②)
  let shopScopeShopOps = true; // この店舗の操作 (fixed ON per BD §3.34 ②)
  let shopScopeContracts = true; // 契約・オーナーの操作 (ON by default per BD §3.34 ②)
  let shopScopeStaffLogins = true; // 所属スタッフのログイン (ON by default per BD §3.34 ②)
  let shopStaffFilter = 'ALL'; // スタッフで絞る (select per BD §3.34 ②)
  let lastSearchedPersonalInfoKey = '';
  let piiDebounceTimer = null;

  // Session & authorization simulation (BD §3.34: operator / system_admin)
  let currentAdminRole = 'operator'; // 'operator' | 'system_admin'
  let exportIncludeRequestBody = false; // BD §3.34 ⑨ (gated by system_admin, default false)

  let selectedLogId = null;
  let isExporting = false;
  let showExportConfirmModal = false;
  let ipWhitelisted = true; // Security IP Whitelist simulation state
  let currentPage = 1;
  const PAGE_SIZE = 10;
  let hasParsedInitialUrl = false;

  // Active cell popover state
  let activeCellPopover = null; // { logId, field, value, label, x, y }

  // ── Sync log_id to URL Hash without page reload ──
  function syncLogIdToUrl(logId) {
    if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
    try {
      const hash = window.location.hash || '';
      const qIndex = hash.indexOf('?');
      const basePath = qIndex !== -1 ? hash.substring(0, qIndex) : hash;
      const queryString = qIndex !== -1 ? hash.substring(qIndex + 1) : '';
      const usp = new URLSearchParams(queryString);

      if (logId) {
        usp.set('log_id', logId);
        usp.delete('logId');
      } else {
        usp.delete('log_id');
        usp.delete('logId');
      }

      const newQuery = usp.toString();
      const newHash = newQuery ? `${basePath}?${newQuery}` : basePath;
      if (newHash !== hash) {
        window.history.replaceState(null, '', newHash);
      }
    } catch (e) {
      console.warn('Failed to sync log_id to URL:', e);
    }
  }

  // ── BD §3.34 ②: Sync user_id to URL Hash without PII (no email/phone in URL) ──
  function syncUserIdToUrl(userId) {
    if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
    try {
      const hash = window.location.hash || '';
      const qIndex = hash.indexOf('?');
      const basePath = qIndex !== -1 ? hash.substring(0, qIndex) : hash;
      const queryString = qIndex !== -1 ? hash.substring(qIndex + 1) : '';
      const usp = new URLSearchParams(queryString);

      if (userId) {
        usp.set('user_id', userId);
        usp.delete('userId');
        usp.delete('email');
        usp.delete('phone');
      } else {
        usp.delete('user_id');
        usp.delete('userId');
      }

      const newQuery = usp.toString();
      const newHash = newQuery ? `${basePath}?${newQuery}` : basePath;
      if (newHash !== hash) {
        window.history.replaceState(null, '', newHash);
      }
    } catch (e) {
      console.warn('Failed to sync user_id to URL:', e);
    }
  }

  // Helper to mask personal data in audit trail (BD §3.34 ② & ③)
  function maskPersonalInfoString(str) {
    if (!str) return '';
    const trimmed = str.trim();
    if (trimmed.includes('@')) {
      const parts = trimmed.split('@');
      const namePart = parts[0];
      const domain = parts[1] || '';
      const maskedName = namePart.length <= 2 ? namePart[0] + '***' : namePart.substring(0, 2) + '***' + namePart.slice(-1);
      return `${maskedName}@${domain}`;
    }
    const digitsOnly = trimmed.replace(/\D/g, '');
    if (digitsOnly.length >= 7) {
      return digitsOnly.substring(0, 3) + '****' + digitsOnly.slice(-2);
    }
    return trimmed.length <= 3 ? '***' : trimmed.substring(0, 2) + '***';
  }

  // BD §3.34 ② & ③: Audit Personal Info Query (CHK-SCR-AD07-AUTH-006)
  function auditPersonalInfoQuery(queryStr, searchType = 'user_search') {
    if (!queryStr || !MockData.auditLogs) return;
    const trimmed = queryStr.trim();
    if (trimmed.length < 4) return;

    // Check if query looks like email (@) or phone number (>= 7 digits)
    const isEmail = trimmed.includes('@');
    const digitsCount = (trimmed.match(/\d/g) || []).length;
    const isPhone = digitsCount >= 7 && (trimmed.startsWith('09') || trimmed.startsWith('+') || trimmed.includes('-'));

    if (!isEmail && !isPhone) return;

    const masked = maskPersonalInfoString(trimmed);
    if (lastSearchedPersonalInfoKey === masked) return; // Prevent duplicate consecutive logs
    lastSearchedPersonalInfoKey = masked;

    const piiAuditLog = {
      id: `OPLOG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      created_at: new Date().toISOString(),
      partition_name: 'operation_logs_y2026m07',
      actor_type: currentAdminRole,
      actor_id: currentAdminRole === 'system_admin' ? 'admin-1' : 'op-1',
      actor_name: currentAdminRole === 'system_admin' ? 'System Administrator' : 'ဒေါ်ဖြူဖြူသန်း',
      action: 'search_logs_by_personal_info',
      category: 'data_access',
      severity: 'warning',
      target_type: 'users',
      target_id: 'query',
      target_name: `Personal Data Query (${isEmail ? 'Email' : 'Phone'})`,
      request_id: `req_pii_${Math.random().toString(36).substring(2, 10)}`,
      ip_address: '203.81.72.10',
      user_agent: (typeof navigator !== 'undefined' && navigator.userAgent) || 'Mozilla/5.0 Admin',
      status: 'completed',
      type: 'search_logs_by_personal_info',
      operator: currentAdminRole === 'system_admin' ? 'System Administrator' : 'ဒေါ်ဖြူဖြူသန်း',
      target: `Personal Data Query (${isEmail ? 'Email' : 'Phone'})`,
      timestamp: new Date().toISOString(),
      request_body: {
        search_origin: searchType,
        query_type: isEmail ? 'email' : 'phone',
        query_masked: masked,
        audit_note: 'Audit requirement per BD §3.34 ② & ③: Personal info query logged with masked value.'
      }
    };
    MockData.auditLogs.unshift(piiAuditLog);
  }

  // BD §3.34 ⑧: Open log drawer and record view_log_detail audit event (CHK-SCR-AD07-AUTH-005)
  function openLogModal(id) {
    selectedLogId = id;
    syncLogIdToUrl(id);

    if (id && MockData.auditLogs) {
      const targetLog = MockData.auditLogs.find(l => (l.id === id || String(l.id) === String(id)));
      // Avoid duplicate view logs for rapid clicks on the same item within 5 seconds
      const recentView = MockData.auditLogs.slice(0, 5).find(l => l.action === 'view_log_detail' && l.target_id === String(id));
      if (!recentView) {
        const viewAuditLog = {
          id: `OPLOG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
          created_at: new Date().toISOString(),
          partition_name: 'operation_logs_y2026m07',
          actor_type: currentAdminRole,
          actor_id: currentAdminRole === 'system_admin' ? 'admin-1' : 'op-1',
          actor_name: currentAdminRole === 'system_admin' ? 'System Administrator' : 'ဒေါ်ဖြူဖြူသန်း',
          action: 'view_log_detail',
          category: 'data_access',
          severity: 'info',
          target_type: 'operation_logs',
          target_id: String(id),
          target_name: targetLog ? `Audit Log #${targetLog.id}` : `Log #${id}`,
          request_id: `req_view_${Math.random().toString(36).substring(2, 10)}`,
          ip_address: '203.81.72.10',
          user_agent: (typeof navigator !== 'undefined' && navigator.userAgent) || 'Mozilla/5.0 Admin',
          status: 'completed',
          type: 'view_log_detail',
          operator: currentAdminRole === 'system_admin' ? 'System Administrator' : 'ဒေါ်ဖြူဖြူသန်း',
          target: targetLog ? `Audit Log #${targetLog.id}` : `Log #${id}`,
          timestamp: new Date().toISOString(),
          request_body: {
            viewed_log_id: String(id),
            has_request_body: !!(targetLog && targetLog.request_body),
            action: 'view_log_detail',
            audit_note: 'PDPA Section 24: Masked payload summary inspection logged.'
          }
        };
        MockData.auditLogs.unshift(viewAuditLog);
      }
    }

    render();
  }

  // ── Effective Admin Role Helper (syncs with Router / StateDock) ──
  function getEffectiveAdminRole() {
    try {
      if (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') {
        const auth = Router.getAuth();
        if (auth && (auth.role === 'operator' || auth.role === 'system_admin')) {
          return auth.role;
        }
      }
      if (typeof sessionStorage !== 'undefined') {
        const stored = sessionStorage.getItem('ez_admin_role');
        if (stored === 'operator' || stored === 'system_admin') return stored;
      }
    } catch (e) {}
    return currentAdminRole;
  }

  // ── URL Query Parameter & Deep Link Parser ──
  function parseUrlParams(params) {
    let shopId = null;
    let userId = null;
    let category = null;
    let quickView = null;
    let severity = null;
    let logId = null;
    let reservationNo = null;

    if (params && typeof params === 'object') {
      shopId = params.shop_id || params.shopId;
      userId = params.user_id || params.userId;
      category = params.category;
      quickView = params.quick_view || params.quickView;
      severity = params.severity;
      logId = params.log_id || params.logId;
      reservationNo = params.reservation_no || params.reservationNo;
    }

    if (!shopId && !userId && !category && !quickView && !severity && !logId && !reservationNo) {
      try {
        const hash = window.location.hash || '';
        const qIndex = hash.indexOf('?');
        if (qIndex !== -1) {
          const usp = new URLSearchParams(hash.substring(qIndex + 1));
          shopId = usp.get('shop_id') || usp.get('shopId');
          userId = usp.get('user_id') || usp.get('userId');
          category = usp.get('category');
          quickView = usp.get('quick_view') || usp.get('quickView');
          severity = usp.get('severity');
          logId = usp.get('log_id') || usp.get('logId');
          reservationNo = usp.get('reservation_no') || usp.get('reservationNo');
        }
      } catch (e) {}
    }

    // Reset transient deep-link filters cleanly on each route entry
    selectedLogId = logId || null;
    severityFilter = 'ALL';
    currentPage = 1;

    if (shopId) {
      viewMode = 'shop';
      shopIdSearch = shopId;
      activeQuickView = 'all';
      datePreset = 'last_30_days';
      fromDate = '2026-06-21';
      toDate = '2026-07-21';
    } else if (userId) {
      viewMode = 'user';
      userIdSearch = userId;
      activeQuickView = 'all';
    } else if (reservationNo) {
      viewMode = 'user';
      userSearchKeyType = 'reservation_no';
      userIdSearch = reservationNo;
      activeQuickView = 'all';
      datePreset = 'last_90_days';
      fromDate = '2026-04-21';
      toDate = '2026-07-21';
    } else {
      // Default from sidebar per BD §3.34: Needs Review + Last 7 Days
      viewMode = 'all';
      activeQuickView = quickView || (category || severity ? 'all' : 'needs_review');
      datePreset = 'last_7_days';
      fromDate = '2026-07-14';
      toDate = '2026-07-21';
    }

    if (category) {
      const normCat = category.toLowerCase();
      activeQuickView = (normCat === 'auth,data_access' || normCat === 'security') ? 'security' : normCat;
    }
    if (severity) {
      severityFilter = severity.toLowerCase();
      if (!category && !quickView) activeQuickView = 'all';
    }
  }

  // ── Date Range Validator (BD §3.34 ③ & ④) ──
  function validateDateRange(newFrom, newTo, showToasts = true) {
    dateRangeError = null;
    if (!newFrom || !newTo) return true;

    const dFrom = new Date(newFrom + 'T00:00:00');
    const dTo = new Date(newTo + 'T00:00:00');

    // 1. Date Order Check: From <= To
    if (dFrom > dTo) {
      dateRangeError = 'date_range';
      if (showToasts) {
        const msg = (typeof I18n !== 'undefined' && I18n.t('audit_date_range_error_desc')) || 'The start date must be earlier than or equal to the end date.';
        const title = (typeof I18n !== 'undefined' && I18n.t('audit_date_range_error_title')) || 'Date Range Error';
        if (typeof showToast === 'function') {
          showToast('error', title, msg);
        } else if (typeof Components !== 'undefined' && typeof Components.toast === 'function') {
          Components.toast({ type: 'error', title, message: msg });
        }
      }
      return false;
    }

    // 2. Maximum Window Limit Check:
    // If shop or user is specified, allowed up to 12 months (366 days). Otherwise max 3 months (93 days).
    const isTargeted = (viewMode === 'shop' && shopIdSearch.trim()) || (viewMode === 'user' && userIdSearch.trim());
    const maxDays = isTargeted ? 366 : 93;

    if (datePreset === 'all_partition' && newFrom === '2026-01-01' && newTo === '2026-12-31') {
      return true;
    }

    const diffDays = Math.ceil((dTo.getTime() - dFrom.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > maxDays) {
      dateRangeError = 'period_too_long';
      if (showToasts) {
        const maxLabel = isTargeted
          ? ((typeof I18n !== 'undefined' && I18n.t('audit_period_12_months')) || '12 months')
          : ((typeof I18n !== 'undefined' && I18n.t('audit_period_3_months')) || '3 months');
        const msg = (typeof I18n !== 'undefined' && I18n.t('audit_period_too_long_desc', { maxLabel })) || `The query period can be up to ${maxLabel}.`;
        const title = (typeof I18n !== 'undefined' && I18n.t('audit_period_too_long_title')) || 'Period Too Long';
        if (typeof showToast === 'function') {
          showToast('error', title, msg);
        } else if (typeof Components !== 'undefined' && typeof Components.toast === 'function') {
          Components.toast({ type: 'error', title, message: msg });
        }
      }
      return false;
    }

    return true;
  }

  // ── BD §3.34 ④-2: Resolve active partition(s) based on selected date range ──
  function resolvePartitionDisplay(fromStr, toStr, currentLang) {
    if (!fromStr || !toStr) {
      return { label: 'operation_logs_y2026m07', tooltip: 'operation_logs_y2026m07' };
    }
    const [startYear, startMonth] = fromStr.split('-').map(Number);
    const [endYear, endMonth] = toStr.split('-').map(Number);

    if (isNaN(startYear) || isNaN(startMonth) || isNaN(endYear) || isNaN(endMonth)) {
      return { label: 'operation_logs_y2026m07', tooltip: 'operation_logs_y2026m07' };
    }

    const partitions = [];
    let curY = startYear;
    let curM = startMonth;
    while (curY < endYear || (curY === endYear && curM <= endMonth)) {
      const mStr = String(curM).padStart(2, '0');
      partitions.push(`operation_logs_y${curY}m${mStr}`);
      curM++;
      if (curM > 12) {
        curM = 1;
        curY++;
      }
      if (partitions.length > 60) break;
    }

    if (partitions.length <= 1) {
      const singleName = partitions[0] || 'operation_logs_y2026m07';
      return {
        label: singleName,
        tooltip: singleName
      };
    } else {
      const yearLabel = startYear === endYear ? `${startYear}` : `${startYear}-${endYear}`;
      const badgeText = (currentLang === 'ja')
        ? `${partitions.length} パーティション (${yearLabel})`
        : `${partitions.length} Partitions (${yearLabel})`;
      return {
        label: badgeText,
        tooltip: partitions.join(', ')
      };
    }
  }

  // ── BD §3.34 ②: Canonical Shop Directory with Closed Status Support ──
  const shopDirectory = [
    {
      id: 'r1',
      name: 'The Glass Pavilion',
      name_mm: 'မှန်ခန်းမ',
      slug: 'glass-pavilion',
      area: 'Bahan',
      area_mm: 'ဗဟန်း',
      status: 'active',
      owner: 'Daw Win Mar',
      ownerId: 'own-1',
      subscriptionId: 'sub-r1',
      plan: 'Standard',
      staffCount: 4,
      staffIds: ['stf-1', 'acc-002', 'acc-003']
    },
    {
      id: 'r2',
      name: 'Golden Mandalay',
      name_mm: 'ရွှေမန္တလေး',
      slug: 'golden-mandalay',
      area: 'Kamayut',
      area_mm: 'ကမာရွတ်',
      status: 'active',
      owner: 'U Thant',
      ownerId: 'own-2',
      subscriptionId: 'sub-r2',
      plan: 'Starter',
      staffCount: 3,
      staffIds: ['stf-2', 'acc-004']
    },
    {
      id: 'r3',
      name: 'Sakura Garden',
      name_mm: 'ချယ်ရီပန်းခြံ',
      slug: 'sakura-garden',
      area: 'Sanchaung',
      area_mm: 'စမ်းချောင်း',
      status: 'closed', // Closed shop per BD §3.34 ②: 閉店済み(closed)も候補に出す
      owner: 'U Hla Win',
      ownerId: 'own-3',
      subscriptionId: 'sub-r3',
      plan: 'Standard',
      staffCount: 2,
      staffIds: ['acc-006']
    },
    {
      id: 'r4',
      name: 'Spice Route',
      name_mm: 'အမွှေးအကြိုင်လမ်းကြောင်း',
      slug: 'spice-route',
      area: 'Dagon',
      area_mm: 'ဒဂုံ',
      status: 'active',
      owner: 'Daw Khin',
      ownerId: 'own-4',
      subscriptionId: 'sub-r4',
      plan: 'Starter',
      staffCount: 3,
      staffIds: ['acc-007']
    },
    {
      id: 'r5',
      name: 'Lakeview Terrace',
      name_mm: 'ရေကန်ရှုခင်း',
      slug: 'lakeview-terrace',
      area: 'Mayangone',
      area_mm: 'မရမ်းကုန်း',
      status: 'active',
      owner: 'Ko Min Thu',
      ownerId: 'own-5',
      subscriptionId: 'sub-r5',
      plan: 'Enterprise',
      staffCount: 5,
      staffIds: ['acc-009']
    },
    {
      id: 'r6',
      name: 'Street Bites Cafe',
      name_mm: 'လမ်းဘေးစားဖိုခေါင်',
      slug: 'street-bites-cafe',
      area: 'Hlaing',
      area_mm: 'လှိုင်',
      status: 'closed', // Closed shop
      owner: 'Daw Aye',
      ownerId: 'own-6',
      subscriptionId: 'sub-r6',
      plan: 'Starter',
      staffCount: 2,
      staffIds: ['acc-010']
    }
  ];

  function getShopDetails(shopIdOrSlug) {
    if (!shopIdOrSlug) return null;
    const s = shopIdOrSlug.trim().toLowerCase();
    return shopDirectory.find(shp =>
      shp.id.toLowerCase() === s ||
      shp.slug.toLowerCase() === s ||
      shp.name.toLowerCase() === s ||
      (shp.name_mm && shp.name_mm === shopIdOrSlug.trim())
    ) || {
      id: shopIdOrSlug,
      name: shopIdOrSlug,
      name_mm: shopIdOrSlug,
      slug: shopIdOrSlug,
      area: 'Yangon',
      area_mm: 'ရန်ကုန်',
      status: 'active',
      owner: 'Shop Owner',
      ownerId: 'own-generic',
      subscriptionId: 'sub-generic',
      plan: 'Standard',
      staffCount: 1,
      staffIds: []
    };
  }

  function getMatchingShops(query) {
    if (!query || !query.trim()) return shopDirectory;
    const q = query.trim().toLowerCase();
    return shopDirectory.filter(shp =>
      shp.id.toLowerCase().includes(q) ||
      shp.name.toLowerCase().includes(q) ||
      (shp.name_mm && shp.name_mm.includes(q)) ||
      shp.slug.toLowerCase().includes(q) ||
      shp.area.toLowerCase().includes(q) ||
      (shp.area_mm && shp.area_mm.includes(q))
    );
  }

  // ── BD §3.34 ②: User & Guest Candidate Directory & Exact-Match Lookup ──
  function getUserDetails(userId) {
    if (!userId) return null;
    const adminUsers = (typeof MockData !== 'undefined' && MockData.adminUsers) || [];
    const found = adminUsers.find(u => u.id === userId || (u.id && u.id.toLowerCase() === userId.toLowerCase()));
    if (found) return found;
    return {
      id: userId,
      name: userId,
      status: 'active',
      registeredAt: '2026-01-15',
      lastLogin: '2026-07-20T14:30:00',
      no_show_count: 0
    };
  }

  function findUserOrGuestCandidates(keyType, query) {
    if (!query || !query.trim()) return { members: [], guestBookings: [] };
    const rawQ = query.trim();
    const qLower = rawQ.toLowerCase();
    const digitsOnly = rawQ.replace(/\D/g, '');

    const adminUsers = (typeof MockData !== 'undefined' && MockData.adminUsers) || [];
    const reservations = (typeof MockData !== 'undefined' && MockData.reservations) || [];
    const shopReservations = (typeof MockData !== 'undefined' && MockData.shopReservations) || [];
    const allReservations = [...reservations, ...shopReservations];
    const auditLogs = (typeof MockData !== 'undefined' && MockData.auditLogs) || [];

    let matchedMembers = [];
    let matchedGuests = [];

    if (keyType === 'email') {
      // BD §3.34 ②: メール=完全一致(大文字小文字を区別しない)
      matchedMembers = adminUsers.filter(u => u.email && u.email.toLowerCase() === qLower);
    } else if (keyType === 'phone') {
      // BD §3.34 ②: 電話=正規化後に完全一致
      matchedMembers = adminUsers.filter(u => {
        const uDigits = (u.phone || '').replace(/\D/g, '');
        return uDigits && (uDigits === digitsOnly || (digitsOnly.length >= 7 && (uDigits.endsWith(digitsOnly) || digitsOnly.endsWith(uDigits))));
      });
      allReservations.forEach(r => {
        const rDigits = (r.phone || '').replace(/\D/g, '');
        if (rDigits && (rDigits === digitsOnly || (digitsOnly.length >= 7 && (rDigits.endsWith(digitsOnly) || digitsOnly.endsWith(rDigits))))) {
          if (!matchedGuests.some(g => g.id === r.id)) {
            matchedGuests.push({
              id: r.id,
              shopName: r.shopName || (r.shopId ? (getShopDetails(r.shopId) && getShopDetails(r.shopId).name) : 'Restaurant'),
              shopName_mm: r.shopName_mm || '',
              date: r.date || '2026-07-20',
              time: r.time || '19:00',
              name: r.name || 'Guest Customer',
              phone: r.phone,
              status: r.status || 'confirmed'
            });
          }
        }
      });
      auditLogs.forEach(l => {
        if (l.request_body && l.request_body.guest_phone) {
          const gDigits = l.request_body.guest_phone.replace(/\D/g, '');
          if (gDigits && (gDigits === digitsOnly || (digitsOnly.length >= 7 && (gDigits.endsWith(digitsOnly) || digitsOnly.endsWith(gDigits))))) {
            const resId = l.target_id || l.request_body.reservation_id;
            if (resId && !matchedGuests.some(g => g.id === resId)) {
              matchedGuests.push({
                id: resId,
                shopName: l.shop_name || 'Golden Duck',
                shopName_mm: 'ရွှေဘဲ',
                date: (l.timestamp || l.created_at || '2026-07-21').split('T')[0],
                time: '10:15',
                name: l.actor_name || 'Guest Customer',
                phone: l.request_body.guest_phone,
                status: 'cancelled'
              });
            }
          }
        }
      });
    } else if (keyType === 'user_id') {
      // BD §3.34 ②: ユーザーID=UUID / ID完全一致
      matchedMembers = adminUsers.filter(u => u.id && u.id.toLowerCase() === qLower);
      if (matchedMembers.length === 0 && rawQ.length >= 3) {
        matchedMembers = [{
          id: rawQ,
          name: rawQ,
          email: `${rawQ}@example.com`,
          phone: '+95 9 000 000 000',
          status: 'active',
          registeredAt: '2026-01-15',
          lastLogin: '2026-07-20T14:30:00',
          no_show_count: 0
        }];
      }
    } else if (keyType === 'reservation_no') {
      // BD §3.34 ②: 予約番号=完全一致
      allReservations.forEach(r => {
        if (r.id && r.id.toLowerCase() === qLower) {
          matchedGuests.push({
            id: r.id,
            shopName: r.shopName || (r.shopId ? (getShopDetails(r.shopId) && getShopDetails(r.shopId).name) : 'Restaurant'),
            shopName_mm: r.shopName_mm || '',
            date: r.date || '2026-07-20',
            time: r.time || '19:00',
            name: r.name || 'Customer',
            phone: r.phone,
            status: r.status || 'confirmed'
          });
        }
      });
      auditLogs.forEach(l => {
        const resId = l.target_id || (l.request_body && l.request_body.reservation_id);
        if (resId && resId.toLowerCase() === qLower) {
          if (!matchedGuests.some(g => g.id === resId)) {
            matchedGuests.push({
              id: resId,
              shopName: l.shop_name || 'Restaurant',
              shopName_mm: '',
              date: (l.timestamp || l.created_at || '2026-07-21').split('T')[0],
              time: '10:15',
              name: l.actor_name || 'Guest Customer',
              phone: (l.request_body && l.request_body.guest_phone) || '',
              status: l.action === 'cancel_guest_reservation' ? 'cancelled' : 'confirmed'
            });
          }
        }
      });
    }

    return { members: matchedMembers, guestBookings: matchedGuests };
  }

  // ── BD §3.34 ②: Dynamic Shop Staff Options ──
  function getShopStaffOptions() {
    const activeShop = getShopDetails(shopIdSearch);
    const allLogs = (typeof MockData !== 'undefined' && MockData.auditLogs) || [];
    const currentLang = (typeof I18n !== 'undefined' && I18n.currentLang) || 'en';
    const isMm = currentLang === 'mm';
    const isJa = currentLang === 'ja';

    const staffMap = new Map();

    if (activeShop) {
      allLogs.forEach(l => {
        const isShopMatch = (l.shop_id && l.shop_id.toLowerCase() === activeShop.id.toLowerCase()) ||
          (l.target_type === 'shops' && l.target_id && l.target_id.toLowerCase() === activeShop.id.toLowerCase()) ||
          (l.target_name && (l.target_name.toLowerCase().includes(activeShop.name.toLowerCase()) || (activeShop.name_mm && l.target_name.includes(activeShop.name_mm)))) ||
          (l.request_body && l.request_body.shop_id && l.request_body.shop_id.toLowerCase() === activeShop.id.toLowerCase()) ||
          (l.category === 'auth' && l.actor_type === 'shop_staff' && activeShop.staffIds && activeShop.staffIds.some(sid => (l.actor_id && l.actor_id.toLowerCase() === sid.toLowerCase())));

        if (isShopMatch && (l.actor_type === 'shop_staff' || l.actor_type === 'shop_owner')) {
          const rawName = l.actor_name || l.operator;
          if (rawName) {
            const baseName = rawName.replace(/\s*\([^)]*\)/g, '').trim();
            if (!staffMap.has(baseName)) {
              staffMap.set(baseName, {
                value: baseName,
                label: rawName
              });
            }
          }
        }
      });

      // Also ensure activeShop known staff are available (e.g. past or deleted staff per BD §3.34 ②)
      if (activeShop.id === 'r1') {
        if (!staffMap.has('Aung Kyaw')) staffMap.set('Aung Kyaw', { value: 'Aung Kyaw', label: 'Aung Kyaw (Staff)' });
        if (!staffMap.has('Ma Thida')) staffMap.set('Ma Thida', { value: 'Ma Thida', label: 'Ma Thida (Staff)' });
        if (!staffMap.has('Ko Zaw Lin')) staffMap.set('Ko Zaw Lin', { value: 'Ko Zaw Lin', label: 'Ko Zaw Lin (Staff - Transferred)' });
        if (!staffMap.has('Daw Win Mar')) staffMap.set('Daw Win Mar', { value: 'Daw Win Mar', label: 'Daw Win Mar (Owner)' });
      } else if (activeShop.id === 'r2') {
        if (!staffMap.has('Ma Hnin Hnin')) staffMap.set('Ma Hnin Hnin', { value: 'Ma Hnin Hnin', label: 'Ma Hnin Hnin (Staff)' });
        if (!staffMap.has('Ko Tun Tun')) staffMap.set('Ko Tun Tun', { value: 'Ko Tun Tun', label: 'Ko Tun Tun (Staff)' });
        if (!staffMap.has('U Thant')) staffMap.set('U Thant', { value: 'U Thant', label: 'U Thant (Owner)' });
      } else if (activeShop.id === 'r3') {
        if (!staffMap.has('Ma Aye Aye')) staffMap.set('Ma Aye Aye', { value: 'Ma Aye Aye', label: 'Ma Aye Aye (Staff - Resigned)' });
        if (!staffMap.has('U Hla Win')) staffMap.set('U Hla Win', { value: 'U Hla Win', label: 'U Hla Win (Owner)' });
      }
    }

    const options = [
      { value: 'ALL', label: (isJa ? 'すべてのスタッフ' : isMm ? 'ဝန်ထမ်း အားလုံး' : 'All Staff Accounts') }
    ];

    staffMap.forEach(item => {
      options.push({ value: item.value, label: item.label });
    });

    return options;
  }

  // ── Icon Helper (AD-18 Standard) ──────────────────────────────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size);
    }
    return '';
  }

  // ── Custom Select Helper (Components.customSelect with graceful fallback) ──
  function renderCustomSelect(config) {
    if (typeof Components !== 'undefined' && typeof Components.customSelect === 'function') {
      return Components.customSelect(config);
    }
    return `
      <select id="${config.id}" class="ad08-form-control" onchange="${config.onChange}(this.value)">
        ${(config.options || []).map(o => `<option value="${o.value}" ${String(config.value) === String(o.value) ? 'selected' : ''}>${o.label}</option>`).join('')}
      </select>
    `;
  }

  // ── Uninterrupted Focus & Caret Preservation Helper ──
  let activeInputState = null;
  function saveActiveFocus() {
    if (typeof document !== 'undefined' && document.activeElement && document.activeElement.id) {
      activeInputState = {
        id: document.activeElement.id,
        start: document.activeElement.selectionStart,
        end: document.activeElement.selectionEnd
      };
    } else {
      activeInputState = null;
    }
  }

  function restoreActiveFocus() {
    if (activeInputState && typeof document !== 'undefined') {
      const el = document.getElementById(activeInputState.id);
      if (el) {
        try {
          el.focus();
          if (activeInputState.start !== null && activeInputState.end !== null) {
            el.setSelectionRange(activeInputState.start, activeInputState.end);
          }
        } catch (e) {}
      }
    }
  }

  // Calculate stats dynamically for KPI Cards
  function getStats() {
    const logs = MockData.auditLogs || [];
    const total = logs.length;
    const criticalCount = logs.filter(l => l.severity === 'critical').length;
    const warningCount = logs.filter(l => l.severity === 'warning').length;
    const infoCount = logs.filter(l => !l.severity || l.severity === 'info').length;
    const exportsCount = logs.filter(l => l.action === 'export_rpt10' || l.action === 'export_operation_logs' || l.category === 'data_access').length;
    return { total, criticalCount, warningCount, infoCount, exportsCount };
  }

  // ── Auto-Detect Query Type (BD §3.34 ③) ──
  function detectSearchQueryType(q) {
    if (!q || !q.trim()) return null;
    const s = q.trim();
    if (/^RES-\d+/i.test(s)) return { type: 'reservation_no', label: '予約番号として検索', labelEn: 'Search as Booking No.', labelMm: 'ဘွတ်ကင်နံပါတ်ဖြင့် ရှာဖွေမည်' };
    if (s.includes('@')) return { type: 'email', label: 'メールアドレスとして検索', labelEn: 'Search as Email', labelMm: 'အီးမေးလ်ဖြင့် ရှာဖွေမည်' };
    if (/^[0-9+\-\s]{7,}$/.test(s)) return { type: 'phone', label: '電話番号として検索', labelEn: 'Search as Phone Number', labelMm: 'ဖုန်းနံပါတ်ဖြင့် ရှာဖွေမည်' };
    if (/^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d+)?$/.test(s)) return { type: 'ip', label: 'IPアドレスとして検索', labelEn: 'Search as IP Address', labelMm: 'IP လိပ်စာဖြင့် ရှာဖွေမည်' };
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return { type: 'uuid', label: 'ID (UUID) として検索', labelEn: 'Search as ID (UUID)', labelMm: 'ID (UUID) ဖြင့် ရှာဖွေမည်' };
    if (/^req_/i.test(s)) return { type: 'request_id', label: 'リクエストIDとして検索', labelEn: 'Search as Request ID', labelMm: 'Request ID ဖြင့် ရှာဖွေမည်' };
    if (/^OPLOG-/i.test(s) || /^\d{1,6}$/.test(s)) return { type: 'log_id', label: 'ログIDとして検索', labelEn: 'Search as Log ID', labelMm: 'Log ID ဖြင့် ရှာဖွေမည်' };
    return { type: 'text', label: '店舗名・人名として検索', labelEn: 'Search as Shop/Person Name', labelMm: 'ဆိုင်အမည် / လူပုဂ္ဂိုလ်ဖြင့် ရှာဖွေမည်' };
  }

  // ── Section ⑥: Detect Suspicious Access Indicators (BD §3.34 ⑥) ──
  function detectSuspiciousIndicators(logs) {
    const indicators = [];
    if (!logs || logs.length === 0) return indicators;

    // 1. Same IP login failures >= 10 in 1 hour
    const ipFailures = {};
    logs.forEach(l => {
      if ((l.action === 'login_failed' || l.action === 'login_2fa_failed') && l.ip_address) {
        if (!ipFailures[l.ip_address]) {
          ipFailures[l.ip_address] = { count: 0, accounts: new Set() };
        }
        ipFailures[l.ip_address].count++;
        if (l.target_id) ipFailures[l.ip_address].accounts.add(l.target_id);
      }
    });

    Object.keys(ipFailures).forEach(ip => {
      if (ipFailures[ip].count >= 10) {
        indicators.push({
          type: 'ip_burst',
          severity: 'warning',
          title: '同一IPからのログイン失敗集中',
          titleJa: '同一IPからのログイン失敗集中',
          titleEn: 'Multiple Login Failures from Same IP',
          titleMm: 'IP တစ်ခုတည်းမှ ဝင်ရောက်မှု အကြိမ်ကြိမ် မအောင်မြင်ခြင်း',
          desc: `IP ${ip} から短時間に ${ipFailures[ip].count}件の失敗 (対象 ${ipFailures[ip].accounts.size} アカウント)`,
          descJa: `IP ${ip} から短時間に ${ipFailures[ip].count}件の失敗 (対象 ${ipFailures[ip].accounts.size} アカウント)`,
          descEn: `${ipFailures[ip].count} failures in short window from IP ${ip} (Target: ${ipFailures[ip].accounts.size} accounts)`,
          descMm: `IP ${ip} မှ ${ipFailures[ip].count} ကြိမ် မအောင်မြင်ပါ (ပစ်မှတ် အကောင့် ${ipFailures[ip].accounts.size} ခု)`,
          actionLabel: `IP ${ip} で絞り込む`,
          actionLabelJa: `IP ${ip} で絞り込む`,
          actionLabelEn: `Filter by IP ${ip}`,
          actionLabelMm: `IP ${ip} ဖြင့် စစ်ထုတ်မည်`,
          filterKey: 'ip',
          filterValue: ip
        });
      }
    });

    // 2. Account targeted by >= 3 IPs
    const accountIps = {};
    logs.forEach(l => {
      if ((l.action === 'login_failed' || l.action === 'login_2fa_failed') && l.target_id && l.ip_address) {
        if (!accountIps[l.target_id]) {
          accountIps[l.target_id] = { name: l.target_name || l.target_id, ips: new Set(), total: 0 };
        }
        accountIps[l.target_id].ips.add(l.ip_address);
        accountIps[l.target_id].total++;
      }
    });

    Object.keys(accountIps).forEach(tid => {
      if (accountIps[tid].ips.size >= 3) {
        indicators.push({
          type: 'multi_ip_attack',
          severity: 'warning',
          title: '1アカウントへの複数IPからの失敗',
          titleJa: '1アカウントへの複数IPからの失敗',
          titleEn: 'Login Failures Across Multiple IPs for One Account',
          titleMm: 'အကောင့်တစ်ခုတည်းသို့ မတူညီသော IP များစွာမှ ဝင်ရောက်ရန် ကြိုးပမ်းခြင်း',
          desc: `${accountIps[tid].name} に対し ${accountIps[tid].ips.size}箇所のIPから計${accountIps[tid].total}回の失敗`,
          descJa: `${accountIps[tid].name} に対し ${accountIps[tid].ips.size}箇所のIPから計${accountIps[tid].total}回の失敗`,
          descEn: `${accountIps[tid].total} failures across ${accountIps[tid].ips.size} distinct IPs for ${accountIps[tid].name}`,
          descMm: `${accountIps[tid].name} သို့ IP ${accountIps[tid].ips.size} ခုမှ စုစုပေါင်း ${accountIps[tid].total} ကြိမ် ကြိုးပမ်းထားသည်`,
          actionLabel: 'このアカウントで絞り込む',
          actionLabelJa: 'このアカウントで絞り込む',
          actionLabelEn: 'Filter by this Account',
          actionLabelMm: 'ဤအကောင့်ဖြင့် စစ်ထုတ်မည်',
          filterKey: 'target_id',
          filterValue: tid
        });
      }
    });

    // 3. Blocked unauthorized IP access (login_blocked_ip) >= 1
    const blockedEvents = logs.filter(l => l.action === 'login_blocked_ip');
    if (blockedEvents.length > 0) {
      const topIp = blockedEvents[0].ip_address || '45.133.1.99';
      const topActor = blockedEvents[0].actor_name || blockedEvents[0].operator || 'Operator';
      indicators.push({
        type: 'blocked_ip',
        severity: 'critical',
        title: '運営画面への許可外アクセス',
        titleJa: '運営画面への許可外アクセス',
        titleEn: 'Unauthorized Admin Access Blocked',
        titleMm: 'ခွင့်ပြုချက်မရှိသော IP မှ Admin စနစ်သို့ ဝင်ရောက်မှု တားဆီးထားခြင်း',
        desc: `運営者: ${topActor} · IP: ${topIp} (${blockedEvents.length}件のアクセス遮断)`,
        descJa: `運営者: ${topActor} · IP: ${topIp} (${blockedEvents.length}件のアクセス遮断)`,
        descEn: `Operator: ${topActor} · IP: ${topIp} (${blockedEvents.length} blocked unauthorized attempts)`,
        descMm: `စီမံခန့်ခွဲသူ: ${topActor} · IP: ${topIp} (${blockedEvents.length} ကြိမ် တားဆီးထားပါသည်)`,
        actionLabel: '許可外アクセスで絞り込む',
        actionLabelJa: '許可外アクセスで絞り込む',
        actionLabelEn: 'Filter by Blocked Access',
        actionLabelMm: 'တားဆီးခံရသော ဝင်ရောက်မှုဖြင့် စစ်ထုတ်မည်',
        filterKey: 'action',
        filterValue: 'login_blocked_ip'
      });
    }

    // 4. Mass personal info access (reveal_user_email >= 20)
    const emailReveals = {};
    logs.forEach(l => {
      if (l.action === 'reveal_user_email' && l.actor_name) {
        emailReveals[l.actor_name] = (emailReveals[l.actor_name] || 0) + 1;
      }
    });
    Object.keys(emailReveals).forEach(actor => {
      if (emailReveals[actor] >= 20) {
        indicators.push({
          type: 'mass_data_access',
          severity: 'warning',
          title: '個人情報の大量閲覧',
          titleJa: '個人情報の大量閲覧',
          titleEn: 'Mass Personal Data Access',
          titleMm: 'ကိုယ်ရေးကိုယ်တာ အချက်အလက်များ အမြောက်အမြား ကြည့်ရှုမှု',
          desc: `運営者 ${actor} が短時間に ${emailReveals[actor]}件のメールアドレスを開示`,
          descJa: `運営者 ${actor} が短時間に ${emailReveals[actor]}件のメールアドレスを開示`,
          descEn: `Operator ${actor} revealed ${emailReveals[actor]} user emails in short duration`,
          descMm: `စီမံခန့်ခွဲသူ ${actor} မှ ${emailReveals[actor]} ကြိမ် ကြည့်ရှုထားပါသည်`,
          actionLabel: `${actor} で絞り込む`,
          actionLabelJa: `${actor} で絞り込む`,
          actionLabelEn: `Filter by ${actor}`,
          actionLabelMm: `${actor} ဖြင့် စစ်ထုတ်မည်`,
          filterKey: 'actor_name',
          filterValue: actor
        });
      }
    });

    return indicators;
  }

  // ── Filter Base Logs by All Active Conditions ──
  function getFilteredLogs() {
    let list = [...(MockData.auditLogs || [])];

    // Filter by Date Range (created_at)
    if (!validateDateRange(fromDate, toDate, false)) {
      return [];
    }
    if (fromDate) {
      list = list.filter(l => {
        const d = (l.created_at || l.timestamp || '').split('T')[0];
        return d >= fromDate;
      });
    }
    if (toDate) {
      list = list.filter(l => {
        const d = (l.created_at || l.timestamp || '').split('T')[0];
        return d <= toDate;
      });
    }

    // Filter by View Mode (Origin per BD §3.34 ②)
    if (viewMode === 'shop') {
      const sq = shopIdSearch.trim().toLowerCase();
      const activeShop = sq ? getShopDetails(sq) : null;
      list = list.filter(l => {
        if (activeShop) {
          const shopIdMatch = l.shop_id && l.shop_id.toLowerCase() === activeShop.id.toLowerCase();
          const shopTargetMatch = (l.target_type === 'shops' && l.target_id && l.target_id.toLowerCase() === activeShop.id.toLowerCase());
          const shopNameMatch = (l.target_name && (l.target_name.toLowerCase().includes(activeShop.name.toLowerCase()) || (activeShop.name_mm && l.target_name.includes(activeShop.name_mm))));
          const shopBodyMatch = (l.request_body && l.request_body.shop_id && l.request_body.shop_id.toLowerCase() === activeShop.id.toLowerCase());

          // Scope 1: この店舗の操作 (shop_id = 選択店舗 - Fixed ON per BD §3.34 ②)
          const matchShopOps = shopScopeShopOps && (shopIdMatch || shopTargetMatch || shopNameMatch || shopBodyMatch);

          // Scope 2: 契約・オーナーの操作 (target_type='subscriptions' AND target_id = 店舗の契約ID または target_type='owners' AND target_id = 店舗のオーナーID - per BD §3.34 ②)
          const matchContracts = shopScopeContracts && (
            (l.target_type === 'subscriptions' && (l.target_id === activeShop.subscriptionId || (l.target_name && l.target_name.toLowerCase().includes(activeShop.name.toLowerCase())))) ||
            (l.target_type === 'owners' && (l.target_id === activeShop.ownerId || (l.target_name && l.target_name.toLowerCase().includes(activeShop.owner.toLowerCase()))))
          );

          // Scope 3: 所属スタッフのログイン (category='auth' AND actor_type='shop_staff' AND actor_id IN (選択店舗に現在所属中のスタッフ) - per BD §3.34 ②)
          const matchStaffLogins = shopScopeStaffLogins && (
            l.category === 'auth' && l.actor_type === 'shop_staff' &&
            (activeShop.staffIds && activeShop.staffIds.some(sid => (l.actor_id && l.actor_id.toLowerCase() === sid.toLowerCase()) || (l.actor_name && l.actor_name.toLowerCase().includes(sid.toLowerCase()))))
          );

          const scopeMatch = matchShopOps || matchContracts || matchStaffLogins;
          if (!scopeMatch) return false;
        } else {
          // When no specific shop is selected yet, match shop-related logs
          const isShopRelated = l.shop_id || l.target_type === 'shops' || l.actor_type === 'shop_staff' || l.actor_type === 'shop_owner';
          if (!isShopRelated) return false;
        }

        // Filter by Staff dropdown (スタッフで絞る: BD §3.34 ②)
        if (shopStaffFilter !== 'ALL') {
          const filterVal = shopStaffFilter.toLowerCase();
          const actorName = (l.actor_name || l.operator || '').toLowerCase();
          const actorId = (l.actor_id || '').toLowerCase();
          const isStaffMatch = actorName.includes(filterVal) || actorId === filterVal || filterVal.includes(actorName.replace(/\s*\([^)]*\)/g, '').trim());
          if (!isStaffMatch) return false;
        }
        return true;
      });
    } else if (viewMode === 'user' && (selectedUserCandidate || userIdSearch.trim())) {
      const isGuest = selectedUserCandidate
        ? selectedUserCandidate.type === 'guest'
        : (userIdSearch.trim().toLowerCase().startsWith('res-') || userSearchKeyType === 'reservation_no');
      const targetId = (selectedUserCandidate ? selectedUserCandidate.id : userIdSearch.trim()).toLowerCase();

      list = list.filter(l => {
        if (isGuest) {
          // BD §3.34 ②: ゲスト(電話番号・予約番号から) -> target_type='reservations' AND target_id IN (一致したゲスト予約)
          const isTargetMatch = l.target_type === 'reservations' && (l.target_id || '').toLowerCase() === targetId;
          const isBodyResMatch = l.request_body && l.request_body.reservation_id && l.request_body.reservation_id.toLowerCase() === targetId;
          return isTargetMatch || isBodyResMatch;
        } else {
          // BD §3.34 ②: 会員 -> subject_user_id = 選択ユーザー (本人の操作・本人の予約への店舗/運営の操作・運営がこのユーザーへ行った操作のすべて)
          const subjId = (l.subject_user_id || '').toLowerCase();
          const actId = (l.actor_id || '').toLowerCase();
          return subjId === targetId || actId === targetId;
        }
      });
    }

    // Filter by Quick View Tabs (BD §3.34 ④)
    if (activeQuickView === 'needs_review') {
      list = list.filter(l => l.severity === 'critical' || l.severity === 'warning');
    } else if (activeQuickView === 'auth') {
      list = list.filter(l => l.category === 'auth');
    } else if (activeQuickView === 'account') {
      list = list.filter(l => l.category === 'account');
    } else if (activeQuickView === 'reservation') {
      list = list.filter(l => l.category === 'reservation');
    } else if (activeQuickView === 'shop') {
      list = list.filter(l => l.category === 'shop' || l.category === 'billing');
    } else if (activeQuickView === 'data_access') {
      list = list.filter(l => l.category === 'data_access');
    } else if (activeQuickView === 'security') {
      list = list.filter(l => l.category === 'auth' || l.category === 'data_access' || l.target_type === 'admin_users');
    } else if (activeQuickView === 'system') {
      list = list.filter(l => l.category === 'system' || l.category === 'master');
    }

    // Filter by Advanced Filters
    if (severityFilter !== 'ALL') {
      list = list.filter(l => (l.severity || 'info') === severityFilter);
    }
    if (actorTypeFilter !== 'ALL') {
      list = list.filter(l => l.actor_type === actorTypeFilter);
    }
    if (actionFilter !== 'ALL') {
      list = list.filter(l => l.action === actionFilter);
    }
    if (targetTypeFilter !== 'ALL') {
      list = list.filter(l => l.target_type === targetTypeFilter);
    }
    if (targetIdQuery.trim()) {
      const tq = targetIdQuery.trim().toLowerCase();
      list = list.filter(l =>
        (l.target_id && l.target_id.toLowerCase().includes(tq)) ||
        (l.id && l.id.toLowerCase().includes(tq)) ||
        (l.request_id && l.request_id.toLowerCase().includes(tq)) ||
        (l.target_name && l.target_name.toLowerCase().includes(tq))
      );
    }

    // Filter by Integrated Search Input (BD §3.34 ③)
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(l =>
        (l.id && l.id.toLowerCase().includes(q)) ||
        (l.actor_name && l.actor_name.toLowerCase().includes(q)) ||
        (l.actor_id && l.actor_id.toLowerCase().includes(q)) ||
        (l.action && l.action.toLowerCase().includes(q)) ||
        (l.category && l.category.toLowerCase().includes(q)) ||
        (l.target_name && l.target_name.toLowerCase().includes(q)) ||
        (l.target_id && l.target_id.toLowerCase().includes(q)) ||
        (l.ip_address && l.ip_address.includes(q)) ||
        (l.request_id && l.request_id.toLowerCase().includes(q))
      );
    }

    // Filter by Excluded Conditions (BD §3.34 ⑤ & ⑦)
    excludedConditions.forEach(ex => {
      if (ex.type === 'action') {
        list = list.filter(l => l.action !== ex.value);
      } else if (ex.type === 'ip') {
        list = list.filter(l => l.ip_address !== ex.value);
      } else if (ex.type === 'actor') {
        list = list.filter(l => l.actor_name !== ex.value && l.actor_id !== ex.value);
      } else if (ex.type === 'shop') {
        list = list.filter(l => l.shop_id !== ex.value);
      } else if (ex.type === 'user') {
        list = list.filter(l => l.subject_user_id !== ex.value);
      }
    });

    // Sorting: On 'needs_review' tab, critical first, then recent. Otherwise, recent first.
    list.sort((a, b) => {
      if (activeQuickView === 'needs_review') {
        if (a.severity === 'critical' && b.severity !== 'critical') return -1;
        if (b.severity === 'critical' && a.severity !== 'critical') return 1;
      }
      const da = a.created_at || a.timestamp || '';
      const db = b.created_at || b.timestamp || '';
      return db.localeCompare(da);
    });

    return list;
  }

  // Calculate live counts for each Quick View Tab based on current origin, period & exclusions
  function getQuickViewCounts() {
    let baseList = [...(MockData.auditLogs || [])];
    if (fromDate) {
      baseList = baseList.filter(l => ((l.created_at || l.timestamp || '').split('T')[0] >= fromDate));
    }
    if (toDate) {
      baseList = baseList.filter(l => ((l.created_at || l.timestamp || '').split('T')[0] <= toDate));
    }
    if (viewMode === 'shop' && shopIdSearch.trim()) {
      const sq = shopIdSearch.trim().toLowerCase();
      baseList = baseList.filter(l => (l.shop_id && l.shop_id.toLowerCase().includes(sq)) || (l.target_name && l.target_name.toLowerCase().includes(sq)));
    } else if (viewMode === 'user' && userIdSearch.trim()) {
      const uq = userIdSearch.trim().toLowerCase();
      baseList = baseList.filter(l => (l.subject_user_id && l.subject_user_id.toLowerCase().includes(uq)) || (l.actor_name && l.actor_name.toLowerCase().includes(uq)));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      baseList = baseList.filter(l => (l.id && l.id.toLowerCase().includes(q)) || (l.actor_name && l.actor_name.toLowerCase().includes(q)) || (l.ip_address && l.ip_address.includes(q)));
    }
    excludedConditions.forEach(ex => {
      if (ex.type === 'action') baseList = baseList.filter(l => l.action !== ex.value);
      if (ex.type === 'ip') baseList = baseList.filter(l => l.ip_address !== ex.value);
    });

    const critReview = baseList.filter(l => l.severity === 'critical').length;
    const warnReview = baseList.filter(l => l.severity === 'warning').length;

    return {
      needs_review_crit: critReview,
      needs_review_warn: warnReview,
      needs_review_total: critReview + warnReview,
      auth: baseList.filter(l => l.category === 'auth').length,
      account: baseList.filter(l => l.category === 'account').length,
      reservation: baseList.filter(l => l.category === 'reservation').length,
      shop: baseList.filter(l => l.category === 'shop' || l.category === 'billing').length,
      data_access: baseList.filter(l => l.category === 'data_access').length,
      system: baseList.filter(l => l.category === 'system' || l.category === 'master').length,
      all: baseList.length
    };
  }

  // Handle Preset Changes (BD §3.34 ③: 本日 / 直近7日 / 直近30日 / 直近90日 / 当年 / 期間を指定)
  function handleDatePresetChange(preset) {
    datePreset = preset;
    currentPage = 1;
    dateRangeError = null;
    if (preset === 'today') {
      fromDate = '2026-07-21';
      toDate = '2026-07-21';
    } else if (preset === 'last_7_days') {
      fromDate = '2026-07-14';
      toDate = '2026-07-21';
    } else if (preset === 'last_30_days') {
      fromDate = '2026-06-21';
      toDate = '2026-07-21';
    } else if (preset === 'last_90_days') {
      fromDate = '2026-04-21';
      toDate = '2026-07-21';
    } else if (preset === 'all_partition') {
      fromDate = '2026-01-01';
      toDate = '2026-12-31';
    } else if (preset === 'custom') {
      // Retain current fromDate & toDate for user custom bounds
    }
    validateDateRange(fromDate, toDate, false);
    render();
  }

  // BD §3.34 ⑤: Dynamic condition relaxation guidance when 0 hits (CHK-SCR-AD07-STAT-009)
  function calculateConditionRelaxations() {
    const suggestions = [];
    const baseList = MockData.auditLogs || [];
    if (baseList.length === 0) return suggestions;

    // Helper to evaluate hypothetical count
    function testCount(overrides) {
      const testFrom = overrides.fromDate !== undefined ? overrides.fromDate : fromDate;
      const testTo = overrides.toDate !== undefined ? overrides.toDate : toDate;
      const testQuickView = overrides.quickView !== undefined ? overrides.quickView : activeQuickView;
      const testViewMode = overrides.viewMode !== undefined ? overrides.viewMode : viewMode;
      const testShopSearch = overrides.shopIdSearch !== undefined ? overrides.shopIdSearch : shopIdSearch;
      const testUserSearch = overrides.userIdSearch !== undefined ? overrides.userIdSearch : userIdSearch;
      const testActorType = overrides.actorTypeFilter !== undefined ? overrides.actorTypeFilter : actorTypeFilter;
      const testSeverity = overrides.severityFilter !== undefined ? overrides.severityFilter : severityFilter;
      const testSearchQuery = overrides.searchQuery !== undefined ? overrides.searchQuery : searchQuery;
      const testExcluded = overrides.excludedConditions !== undefined ? overrides.excludedConditions : excludedConditions;

      let list = [...baseList];
      if (testFrom) {
        list = list.filter(l => ((l.created_at || l.timestamp || '').split('T')[0]) >= testFrom);
      }
      if (testTo) {
        list = list.filter(l => ((l.created_at || l.timestamp || '').split('T')[0]) <= testTo);
      }

      if (testViewMode === 'shop' && testShopSearch.trim()) {
        const sq = testShopSearch.trim().toLowerCase();
        const activeShop = sq ? getShopDetails(sq) : null;
        if (activeShop) {
          const tContracts = overrides.shopScopeContracts !== undefined ? overrides.shopScopeContracts : shopScopeContracts;
          const tStaffLogins = overrides.shopScopeStaffLogins !== undefined ? overrides.shopScopeStaffLogins : shopScopeStaffLogins;
          const tStaffFilter = overrides.shopStaffFilter !== undefined ? overrides.shopStaffFilter : shopStaffFilter;

          list = list.filter(l => {
            const mShop = (l.shop_id && l.shop_id.toLowerCase() === activeShop.id.toLowerCase()) ||
                          (l.target_type === 'shops' && l.target_id && l.target_id.toLowerCase() === activeShop.id.toLowerCase()) ||
                          (l.target_name && (l.target_name.toLowerCase().includes(activeShop.name.toLowerCase()) || (activeShop.name_mm && l.target_name.includes(activeShop.name_mm))));
            const mContracts = tContracts && (
              (l.target_type === 'subscriptions' && (l.target_id === activeShop.subscriptionId || (l.target_name && l.target_name.toLowerCase().includes(activeShop.name.toLowerCase())))) ||
              (l.target_type === 'owners' && (l.target_id === activeShop.ownerId || (l.target_name && l.target_name.toLowerCase().includes(activeShop.owner.toLowerCase()))))
            );
            const mStaffLogins = tStaffLogins && (
              l.category === 'auth' && l.actor_type === 'shop_staff' &&
              (activeShop.staffIds && activeShop.staffIds.some(sid => (l.actor_id && l.actor_id.toLowerCase() === sid.toLowerCase()) || (l.actor_name && l.actor_name.toLowerCase().includes(sid.toLowerCase()))))
            );
            if (!mShop && !mContracts && !mStaffLogins) return false;

            if (tStaffFilter !== 'ALL') {
              const filterVal = tStaffFilter.toLowerCase();
              const actorName = (l.actor_name || l.operator || '').toLowerCase();
              const actorId = (l.actor_id || '').toLowerCase();
              return actorName.includes(filterVal) || actorId === filterVal || filterVal.includes(actorName.replace(/\s*\([^)]*\)/g, '').trim());
            }
            return true;
          });
        }
      } else if (testViewMode === 'user' && testUserSearch.trim()) {
        const uq = testUserSearch.trim().toLowerCase();
        list = list.filter(l => (l.subject_user_id && l.subject_user_id.toLowerCase().includes(uq)) || (l.actor_name && l.actor_name.toLowerCase().includes(uq)));
      }

      if (testQuickView === 'needs_review') {
        list = list.filter(l => l.severity === 'critical' || l.severity === 'warning');
      } else if (testQuickView === 'auth') {
        list = list.filter(l => l.category === 'auth');
      } else if (testQuickView === 'account') {
        list = list.filter(l => l.category === 'account');
      } else if (testQuickView === 'reservation') {
        list = list.filter(l => l.category === 'reservation');
      } else if (testQuickView === 'shop') {
        list = list.filter(l => l.category === 'shop' || l.category === 'billing');
      } else if (testQuickView === 'data_access') {
        list = list.filter(l => l.category === 'data_access');
      } else if (testQuickView === 'security') {
        list = list.filter(l => l.category === 'auth' || l.category === 'data_access' || l.target_type === 'admin_users');
      } else if (testQuickView === 'system') {
        list = list.filter(l => l.category === 'system' || l.category === 'master');
      }

      if (testSeverity !== 'ALL') {
        list = list.filter(l => (l.severity || 'info') === testSeverity);
      }
      if (testActorType !== 'ALL') {
        list = list.filter(l => l.actor_type === testActorType);
      }
      if (testSearchQuery.trim()) {
        const q = testSearchQuery.trim().toLowerCase();
        list = list.filter(l =>
          (l.id && l.id.toLowerCase().includes(q)) ||
          (l.actor_name && l.actor_name.toLowerCase().includes(q)) ||
          (l.action && l.action.toLowerCase().includes(q)) ||
          (l.target_name && l.target_name.toLowerCase().includes(q)) ||
          (l.ip_address && l.ip_address.includes(q))
        );
      }
      testExcluded.forEach(ex => {
        if (ex.type === 'action') list = list.filter(l => l.action !== ex.value);
        else if (ex.type === 'ip') list = list.filter(l => l.ip_address !== ex.value);
        else if (ex.type === 'actor') list = list.filter(l => l.actor_name !== ex.value);
      });

      return list.length;
    }

    // 1. Suggest extending period to Last 30 Days (if not already 30+ days)
    if (datePreset !== 'last_30_days' && datePreset !== 'last_90_days' && datePreset !== 'all_partition') {
      const c = testCount({ fromDate: '2026-06-21', toDate: '2026-07-21' });
      if (c > 0) {
        suggestions.push({
          id: 'relax_date_30',
          titleJa: `期間を直近30日にすると ${c}件`,
          titleMm: `ရက်စွဲအပိုင်းအခြားအား ရက် ၃၀ သို့ ပြောင်းပါက ${c} ခု`,
          titleEn: `Extend period to Last 30 Days (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.handleDatePresetChange('last_30_days')"
        });
      }
    }

    // 2. Suggest Quick View -> 'all' (BD example: 「『要確認』を外して『すべて』にすると 85件」)
    if (activeQuickView !== 'all') {
      const c = testCount({ quickView: 'all' });
      if (c > 0) {
        suggestions.push({
          id: 'relax_quickview_all',
          titleJa: `クイックビューを「すべて」にすると ${c}件`,
          titleMm: `Quick View အား "အားလုံး" သို့ ပြောင်းပါက ${c} ခု`,
          titleEn: `Switch Quick View to "All Logs" (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.setActiveQuickView('all')"
        });
      }
    }

    // 3. Suggest clearing search keyword (if active)
    if (searchQuery.trim()) {
      const c = testCount({ searchQuery: '' });
      if (c > 0) {
        suggestions.push({
          id: 'relax_clear_search',
          titleJa: `検索キーワードをクリアすると ${c}件`,
          titleMm: `ရှာဖွေရေး စာသား ရှင်းထုတ်ပါက ${c} ခု`,
          titleEn: `Clear search keyword (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.handleSearch('')"
        });
      }
    }

    // 4. Suggest resetting search origin to 'all' (if in shop or user mode)
    if (viewMode !== 'all') {
      const c = testCount({ viewMode: 'all', shopIdSearch: '', userIdSearch: '' });
      if (c > 0) {
        suggestions.push({
          id: 'relax_origin_all',
          titleJa: `起点を「すべて」に切り替えると ${c}件`,
          titleMm: `ရှာဖွေမှု အစမှတ်အား "အားလုံး" သို့ ပြောင်းပါက ${c} ခု`,
          titleEn: `Reset origin to "All" (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.setViewMode('all')"
        });
      }
    }

    // 4-b. In Shop mode, suggest relaxing staff filter
    if (viewMode === 'shop' && shopStaffFilter !== 'ALL') {
      const c = testCount({ shopStaffFilter: 'ALL' });
      if (c > 0) {
        suggestions.push({
          id: 'relax_shop_staff',
          titleJa: `スタッフ絞り込みを「すべて」にすると ${c}件`,
          titleMm: `ဝန်ထမ်းစစ်ထုတ်မှုအား "အားလုံး" သို့ ပြောင်းပါက ${c} ခု`,
          titleEn: `Reset staff filter to "All" (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.setShopStaffFilter('ALL')"
        });
      }
    }

    // 4-c. In Shop mode, suggest enabling all scopes (Contracts & Staff logins)
    if (viewMode === 'shop' && (!shopScopeContracts || !shopScopeStaffLogins)) {
      const c = testCount({ shopScopeContracts: true, shopScopeStaffLogins: true });
      if (c > 0) {
        suggestions.push({
          id: 'relax_shop_scopes',
          titleJa: `含める範囲(契約・スタッフ)をすべてONにすると ${c}件`,
          titleMm: `စာချုပ်နှင့် ဝန်ထမ်း Logins ကို ထည့်သွင်းပါက ${c} ခု`,
          titleEn: `Include contracts and staff logins (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.resetShopScopes()"
        });
      }
    }

    // 5. Suggest clearing actor type filter
    if (actorTypeFilter !== 'ALL') {
      const c = testCount({ actorTypeFilter: 'ALL' });
      if (c > 0) {
        suggestions.push({
          id: 'relax_actor_all',
          titleJa: `操作者種別を「すべて」にすると ${c}件`,
          titleMm: `လုပ်ဆောင်သူ အမျိုးအစားအား "အားလုံး" သို့ ပြောင်းပါက ${c} ခု`,
          titleEn: `Clear Actor Type filter (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.setActorTypeFilter('ALL')"
        });
      }
    }

    // 6. Suggest clearing excluded conditions
    if (excludedConditions.length > 0) {
      const c = testCount({ excludedConditions: [] });
      if (c > 0) {
        suggestions.push({
          id: 'relax_clear_exclusions',
          titleJa: `除外条件を解除すると ${c}件`,
          titleMm: `ချန်လှပ်ထားသော ကန့်သတ်ချက်များ ပယ်ဖျက်ပါက ${c} ခု`,
          titleEn: `Clear excluded conditions (${c} logs)`,
          count: c,
          actionCode: "ScreenAD07.clearAllExclusions()"
        });
      }
    }

    // Up to 3 recommendations per BD §3.34 ⑤
    return suggestions.slice(0, 3);
  }

  const actorTypeLabels = {
    system_admin: 'System Administrator',
    operator: 'Operations Staff',
    shop_owner: 'Shop Administrator',
    shop_staff: 'Shop Staff',
    user: 'End User',
    guest: 'Guest',
    system: 'System'
  };

  const categoryLabels = {
    auth: 'Authentication',
    account: 'Account',
    reservation: 'Reservations',
    shop: 'Shop',
    billing: 'Billing',
    master: 'Master Data',
    data_access: 'Data Access',
    system: 'System'
  };

  const categoryLabelsMm = {
    auth: 'အကောင့်ဝင်ရောက်မှု',
    account: 'အကောင့်',
    reservation: 'ဘွတ်ကင်',
    shop: 'ဆိုင်',
    billing: 'ငွေတောင်းခံမှု',
    master: 'ပင်မဒေတာ',
    data_access: 'ဒေတာကြည့်ရှုမှု',
    system: 'စနစ်'
  };

  const actionLabels = {
    login_failed: 'Login attempt failed',
    login_2fa_failed: 'Two-factor authentication failed',
    login_blocked_ip: 'Blocked unauthorized IP login',
    payout_processed: 'Payout processed',
    approve_shop: 'Shop approved',
    register_shop: 'Shop created / registered',
    suspend_user: 'User suspended',
    refund_booking: 'Booking refunded',
    create_reservation: 'Reservation created',
    cancel_reservation: 'Reservation cancelled',
    cancel_guest_reservation: 'Guest reservation cancelled',
    update_business_hours: 'Business hours updated',
    update_master: 'Master data updated',
    export_rpt10: 'Audit logs exported',
    export_operation_logs: 'Operation logs exported',
    archive_logs: 'Logs archived',
    notification_failed: 'Notification delivery failed',
    batch_failed: 'Batch execution failed',
    reveal_user_email: 'Personal email revealed',
    view_log_detail: 'Detailed payload inspected',
    search_logs_by_personal_info: 'Personal info queried (masked)'
  };

  const actionLabelsMm = {
    login_failed: 'လော့ဂ်အင်ဝင်ရောက်မှု မအောင်မြင်ပါ',
    login_2fa_failed: '2FA အတည်ပြုချက် မအောင်မြင်ပါ',
    login_blocked_ip: 'ခွင့်မပြုသော IP ဝင်ရောက်မှုကို ပိတ်ဆို့ထားသည်',
    payout_processed: 'ငွေပေးချေမှု ဆောင်ရွက်ပြီး',
    approve_shop: 'ဆိုင် အတည်ပြုပြီး',
    register_shop: 'ဆိုင်အသစ် ဖန်တီး/မှတ်ပုံတင်ပြီး',
    suspend_user: 'သုံးစွဲသူအကောင့် ရပ်ဆိုင်းပြီး',
    refund_booking: 'ဘွတ်ကင် ငွေပြန်အမ်းပြီး',
    create_reservation: 'ဘွတ်ကင်အသစ် ဖန်တီးပြီး',
    cancel_reservation: 'ဘွတ်ကင် ပယ်ဖျက်ပြီး',
    cancel_guest_reservation: 'ဧည့်သည် ဘွတ်ကင် ပယ်ဖျက်ပြီး',
    update_business_hours: 'ဆိုင်ဖွင့်ချိန် ပြင်ဆင်ပြီး',
    update_master: 'ပင်မဒေတာ ပြင်ဆင်ပြီး',
    export_rpt10: 'စာရင်းစစ် မှတ်တမ်း ထုတ်ယူပြီး',
    export_operation_logs: 'လုပ်ဆောင်ချက် မှတ်တမ်း ထုတ်ယူပြီး',
    archive_logs: 'မှတ်တမ်းများ သိမ်းဆည်းပြီး',
    notification_failed: 'အကြောင်းကြားစာ ပေးပို့မှု ကျရှုံးသည်',
    batch_failed: 'Batch လုပ်ငန်းစဉ် ကျရှုံးသည်',
    reveal_user_email: 'ကိုယ်ရေးအီးမေးလ် ကြည့်ရှုခဲ့သည်',
    view_log_detail: 'စာရင်းစစ်အသေးစိတ် ကြည့်ရှုခဲ့သည်',
    search_logs_by_personal_info: 'ကိုယ်ရေးအချက်အလက်ဖြင့် ရှာဖွေခဲ့သည်'
  };

  const targetTypeLabels = {
    auth: 'Account',
    admin_users: 'Admin User',
    shops: 'Shop',
    users: 'User',
    reservations: 'Reservation',
    refunds: 'Refund',
    master: 'Master data',
    reports: 'CSV export',
    system: 'System'
  };

  const targetTypeLabelsMm = {
    auth: 'အကောင့်',
    admin_users: 'စီမံခန့်ခွဲသူ',
    shops: 'ဆိုင်',
    users: 'သုံးစွဲသူ',
    reservations: 'ဘွတ်ကင်',
    refunds: 'ငွေပြန်အမ်းမှု',
    master: 'ပင်မဒေတာ',
    reports: 'CSV ထုတ်ယူမှု',
    system: 'စနစ်'
  };

  function formatActorTypeLabel(at) {
    const lang = (typeof I18n !== 'undefined' && I18n.getLang()) || 'en';
    if (at === 'guest') {
      return (typeof I18n !== 'undefined' && I18n.t('audit_actor_guest')) || (lang === 'ja' ? 'ゲスト' : lang === 'mm' ? 'ဧည့်သည်' : 'Guest');
    }
    if (at === 'system') {
      return lang === 'mm' ? 'စနစ်' : (lang === 'ja' ? 'システム' : 'System');
    }
    if (lang === 'ja') {
      const jaMap = {
        system_admin: 'システム管理者',
        operator: '運営スタッフ',
        shop_owner: '店舗管理者',
        shop_staff: '店舗スタッフ',
        user: 'ユーザー'
      };
      return jaMap[at] || actorTypeLabels[at] || 'System';
    }
    if (lang === 'mm') {
      const mmMap = {
        system_admin: 'စနစ် အက်ဒမင်',
        operator: 'လုပ်ငန်းဆောင်ရွက်သူ',
        shop_owner: 'ဆိုင်ပိုင်ရှင်',
        shop_staff: 'ဆိုင်ဝန်ထမ်း',
        user: 'အသုံးပြုသူ'
      };
      return mmMap[at] || actorTypeLabels[at] || 'စနစ်';
    }
    return actorTypeLabels[at] || 'System';
  }

  // BD §3.34 ⑦: 発生日時(Yangon表示)+相対表示("3分前")
  function formatRelativeTime(dateStr) {
    if (!dateStr) return '';
    const lang = (typeof I18n !== 'undefined' && I18n.getLang()) || 'en';
    // Reference simulated time is 2026-07-21T11:45:00+06:30 or current system clock if later
    const simBase = new Date('2026-07-21T11:45:00+06:30').getTime();
    const now = Math.max(Date.now(), simBase);

    let parsedDateStr = String(dateStr);
    if (!parsedDateStr.includes('+') && !parsedDateStr.includes('Z')) {
      parsedDateStr += '+06:30';
    }
    const logTime = new Date(parsedDateStr).getTime();
    const diffMs = now - logTime;
    if (isNaN(diffMs) || diffMs < 0) {
      return lang === 'ja' ? 'たった今' : lang === 'mm' ? 'ယခုလေးတင်' : 'Just now';
    }
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) {
      return lang === 'ja' ? 'たった今' : lang === 'mm' ? 'ယခုလေးတင်' : 'Just now';
    }
    if (diffMins < 60) {
      return lang === 'ja' ? `${diffMins}分前` : lang === 'mm' ? `${diffMins} မိနစ် အလို` : `${diffMins} mins ago`;
    }
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) {
      return lang === 'ja' ? `${diffHours}時間前` : lang === 'mm' ? `${diffHours} နာရီ အလို` : `${diffHours}h ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return lang === 'ja' ? `${diffDays}日前` : lang === 'mm' ? `${diffDays} ရက် အလို` : `${diffDays}d ago`;
  }
  function formatCategoryLabel(cat) {
    const lang = (typeof I18n !== 'undefined' && I18n.getLang()) || 'en';
    if (lang === 'mm') return categoryLabelsMm[cat] || categoryLabels[cat] || 'အထွေထွေ';
    return categoryLabels[cat] || 'General';
  }
  function formatActionLabel(act) {
    const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
    if (isMm) {
      return actionLabelsMm[act] || actionLabels[act] || act || 'လုပ်ဆောင်ချက် မှတ်တမ်းတင်ပြီး';
    }
    return actionLabels[act] || act || 'Activity recorded';
  }
  function formatTargetTypeLabel(tt) {
    const isMm = (typeof I18n !== 'undefined' && I18n.getLang() === 'mm');
    if (isMm) return targetTypeLabelsMm[tt] || targetTypeLabels[tt] || 'သက်ဆိုင်ရာမှတ်တမ်း';
    return targetTypeLabels[tt] || 'Related record';
  }

  function formatTargetDisplay(log) {
    if (log.action === 'export_rpt10' || log.action === 'export_operation_logs' || log.target_type === 'reports') {
      return 'CSV export';
    }
    const rawName = log.target_name || log.target;
    const displayName = rawName
      ? rawName
        .replace(/\s*\([^)]*(?:#?[\w-]+)[^)]*\)/g, '')
        .replace(/\b(?:RPT|BAT|RES|SHOP|USR|USER|OPLOG)-[\w-]+\b/gi, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*[-:]\s*$/, '')
        .trim()
      : '';
    return displayName || formatTargetTypeLabel(log.target_type);
  }

  function maskSensitivePayload(val, keyName = '') {
    const k = String(keyName || '').toLowerCase();
    const sensitiveKeyRe = /(password|passwd|secret|token|api[_-]?key|authorization|cookie|otp|pin|card)/i;
    const contactKeyRe = /(phone|mobile|tel|email|mail|guest_name|customer_name)/i;
    if (val === null || val === undefined) return val;
    if (typeof val === 'string') {
      if (sensitiveKeyRe.test(k)) return '***REDACTED***';
      if (contactKeyRe.test(k)) return maskPersonalInfoString(val);
      if (val.includes('@') && /\S+@\S+\.\S+/.test(val)) return maskPersonalInfoString(val);
      if (/^\+?\d[\d\s-]{6,}\d$/.test(val.trim())) return maskPersonalInfoString(val);
      return val;
    }
    if (Array.isArray(val)) return val.map(item => maskSensitivePayload(item, keyName));
    if (typeof val === 'object') {
      const out = {};
      Object.keys(val).forEach(prop => {
        out[prop] = maskSensitivePayload(val[prop], prop);
      });
      return out;
    }
    return val;
  }

  function copyMaskedJson(logId) {
    const target = (MockData.auditLogs || []).find(l => l.id === logId);
    const masked = maskSensitivePayload((target && target.request_body) || {});
    const text = JSON.stringify(masked, null, 2);
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (typeof showToast === 'function') {
      showToast('info', 'Copied', 'Masked JSON payload copied to clipboard.');
    }
  }

  function formatPrettyJson(obj) {
    if (!obj) return '<span style="color:var(--ez-text-muted, var(--color-outline));">(Empty JSON Payload)</span>';
    try {
      const jsonStr = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
      const escaped = jsonStr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return escaped.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
        let cls = 'ad08-json-number';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'ad08-json-key' : 'ad08-json-string';
        } else if (/true|false/.test(match)) {
          cls = 'ad08-json-boolean';
        } else if (/null/.test(match)) {
          cls = 'ad08-json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      });
    } catch (_) {
      return String(obj);
    }
  }

  // ── CSV Export Execution (RPT-07) ──
  function executeAsyncCsvExport() {
    isExporting = true;
    showExportConfirmModal = false;
    render();

    const toastMsg = (typeof I18n !== 'undefined' && I18n.t('audit_exporting_csv')) || 'Preparing CSV export asynchronously...';
    if (typeof showToast === 'function') {
      showToast('info', 'Export Started', toastMsg);
    } else if (typeof Components !== 'undefined' && typeof Components.toast === 'function') {
      Components.toast({ type: 'info', title: 'Export Started', message: toastMsg });
    }

    // Record audit trail event for export (Audit the Auditor - BD §3.34 ⑨)
    const exportAuditLog = {
      id: `OPLOG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`,
      created_at: new Date().toISOString(),
      partition_name: 'operation_logs_y2026m07',
      actor_type: currentAdminRole,
      actor_id: currentAdminRole === 'system_admin' ? 'admin-1' : 'op-1',
      actor_name: currentAdminRole === 'system_admin' ? 'System Administrator' : 'ဒေါ်ဖြူဖြူသန်း',
      action: 'export_operation_logs',
      category: 'data_access',
      severity: 'warning',
      target_type: 'reports',
      target_id: 'RPT-07',
      target_name: 'Operation Logs CSV Export (RPT-07)',
      request_id: `req_exp_${Math.random().toString(36).substring(2, 10)}`,
      ip_address: '203.81.72.10',
      user_agent: navigator.userAgent || 'Mozilla/5.0 Admin',
      status: 'completed',
      type: 'export_operation_logs',
      operator: currentAdminRole === 'system_admin' ? 'System Administrator' : 'ဒေါ်ဖြူဖြူသန်း',
      target: 'Operation Logs CSV Export (RPT-07)',
      timestamp: new Date().toISOString(),
      request_body: {
        actor_id: currentAdminRole === 'system_admin' ? 'admin-1' : 'op-1',
        view_mode: viewMode,
        quick_view: activeQuickView,
        from: fromDate,
        to: toDate,
        filter_masked: {
          search_query: searchQuery ? maskPersonalInfoString(searchQuery) : null,
          actor_type: actorTypeFilter,
          severity: severityFilter,
          action: actionFilter,
          shop_id: shopIdSearch || null,
          user_key: userIdSearch ? maskPersonalInfoString(userIdSearch) : null
        },
        include_request_body: currentAdminRole === 'system_admin' && exportIncludeRequestBody,
        role_restricted_payload: !(currentAdminRole === 'system_admin' && exportIncludeRequestBody),
        operator_role: currentAdminRole,
        audit_note: 'Audit the Auditor: CSV export logged with actor_id and masked filters per PDPA policy.'
      }
    };
    if (MockData.auditLogs) {
      MockData.auditLogs.unshift(exportAuditLog);
    }

    setTimeout(() => {
      isExporting = false;
      const finishMsg = (typeof I18n !== 'undefined' && I18n.t('audit_export_ready')) || 'CSV export generated. Download available in notification bell.';
      if (typeof showToast === 'function') {
        showToast('success', 'CSV Export Ready', finishMsg);
      } else if (typeof Components !== 'undefined' && typeof Components.toast === 'function') {
        Components.toast({ type: 'success', title: 'CSV Export Ready', message: finishMsg });
      }
      render();
    }, 1200);
  }

  // ── Scoped Styles ──
  function buildScopedStyles() {
    return `
      <style id="ad07-scoped-styles">
        :root, .ad08-container {
          --ez-primary: var(--color-primary, #131546);
          --ez-primary-hover: var(--color-primary-hover, #1d205a);
          --ez-secondary-container: var(--color-secondary-container, #aaf457);
          --ez-secondary-hover: var(--color-secondary-hover, #96df44);
          --ez-text-primary: var(--color-on-surface, #191c1d);
          --ez-text-secondary: var(--color-on-surface-variant, #46464f);
          --ez-text-muted: var(--color-outline, #777680);
          --ez-bg: var(--color-bg, #f8f9fa);
          --ez-surface: var(--color-surface, #ffffff);
          --ez-surface-container: var(--color-surface-container, #edeeef);
          --ez-surface-container-low: var(--color-surface-container-low, #f3f4f5);
          --ez-surface-container-high: var(--color-surface-container-high, #e7e8e9);
          --ez-surface-container-highest: var(--color-surface-container-highest, #e1e3e4);
          --ez-error: var(--color-error, #ba1a1a);
          --ez-error-container: var(--color-error-container, #ffdad6);
          --ez-on-error-container: var(--color-on-error-container, #93000a);
          --ez-on-primary: var(--color-on-primary, #ffffff);
        }

        .ad08-container {
          padding: 0 0 64px;
          min-height: calc(100vh - 120px);
          font-family: var(--font-sans, 'Inter', sans-serif);
          color: var(--ez-text-primary);
          box-sizing: border-box;
        }

        .ad08-glass-card {
          background: var(--ez-surface);
          border: 1px solid rgba(199, 197, 208, 0.7);
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(15, 17, 66, 0.04);
        }

        /* Search Inputs & Form Controls */
        .ad08-search-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          height: 38px;
          background: var(--ez-surface);
          border: 1px solid rgba(199, 197, 208, 0.8);
          border-radius: 8px;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }
        .ad08-search-wrapper:hover {
          border-color: rgba(19, 21, 70, 0.4);
        }
        .ad08-search-wrapper:focus-within {
          border-color: var(--ez-primary);
          box-shadow: 0 0 0 3px rgba(19, 21, 70, 0.08);
          background: #ffffff;
        }
        .ad08-search-icon {
          margin-left: 12px;
          color: var(--ez-text-muted);
          display: flex;
          align-items: center;
          pointer-events: none;
          flex-shrink: 0;
        }
        .ad08-search-input {
          flex: 1;
          height: 100%;
          border: none;
          background: transparent;
          padding: 0 12px;
          font-size: 13.5px;
          font-family: var(--font-sans, 'Inter', sans-serif);
          color: var(--ez-text-primary);
          outline: none;
          box-sizing: border-box;
        }
        .ad08-search-input::placeholder {
          color: var(--ez-text-muted);
          font-size: 13px;
        }
        .ad08-detected-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: var(--ez-surface-container-high);
          color: var(--ez-primary);
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          border: 1px solid rgba(199, 197, 208, 0.8);
          margin-right: 8px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .ad08-detected-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #16a34a;
        }
        .ad08-search-clear-btn {
          background: transparent;
          border: none;
          color: var(--ez-text-muted);
          cursor: pointer;
          padding: 6px;
          margin-right: 6px;
          display: flex;
          align-items: center;
          border-radius: 4px;
          transition: all 0.15s ease;
        }
        .ad08-search-clear-btn:hover {
          color: var(--ez-text-primary);
          background: rgba(19, 21, 70, 0.08);
        }

        /* Cohesive Calendar & Date Range Toolbar */
        .ad08-date-capsule {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--ez-surface);
          border: 1px solid rgba(199, 197, 208, 0.8);
          border-radius: 8px;
          padding: 0 12px;
          height: 42px;
          box-sizing: border-box;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        .ad08-date-capsule:hover {
          border-color: rgba(19, 21, 70, 0.4);
        }
        .ad08-date-capsule:focus-within {
          border-color: var(--ez-primary);
          box-shadow: 0 0 0 3px rgba(19, 21, 70, 0.08);
        }
        .ad08-date-capsule.error {
          border-color: var(--ez-error);
          box-shadow: 0 0 0 3px rgba(186, 26, 26, 0.08);
        }
        .ad08-date-icon {
          color: var(--ez-primary);
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        .ad08-date-field {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .ad08-date-label {
          font-size: 8.5px;
          font-weight: 800;
          letter-spacing: 0.06em;
          color: var(--ez-text-muted);
          line-height: 1;
          margin-bottom: 1px;
        }
        .ad08-date-input {
          border: none;
          background: transparent;
          font-size: 12.5px;
          font-weight: 600;
          font-family: var(--font-sans, 'Inter', sans-serif);
          color: var(--ez-text-primary);
          outline: none;
          padding: 0;
          cursor: pointer;
        }
        .ad08-date-divider {
          color: var(--ez-text-muted);
          font-size: 13px;
          font-weight: 600;
          margin: 0 2px;
        }

        /* Control Label (Micro-label) */
        .ad08-control-label {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--ez-text-muted);
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 4px;
        }

        /* Mode Switcher Pills (Origin: BD §3.34 ②) */
        .ad08-mode-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 16px;
        }
        .ad08-mode-pills {
          display: inline-flex;
          background: var(--ez-surface-container-high);
          padding: 4px;
          border-radius: 9999px;
          border: 1px solid rgba(199, 197, 208, 0.8);
          gap: 4px;
        }
        .ad08-mode-pill {
          padding: 8px 18px;
          border-radius: 9999px;
          border: none;
          background: transparent;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          color: var(--ez-text-secondary);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s ease;
        }
        .ad08-mode-pill.active {
          background: var(--ez-primary);
          color: var(--ez-on-primary);
          box-shadow: 0 2px 8px rgba(15, 17, 66, 0.2);
        }

        /* Quick View Navigation Tabs (BD §3.34 ④ - Compact Segmented Style) */
        .ad08-nav-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }
        .ad08-nav-tabs {
          display: inline-flex;
          gap: 2px;
          background: var(--ez-surface-container-low);
          border-radius: 8px;
          padding: 2px;
          border: 1px solid rgba(199, 197, 208, 0.7);
          white-space: nowrap;
          overflow-x: auto;
          max-width: 100%;
        }
        .ad08-nav-tab-btn {
          font-size: 11.5px;
          font-weight: 600;
          padding: 0 10px;
          height: 28px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: all 0.15s ease;
          background: transparent;
          color: var(--ez-text-secondary);
        }
        .ad08-nav-tab-btn:hover {
          color: var(--ez-primary);
          background: rgba(19, 21, 70, 0.04);
        }
        .ad08-nav-tab-btn.active {
          background: var(--ez-primary);
          color: var(--ez-on-primary);
          box-shadow: 0 1px 4px rgba(15, 17, 66, 0.2);
        }

        /* Active Filter Chips Row (BD §3.34 ⑤) */
        .ad08-active-chips-bar {
          background: var(--ez-surface);
          border: 1px solid rgba(199, 197, 208, 0.7);
          border-radius: 10px;
          padding: 8px 14px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
        }
        .ad08-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          padding: 2px 8px;
          height: 22px;
          border-radius: 9999px;
          background: var(--ez-surface-container-high);
          color: var(--ez-text-primary);
          border: 1px solid rgba(199, 197, 208, 0.8);
        }
        .ad08-chip-exclude {
          background: #fee2e2;
          color: #991b1b;
          border-color: #fca5a5;
        }
        .ad08-chip-close {
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 13px;
          line-height: 1;
          color: inherit;
          padding: 0;
          display: flex;
          align-items: center;
        }

        /* Suspicious Indicators Panel (BD §3.34 ⑥) */
        .ad08-suspicious-panel {
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 14px;
        }
        .ad08-suspicious-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 12px;
          margin-top: 12px;
        }
        .ad08-suspicious-tile {
          background: var(--ez-surface);
          border: 1px solid #fcd34d;
          border-radius: 8px;
          padding: 12px 14px;
          cursor: pointer;
          transition: all 0.15s ease;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .ad08-suspicious-tile:hover {
          border-color: #d97706;
          box-shadow: 0 4px 12px rgba(217, 119, 6, 0.15);
          transform: translateY(-1px);
        }
        .ad08-form-control {
          height: 38px;
          font-size: 13px;
          font-family: var(--font-sans, 'Inter', sans-serif);
          border-radius: 8px;
          border: 1px solid rgba(199, 197, 208, 0.8);
          padding: 6px 12px;
          background: var(--ez-surface, var(--color-surface));
          color: var(--ez-text-primary, var(--color-on-surface));
          outline: none;
          width: 100%;
          box-sizing: border-box;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .ad08-glass-card .custom-select-trigger,
        .ad08-filter-grid .custom-select-trigger {
          min-height: 38px;
          height: 38px;
          font-size: 13px;
          padding: 0 12px;
        }

        /* Interactive Cells & Hover Action Buttons */
        .ad08-interactive-cell {
          cursor: pointer;
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          border-radius: 4px;
          padding: 1px 4px;
          transition: background 0.15s ease;
        }
        .ad08-interactive-cell:hover {
          background: rgba(19, 21, 70, 0.06);
        }
        .ad08-cell-action-btn {
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.15s ease;
          background: var(--ez-surface);
          border: 1px solid rgba(199, 197, 208, 0.9);
          border-radius: 4px;
          font-size: 10px;
          padding: 1px 5px;
          cursor: pointer;
          color: var(--ez-text-secondary);
        }
        .ad08-cell-action-btn:hover {
          background: var(--ez-surface-container-high);
          color: var(--ez-error);
          border-color: var(--ez-error);
        }
        .ad08-log-row:hover .ad08-cell-action-btn,
        .ad08-interactive-cell:hover .ad08-cell-action-btn {
          opacity: 1;
          pointer-events: auto;
        }

        /* Buttons & Badges */
        .ad08-btn {
          height: 34px;
          padding: 0 14px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s ease;
          border: 1px solid rgba(199, 197, 208, 0.8);
          background: var(--ez-surface);
          color: var(--ez-primary);
        }
        .ad08-btn:hover {
          background: var(--ez-bg);
          border-color: var(--ez-primary);
        }
        .ad08-btn-secondary {
          background: var(--ez-surface);
          color: var(--ez-text-primary);
          border: 1px solid rgba(199, 197, 208, 0.9);
          font-weight: 600;
        }
        .ad08-btn-secondary:hover {
          background: var(--ez-surface-container-low);
          border-color: var(--ez-primary);
          color: var(--ez-primary);
        }
        .ad08-btn-lime {
          background: var(--ez-secondary-container);
          color: var(--ez-primary);
          font-weight: 700;
          border: 1px solid rgba(64, 110, 0, 0.25);
        }
        .ad08-btn-lime:hover {
          box-shadow: 0 2px 8px rgba(170, 244, 87, 0.45);
        }

        .badge-severity-critical {
          background: var(--ez-error-container);
          color: var(--ez-on-error-container);
          border: 1px solid var(--ez-error);
        }
        .badge-severity-warning {
          background: #fef3c7;
          color: #b45309;
          border: 1px solid #fcd34d;
        }
        .badge-severity-info {
          background: var(--ez-surface-container-high);
          color: var(--ez-text-secondary);
          border: 1px solid rgba(199, 197, 208, 0.8);
        }

        .badge-actor-system_admin { background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; }
        .badge-actor-operator { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
        .badge-actor-shop_owner { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
        .badge-actor-shop_staff { background: #f3e8ff; color: #6b21a8; border: 1px solid #e9d5ff; }
        .badge-actor-user { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
        .badge-actor-guest { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }
        .badge-actor-system { background: var(--ez-surface-container-low); color: var(--ez-text-secondary); border: 1px solid #c7c5d0; }

        .badge-category {
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 600;
          text-transform: uppercase;
          font-family: monospace;
          background: var(--ez-surface-container-low);
          color: var(--ez-text-secondary);
          border: 1px solid rgba(199, 197, 208, 0.7);
        }

        /* Fast-Scanning Audit Log Table */
        .ad08-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        .ad08-table th {
          padding: 8px 12px;
          font-size: 11px;
          font-weight: 700;
          color: var(--ez-text-secondary);
          letter-spacing: 0.05em;
          text-transform: uppercase;
          text-align: left;
          background: var(--ez-surface-container-low);
          border-bottom: 1px solid rgba(199, 197, 208, 0.8);
          white-space: nowrap;
        }
        .ad08-table td {
          padding: 8px 12px;
          border-bottom: 1px solid var(--ez-surface-container);
          vertical-align: middle;
        }
        .ad08-table tr {
          transition: background 0.12s ease;
        }
        .ad08-table tr:hover td {
          background: rgba(19, 21, 70, 0.035);
        }
        .ad08-log-row.severity-row-critical {
          border-left: 3.5px solid var(--ez-error);
          background-color: rgba(186, 26, 26, 0.03);
        }
        .ad08-log-row.severity-row-warning {
          border-left: 3.5px solid #d97706;
          background-color: rgba(217, 119, 6, 0.025);
        }
        .ad08-log-row.severity-row-info {
          border-left: 3.5px solid transparent;
        }

        .ad08-json-viewer {
          background: var(--ez-primary);
          color: #f0f1f2;
          padding: 16px 20px;
          border-radius: 12px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          line-height: 1.6;
          overflow-x: auto;
          max-height: 360px;
          border: 1px solid rgba(199, 197, 208, 0.7);
        }
        .ad08-json-key { color: #38bdf8; }
        .ad08-json-string { color: #aaf457; }
        .ad08-json-number { color: #f59e0b; }
        .ad08-json-boolean { color: #ec4899; }
        .ad08-json-null { color: #94a3b8; }

        /* Table Footer / Pagination (aligned with AD-04) */
        .ad08-table-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: var(--ez-surface-container-low, #f5f3f7);
          border-top: 1px solid rgba(199, 197, 208, 0.7);
          flex-wrap: wrap;
          gap: 10px;
        }
        .ad08-table-count {
          font-size: 13px;
          color: var(--ez-text-secondary, #46464f);
          font-family: 'Inter', sans-serif;
        }
        .ad08-pagination-btn {
          height: 32px;
          padding: 0 12px;
          border-radius: 8px;
          border: 1px solid var(--ez-outline-variant, rgba(199, 197, 208, 0.8));
          background: var(--ez-surface, #ffffff);
          color: var(--ez-primary, #445699);
          font-size: 12px;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .ad08-pagination-btn:hover:not(:disabled) {
          background: var(--ez-surface-container, #eeeeee);
          border-color: var(--ez-primary, #445699);
        }
        .ad08-pagination-btn:disabled {
          color: var(--ez-text-secondary, #767680);
          cursor: not-allowed;
          opacity: 0.5;
        }
      </style>
    `;
  }

  // ── Main Render ──
  function render(params) {
    saveActiveFocus();
    const app = document.getElementById('app');
    if (!app) return;

    currentAdminRole = getEffectiveAdminRole();
    if (params !== undefined || !hasParsedInitialUrl) {
      parseUrlParams(params);
      hasParsedInitialUrl = true;
    }

    const lang = (typeof I18n !== 'undefined' && I18n.getLang ? I18n.getLang() : 'en');
    const isMm = (lang === 'mm');

    // 1. IP Whitelist Security Guard (BD §3.34 ①)
    if (!ipWhitelisted) {
      const blockedHtml = `
        ${buildScopedStyles()}
        <div class="ad08-container" style="display:flex; align-items:center; justify-content:center; min-height:70vh;">
          <div class="ad08-glass-card" style="max-width:520px; padding:32px; text-align:center;">
            <div style="width:56px; height:56px; border-radius:50%; background:var(--ez-error-container); color:var(--ez-error); display:flex; align-items:center; justify-content:center; margin:0 auto 16px;">
              ${getIcon('alertTriangle', 32)}
            </div>
            <h2 style="font-size:20px; font-weight:700; color:var(--ez-error); margin:0 0 8px;">403 Forbidden — AUTH_IP_NOT_ALLOWED</h2>
            <p style="font-size:13px; color:var(--ez-text-secondary); line-height:1.6; margin-bottom:16px;">
              ${isMm ? 'သင်၏ IP သည် ခွင့်ပြုထားသော IP Whitelist တွင် မပါဝင်ပါ။ စာရင်းစစ်မှတ်တမ်းများကို ဝင်ရောက်ကြည့်ရှုခွင့် မရှိပါ။' : 'Your IP address is not included in admin_users.ip_whitelist. Access to audit logs is restricted.'}
            </p>
            <div style="font-size:12px; color:var(--ez-text-secondary); background:var(--ez-surface-container-low); padding:10px 14px; border-radius:8px; border:1px solid rgba(199,197,208,0.7); text-align:left; line-height:1.5;">
              <div style="font-weight:600; color:var(--ez-primary); margin-bottom:4px; display:flex; align-items:center; gap:6px;">
                ${getIcon('shield', 14)} <span>${isMm ? 'လုံခြုံရေး လမ်းညွှန်ချက်' : 'Security Audit Notice'}</span>
              </div>
              <div>${isMm ? 'စနစ်လုံခြုံရေးနှင့် PDPA စည်းမျဉ်းအရ စာရင်းစစ်မှတ်တမ်းများကို ခွင့်ပြုထားသော ရုံးတွင်းကွန်ရက်မှသာ ကြည့်ရှုခွင့်ပြုပါသည်။ မေးမြန်းစုံစမ်းလိုပါက စနစ်စီမံခန့်ခွဲသူထံ ဆက်သွယ်ပါ။' : 'Audit logs are protected regulatory assets accessible only from authorized whitelist networks. Please connect from an authorized IP or contact the system administrator.'}</div>
            </div>
          </div>
        </div>
      `;
      if (typeof App !== 'undefined' && typeof App.renderAdminPage === 'function') {
        App.renderAdminPage('admin', 'Audit Log', blockedHtml);
      } else {
        app.innerHTML = blockedHtml;
      }
      return;
    }

    const filteredLogs = getFilteredLogs();
    const quickViewCounts = getQuickViewCounts();
    const suspiciousIndicators = detectSuspiciousIndicators(filteredLogs);

    // Pagination
    const totalRecords = filteredLogs.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalRecords);
    const pagedLogs = filteredLogs.slice(startIndex, endIndex);

    // Detected search type pill
    const detectedType = detectSearchQueryType(searchQuery);

    // BD §3.34 ④-2: Count active detailed criteria for badge
    let detailedCriteriaCount = 0;
    if (severityFilter !== 'ALL') detailedCriteriaCount++;
    if (actorTypeFilter !== 'ALL') detailedCriteriaCount++;
    if (targetTypeFilter !== 'ALL') detailedCriteriaCount++;
    if (targetIdQuery.trim()) detailedCriteriaCount++;

    // ── Row 1: Unified Top Toolbar (BD §3.34 ②, ③, ④-2) ──
    const toolbarRow1Html = `
      <div class="ad08-glass-card" style="padding:8px 14px; margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <!-- Left: View Mode Pills -->
          <div class="ad08-mode-pills" style="padding:2px; gap:2px; background:var(--ez-surface-container-low); border-radius:8px;">
            <button class="ad08-mode-pill ${viewMode === 'all' ? 'active' : ''}" style="padding:4px 12px; font-size:11.5px; height:28px; border-radius:6px;" onclick="ScreenAD07.setViewMode('all')">
              <span>${lang === 'ja' ? 'すべてのログ' : isMm ? 'မှတ်တမ်းအားလုံး' : 'All Logs'}</span>
            </button>
            <button class="ad08-mode-pill ${viewMode === 'shop' ? 'active' : ''}" style="padding:4px 12px; font-size:11.5px; height:28px; border-radius:6px;" onclick="ScreenAD07.setViewMode('shop')">
              <span>${lang === 'ja' ? '店舗別' : isMm ? 'ဆိုင်အလိုက်' : 'By Shop'}</span>
            </button>
            <button class="ad08-mode-pill ${viewMode === 'user' ? 'active' : ''}" style="padding:4px 12px; font-size:11.5px; height:28px; border-radius:6px;" onclick="ScreenAD07.setViewMode('user')">
              <span>${lang === 'ja' ? 'ユーザー別' : isMm ? 'သုံးစွဲသူအလိုက်' : 'By User'}</span>
            </button>
          </div>

          <!-- Center: Search Input based on viewMode (All Logs / By Shop / By User) -->
          ${viewMode === 'all' ? `
            <div style="position:relative; flex:1; min-width:220px; max-width:440px;">
              <div class="ad08-search-wrapper" style="height:32px;">
                <span class="ad08-search-icon" style="margin-left:10px;">${getIcon('search', 14)}</span>
                <input type="text"
                       id="ad07-search-input"
                       class="ad08-search-input"
                       style="font-size:12px; padding:0 8px;"
                       placeholder="${(typeof I18n !== 'undefined' && I18n.t('audit_placeholder_integrated')) || (lang === 'ja' ? '予約番号・メール・電話番号・IP・店舗名...' : isMm ? 'ဘွတ်ကင်၊ အီးမေးလ်၊ ဖုန်း၊ IP၊ ဆိုင်...' : 'Search by booking no, email, IP, shop...')}"
                       value="${searchQuery}"
                       oninput="ScreenAD07.handleSearch(this.value)"
                       aria-label="Integrated Search">
                ${detectedType ? `
                  <span class="ad08-detected-pill" style="padding:1px 6px; font-size:10px; height:18px;">
                    <span class="ad08-detected-dot"></span>
                    <span>${lang === 'ja' ? detectedType.label : lang === 'mm' ? detectedType.labelMm : (detectedType.labelEn || detectedType.label)}</span>
                  </span>
                ` : ''}
                ${searchQuery ? `
                  <button type="button" class="ad08-search-clear-btn" onclick="ScreenAD07.handleSearch('')" title="Clear search">
                    ${getIcon('x', 12)}
                  </button>
                ` : ''}
              </div>

              <!-- BD §3.34 ③: Global Search Candidate Dropdown (Switches origin to 'ユーザーで探す' when candidate chosen) -->
              ${isGlobalSearchCandidateOpen ? `
                <div id="ad07-global-candidate-dropdown" style="position:absolute; top:calc(100% + 4px); left:0; right:0; z-index:1050; background:var(--ez-surface); border:1px solid var(--ez-outline-variant, rgba(199,197,208,0.8)); border-radius:8px; box-shadow:0 8px 24px rgba(19,21,70,0.15); max-height:280px; overflow-y:auto; padding:6px 0;">
                  <div style="padding:4px 10px; font-size:10.5px; font-weight:700; color:var(--ez-primary); background:var(--ez-primary-container, rgba(16,185,129,0.1)); border-bottom:1px solid rgba(199,197,208,0.3);">
                    ${lang === 'ja' ? 'ユーザー候補 (選択すると起点「ユーザーで探す」に切替)' : isMm ? 'ကိုက်ညီသော အသုံးပြုသူ/ဧည့်သည် (ရွေးချယ်ပါက 起点 ပြောင်းမည်)' : 'Matching Users (Select to switch origin to "Search by User")'}
                  </div>
                  ${globalSearchCandidates.members.map(m => `
                    <div class="ad08-shop-candidate-item"
                         style="padding:8px 12px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(199,197,208,0.3);"
                         onclick="ScreenAD07.selectGlobalUserCandidate('member', '${m.id}')"
                         onmouseenter="this.style.background='var(--ez-surface-container-low, #f5f3f7)'"
                         onmouseleave="this.style.background='transparent'">
                      <div style="display:flex; flex-direction:column; gap:2px;">
                        <div style="font-weight:600; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                          <span>${m.name}</span>
                          <span style="font-size:10.5px; color:var(--ez-text-secondary); font-family:monospace;">(${m.id})</span>
                        </div>
                        <div style="font-size:11px; color:var(--ez-text-secondary);">
                          <span>${maskPersonalInfoString(m.email)}</span> • <span>${maskPersonalInfoString(m.phone)}</span>
                        </div>
                      </div>
                      <span class="ad08-badge" style="background:#dcfce7; color:#166534; font-size:10px; padding:2px 6px;">${lang === 'ja' ? '会員' : isMm ? 'အသင်းဝင်' : 'Member'}</span>
                    </div>
                  `).join('')}
                  ${globalSearchCandidates.guestBookings.map(g => `
                    <div class="ad08-shop-candidate-item"
                         style="padding:8px 12px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(199,197,208,0.3);"
                         onclick="ScreenAD07.selectGlobalUserCandidate('guest', '${g.id}')"
                         onmouseenter="this.style.background='var(--ez-surface-container-low, #f5f3f7)'"
                         onmouseleave="this.style.background='transparent'">
                      <div style="display:flex; flex-direction:column; gap:2px;">
                        <div style="font-weight:600; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                          <span style="font-family:monospace; color:var(--ez-primary);">${g.id}</span>
                          <span style="font-size:11.5px; color:var(--ez-text-primary);">${isMm && g.shopName_mm ? g.shopName_mm : g.shopName}</span>
                        </div>
                        <div style="font-size:11px; color:var(--ez-text-secondary);">
                          <span>${g.name}</span> • <span>${maskPersonalInfoString(g.phone)}</span>
                        </div>
                      </div>
                      <span class="ad08-badge" style="background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); font-size:10px; padding:2px 6px;">${lang === 'ja' ? 'ゲスト予約' : isMm ? 'ဧည့်သည်ဘွတ်ကင်' : 'Guest Booking'}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : viewMode === 'shop' ? `
            <div style="position:relative; flex:1; min-width:240px; max-width:440px;">
              <div class="ad08-search-wrapper" style="height:32px;">
                <span class="ad08-search-icon" style="margin-left:10px;">${getIcon('search', 14)}</span>
                <input type="text"
                       id="ad07-shop-search-input"
                       class="ad08-search-input"
                       autocomplete="off"
                       style="font-size:12px; padding:0 8px;"
                       placeholder="${lang === 'ja' ? '店舗名・スラッグ・店舗IDで検索 (閉店含む)...' : isMm ? 'ဆိုင်အမည်၊ စလပ်ခ်ျ၊ ဆိုင် ID ဖြင့် ရှာဖွေမည် (ပိတ်သိမ်းပြီးအပါ)...' : 'Search by shop name, slug, ID (incl. closed)...'}"
                       value="${shopIdSearch ? ((getShopDetails(shopIdSearch) && (isMm && getShopDetails(shopIdSearch).name_mm ? getShopDetails(shopIdSearch).name_mm : getShopDetails(shopIdSearch).name)) || shopIdSearch) : shopSearchInputQuery}"
                       oninput="ScreenAD07.handleShopSearchInput(this.value)"
                       onfocus="ScreenAD07.openShopAutocomplete()"
                       aria-label="Shop Autocomplete Search">
                ${shopIdSearch || shopSearchInputQuery ? `
                  <button type="button" class="ad08-search-clear-btn" onclick="ScreenAD07.clearShopSelection()" title="Clear">
                    ${getIcon('x', 12)}
                  </button>
                ` : ''}
              </div>

              <!-- BD §3.34 ②: Shop Autocomplete Dropdown List with Area & Status (Closed included) -->
              ${isShopAutocompleteOpen ? `
                <div id="ad07-shop-autocomplete-dropdown" style="position:absolute; top:calc(100% + 4px); left:0; right:0; z-index:1050; background:var(--ez-surface); border:1px solid var(--ez-outline-variant, rgba(199,197,208,0.8)); border-radius:8px; box-shadow:0 8px 24px rgba(19,21,70,0.15); max-height:280px; overflow-y:auto; padding:4px 0;">
                  ${(() => {
                    const candidateShops = getMatchingShops(shopSearchInputQuery);
                    if (candidateShops.length === 0) {
                      return `<div style="padding:10px 14px; font-size:12px; color:var(--ez-text-secondary); text-align:center;">${lang === 'ja' ? '該当する店舗が見つかりません' : isMm ? 'ဆိုင် ရှာမတွေ့ပါ' : 'No matching shops found'}</div>`;
                    }
                    return candidateShops.map(s => `
                      <div class="ad08-shop-candidate-item"
                           style="padding:8px 12px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(199,197,208,0.3); transition:background 0.15s ease;"
                           onclick="ScreenAD07.selectShop('${s.id}')"
                           onmouseenter="this.style.background='var(--ez-surface-container-low, #f5f3f7)'"
                           onmouseleave="this.style.background='transparent'">
                        <div style="display:flex; flex-direction:column; gap:2px;">
                          <div style="font-weight:600; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                            <span>${isMm && s.name_mm ? s.name_mm : s.name}</span>
                            <span style="font-size:10.5px; color:var(--ez-text-secondary); font-family:monospace;">(${s.id}${s.slug ? ' • ' + s.slug : ''})</span>
                          </div>
                          <div style="font-size:11px; color:var(--ez-text-muted);">
                            ${isMm ? (s.name_mm ? s.name : '') : (s.name_mm || '')}
                          </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px;">
                          <span class="ad08-badge" style="background:var(--ez-surface-container-high, #e5e3e7); color:var(--ez-text-secondary); font-size:10px; padding:2px 6px; border-radius:4px;">
                            ${isMm && s.area_mm ? s.area_mm : s.area}
                          </span>
                          ${s.status === 'closed' ? `
                            <span class="ad08-badge" style="background:var(--ez-error-container); color:var(--ez-error); font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px;">
                              ${lang === 'ja' ? '閉店' : isMm ? 'ပိတ်သိမ်းပြီး' : 'Closed'}
                            </span>
                          ` : s.status === 'suspended' ? `
                            <span class="ad08-badge" style="background:var(--ez-tertiary-container); color:var(--ez-on-tertiary-container); font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px;">
                              ${lang === 'ja' ? '停止中' : isMm ? 'ယာယီရပ်ဆိုင်း' : 'Suspended'}
                            </span>
                          ` : `
                            <span class="ad08-badge" style="background:#dcfce7; color:#166534; font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px;">
                              ${lang === 'ja' ? '営業中' : isMm ? 'ဖွင့်လှစ်ထားသည်' : 'Active'}
                            </span>
                          `}
                        </div>
                      </div>
                    `).join('');
                  })()}
                </div>
              ` : ''}
            </div>
          ` : `
            <div style="flex:1;"></div>
          `}

          <!-- Right: Date Presets & Custom Capsule & More Filters Toggle -->
          <div style="display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap; margin-left:auto;">
            <!-- Date Preset Pills (Medium Compact: Today / 7 Days / 30 Days / 90 Days / All 2026 / Custom) -->
            <div style="display:inline-flex; align-items:center; gap:2px; background:var(--ez-surface-container-low, #f5f3f7); padding:2px; border-radius:8px; border:1px solid rgba(199,197,208,0.8);">
              <button class="ad08-mode-pill ${datePreset === 'today' ? 'active' : ''}" style="padding:3px 8px; font-size:11px; height:26px; border-radius:6px;" onclick="ScreenAD07.handleDatePresetChange('today')">${lang === 'ja' ? '今日' : isMm ? 'ယနေ့' : 'Today'}</button>
              <button class="ad08-mode-pill ${datePreset === 'last_7_days' ? 'active' : ''}" style="padding:3px 8px; font-size:11px; height:26px; border-radius:6px;" onclick="ScreenAD07.handleDatePresetChange('last_7_days')">${lang === 'ja' ? '7日' : isMm ? '၇ ရက်' : '7 Days'}</button>
              <button class="ad08-mode-pill ${datePreset === 'last_30_days' ? 'active' : ''}" style="padding:3px 8px; font-size:11px; height:26px; border-radius:6px;" onclick="ScreenAD07.handleDatePresetChange('last_30_days')">${lang === 'ja' ? '30日' : isMm ? 'ရက် ၃၀' : '30 Days'}</button>
              <button class="ad08-mode-pill ${datePreset === 'last_90_days' ? 'active' : ''}" style="padding:3px 8px; font-size:11px; height:26px; border-radius:6px;" onclick="ScreenAD07.handleDatePresetChange('last_90_days')">${lang === 'ja' ? '90日' : isMm ? 'ရက် ၉၀' : '90 Days'}</button>
              <button class="ad08-mode-pill ${datePreset === 'all_partition' ? 'active' : ''}" style="padding:3px 8px; font-size:11px; height:26px; border-radius:6px;" onclick="ScreenAD07.handleDatePresetChange('all_partition')">${lang === 'ja' ? '2026年' : isMm ? '၂၀၂၆' : 'All 2026'}</button>
              <button class="ad08-mode-pill ${datePreset === 'custom' ? 'active' : ''}" style="padding:3px 8px; font-size:11px; height:26px; border-radius:6px;" onclick="ScreenAD07.handleDatePresetChange('custom')">${lang === 'ja' ? '期間指定' : isMm ? 'ရက်စွဲသတ်မှတ်' : 'Custom'}</button>
            </div>

            <!-- Grouped Date Range Capsule (when custom selected) -->
            ${datePreset === 'custom' ? `
              <div class="ad08-date-capsule" role="group" aria-label="Date Range Picker" style="height:28px; padding:0 8px;">
                <span class="ad08-date-icon" title="Date Range">${getIcon('calendar', 12)}</span>
                <div class="ad08-date-field">
                  <span class="ad08-date-label" style="font-size:7.5px;">From</span>
                  <input type="date" class="ad08-date-input" value="${fromDate}" max="${toDate}" onchange="ScreenAD07.setFromDate(this.value)" aria-label="From Date" style="font-size:11px;">
                </div>
                <span class="ad08-date-divider">&rarr;</span>
                <div class="ad08-date-field">
                  <span class="ad08-date-label" style="font-size:7.5px;">To</span>
                  <input type="date" class="ad08-date-input" value="${toDate}" min="${fromDate}" onchange="ScreenAD07.setToDate(this.value)" aria-label="To Date" style="font-size:11px;">
                </div>
              </div>
            ` : ''}

            <!-- More Filters Toggle Button -->
            <button type="button" class="ad08-btn ${showAdvancedFilters ? 'ad08-btn-lime' : ''}" style="height:30px; padding:0 10px; font-weight:600; font-size:11.5px; display:inline-flex; align-items:center; gap:5px; border-radius:8px;" onclick="ScreenAD07.toggleAdvancedFilters()" title="More Filters">
              ${getIcon('filter', 13)}
              <span>${(typeof I18n !== 'undefined' && I18n.t('audit_advanced_filters')) || (lang === 'ja' ? '詳細条件' : isMm ? 'အသေးစိတ်' : 'More Filters')}</span>
              ${detailedCriteriaCount > 0 ? `
                <span style="background:var(--ez-primary); color:var(--ez-on-primary); font-size:9.5px; border-radius:9999px; padding:0 5px; font-weight:700; height:15px; line-height:15px;">${detailedCriteriaCount}</span>
              ` : ''}
            </button>
          </div>
        </div>

        ${dateRangeError ? `
          <div style="margin-top:8px; font-size:11.5px; color:var(--ez-error); background:var(--ez-error-container); border:1px solid var(--ez-error); padding:5px 10px; border-radius:6px; display:flex; align-items:center; gap:6px;">
            ${getIcon('alertCircle', 13)}
            <span>${dateRangeError === 'date_range' ? ((typeof I18n !== 'undefined' && I18n.t('audit_date_range_error_desc')) || 'Start date must be earlier than end date') : ((typeof I18n !== 'undefined' && I18n.t('audit_period_too_long_desc', { maxLabel: '3 months' })) || 'Period cannot exceed 3 months')}</span>
          </div>
        ` : ''}
      </div>
    `;

    // ── Special Search Panels for Shop or User Modes (BD §3.34 ②) ──
    let specialSearchPanelHtml = '';
    if (viewMode === 'shop') {
      const activeShop = shopIdSearch ? getShopDetails(shopIdSearch) : null;
      specialSearchPanelHtml = `
        <div class="ad08-glass-card" style="padding:8px 14px; margin-bottom:12px; background:var(--ez-surface-container-low); border:1px solid rgba(199,197,208,0.8);">
          <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;">
            <!-- BD §3.34 ②: Staff Filter Dropdown (Display condition: 店舗選択後) -->
            ${shopIdSearch ? `
              <div style="width:220px;">
                ${renderCustomSelect({
                  id: 'ad07-shop-staff-select',
                  value: shopStaffFilter,
                  fullWidth: true,
                  onChange: 'ScreenAD07.setShopStaffFilter',
                  options: getShopStaffOptions()
                })}
              </div>
            ` : `
              <div style="font-size:11.5px; color:var(--ez-text-secondary); display:flex; align-items:center; gap:5px; height:32px;">
                ${getIcon('info', 13)}
                <span>${lang === 'ja' ? '店舗を選択するとスタッフで絞り込めます' : isMm ? 'ဆိုင်တစ်ဆိုင် ရွေးချယ်ပြီးပါက ဝန်ထမ်းဖြင့် စစ်ထုတ်နိုင်ပါသည်' : 'Select a shop to filter by staff accounts'}</span>
              </div>
            `}

            <!-- Included Scope: Compact Inline Chips (BD §3.34 ②) -->
            <div style="display:inline-flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:12px;">
              <!-- Chip 2: Contract & Owner Operations -->
              <label style="display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:6px; background:${shopScopeContracts ? 'var(--ez-primary-container, rgba(16,185,129,0.1))' : 'var(--ez-surface)'}; border:1px solid ${shopScopeContracts ? 'var(--ez-primary)' : 'rgba(199,197,208,0.7)'}; cursor:pointer; color:var(--ez-text-primary); font-size:11.5px; user-select:none;" title="target_type='subscriptions' or 'owners'">
                <input type="checkbox" ${shopScopeContracts ? 'checked' : ''} onchange="ScreenAD07.toggleShopScopeContracts(this.checked)" style="margin:0; width:13px; height:13px; cursor:pointer; accent-color:var(--ez-primary);">
                <span>${lang === 'ja' ? '契約・オーナー' : isMm ? 'စာချုပ်နှင့် ပိုင်ရှင်' : 'Contract & Owner'}</span>
              </label>
              <!-- Chip 3: Staff Login Events -->
              <label style="display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:6px; background:${shopScopeStaffLogins ? 'var(--ez-primary-container, rgba(16,185,129,0.1))' : 'var(--ez-surface)'}; border:1px solid ${shopScopeStaffLogins ? 'var(--ez-primary)' : 'rgba(199,197,208,0.7)'}; cursor:pointer; color:var(--ez-text-primary); font-size:11.5px; user-select:none;" title="category='auth' AND actor_type='shop_staff'">
                <input type="checkbox" ${shopScopeStaffLogins ? 'checked' : ''} onchange="ScreenAD07.toggleShopScopeStaffLogins(this.checked)" style="margin:0; width:13px; height:13px; cursor:pointer; accent-color:var(--ez-primary);">
                <span>${lang === 'ja' ? '所属スタッフのログイン' : isMm ? 'ဝန်ထမ်းဝင်ရောက်မှု' : 'Staff Logins'}</span>
              </label>
            </div>
          </div>

          <!-- BD §3.34 ②: Shop Summary Strip (店舗名・ステータス・オーナー・契約プラン・所属スタッフ数・「AD-04 で開く」リンク) -->
          ${activeShop ? `
            <div style="margin-top:10px; padding:8px 12px; background:var(--ez-surface); border-radius:8px; border:1px solid rgba(16,185,129,0.3); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:12px;">
                <span style="display:inline-flex; align-items:center; gap:5px; font-weight:700; color:var(--ez-primary);">
                  ${getIcon('shop', 15)} <span>${isMm && activeShop.name_mm ? activeShop.name_mm : activeShop.name}</span>
                </span>
                ${activeShop.status === 'closed' ? `
                  <span class="ad08-badge" style="background:var(--ez-error-container); color:var(--ez-error); font-size:10.5px; padding:2px 7px; font-weight:700;">
                    ${lang === 'ja' ? '閉店' : isMm ? 'ပိတ်သိမ်းပြီး' : 'Closed'}
                  </span>
                ` : activeShop.status === 'suspended' ? `
                  <span class="ad08-badge" style="background:var(--ez-tertiary-container); color:var(--ez-on-tertiary-container); font-size:10.5px; padding:2px 7px; font-weight:700;">
                    ${lang === 'ja' ? '停止中' : isMm ? 'ယာယီရပ်ဆိုင်း' : 'Suspended'}
                  </span>
                ` : `
                  <span class="ad08-badge" style="background:#dcfce7; color:#166534; font-size:10.5px; padding:2px 7px; font-weight:700;">
                    ${lang === 'ja' ? '営業中' : isMm ? 'ဖွင့်လှစ်ထားသည်' : 'Active'}
                  </span>
                `}
                <span class="ad08-badge" style="background:var(--ez-surface-container-high, #e5e3e7); color:var(--ez-text-secondary); font-size:10.5px; padding:2px 7px;">
                  ${isMm && activeShop.area_mm ? activeShop.area_mm : activeShop.area}
                </span>
                <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? 'オーナー' : isMm ? 'ပိုင်ရှင်' : 'Owner'}: <strong style="color:var(--ez-text-primary);">${activeShop.owner}</strong></span>
                <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? 'プラン' : isMm ? 'အစီအစဉ်' : 'Plan'}: <strong style="color:var(--ez-text-primary);">${activeShop.plan}</strong></span>
                <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? 'スタッフ数' : isMm ? 'ဝန်ထမ်း' : 'Staff'}: <strong style="color:var(--ez-text-primary);">${activeShop.staffCount}</strong></span>
              </div>
              <div style="display:inline-flex; align-items:center; gap:6px;">
                <a href="#/admin/shop-management?shop_id=${encodeURIComponent(activeShop.id)}" class="ad08-btn ad08-btn-lime" style="height:26px; padding:0 9px; text-decoration:none; font-size:11.5px; display:inline-flex; align-items:center; gap:4px;">
                  ${getIcon('externalLink', 12)} <span>${lang === 'ja' ? 'AD-04 で開く' : isMm ? 'AD-04 တွင် ဖွင့်မည်' : 'Open in AD-04'}</span>
                </a>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    } else if (viewMode === 'user') {
      const activeUser = selectedUserCandidate && selectedUserCandidate.type === 'member'
        ? selectedUserCandidate
        : (userIdSearch ? getUserDetails(userIdSearch) : null);
      const isDeletedOrAnonymized = activeUser && (activeUser.status === 'deleted' || !!activeUser.deleted_at);
      const activeGuest = selectedUserCandidate && selectedUserCandidate.type === 'guest'
        ? selectedUserCandidate
        : (userIdSearch && userIdSearch.startsWith('RES-') ? findUserOrGuestCandidates('reservation_no', userIdSearch).guestBookings[0] : null);

      specialSearchPanelHtml = `
        <div class="ad08-glass-card" style="padding:8px 14px; margin-bottom:12px; background:var(--ez-surface-container-low); border:1px solid rgba(199,197,208,0.8);">
          <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; justify-content:space-between;">
            <!-- Left: Search Key Type Segments & Search Input Field (BD §3.34 ②) -->
            <div style="display:inline-flex; align-items:center; gap:10px; flex-wrap:wrap; flex:1; min-width:280px;">
              <!-- Search Key Type Segments -->
              <div style="display:inline-flex; align-items:center; gap:6px;">
                <span style="font-size:11px; font-weight:700; color:var(--ez-text-secondary); text-transform:uppercase; letter-spacing:0.3px; white-space:nowrap;">
                  ${lang === 'ja' ? '検索キーの種類:' : isMm ? 'ရှာဖွေမှု အမျိုးအစား:' : 'Search Key:'}
                </span>
                <div style="display:inline-flex; gap:2px; background:var(--ez-surface); padding:3px; border-radius:6px; border:1px solid rgba(199,197,208,0.7);">
                  <button class="ad08-mode-pill ${userSearchKeyType === 'email' ? 'active' : ''}" style="padding:3px 8px; font-size:11.5px; height:26px;" onclick="ScreenAD07.setUserSearchKeyType('email')">
                    ${(lang === 'ja' ? 'メールアドレス' : lang === 'mm' ? 'အီးမေးလ်' : 'Email')}
                  </button>
                  <button class="ad08-mode-pill ${userSearchKeyType === 'phone' ? 'active' : ''}" style="padding:3px 8px; font-size:11.5px; height:26px;" onclick="ScreenAD07.setUserSearchKeyType('phone')">
                    ${(lang === 'ja' ? '電話番号' : lang === 'mm' ? 'ဖုန်းနံပါတ်' : 'Phone')}
                  </button>
                  <button class="ad08-mode-pill ${userSearchKeyType === 'user_id' ? 'active' : ''}" style="padding:3px 8px; font-size:11.5px; height:26px;" onclick="ScreenAD07.setUserSearchKeyType('user_id')">
                    ${(lang === 'ja' ? 'ユーザーID' : lang === 'mm' ? 'User ID' : 'User UUID')}
                  </button>
                  <button class="ad08-mode-pill ${userSearchKeyType === 'reservation_no' ? 'active' : ''}" style="padding:3px 8px; font-size:11.5px; height:26px;" onclick="ScreenAD07.setUserSearchKeyType('reservation_no')">
                    ${(lang === 'ja' ? '予約番号' : lang === 'mm' ? 'ဘွတ်ကင်နံပါတ်' : 'Booking No')}
                  </button>
                </div>
              </div>

              <!-- Inline Search Input Wrapper & Candidate Dropdown -->
              <div style="position:relative; flex:1; min-width:240px; max-width:460px;">
                <div class="ad08-search-wrapper" style="height:32px;">
                  <span class="ad08-search-icon" style="margin-left:10px;">${getIcon('search', 14)}</span>
                  <input type="text"
                         id="ad07-user-search-input"
                         class="ad08-search-input"
                         autocomplete="off"
                         style="font-size:12px; padding:0 8px;"
                         placeholder="${userSearchKeyType === 'email' ? (lang === 'ja' ? '完全一致メール (例: alex@example.com)...' : isMm ? 'အီးမေးလ်အတိအကျ (ဥပမာ alex@example.com)...' : 'Enter exact email (e.g. alex@example.com)...') : userSearchKeyType === 'phone' ? (lang === 'ja' ? '電話番号 (例: 09123456789, +959...)...' : isMm ? 'ဖုန်းနံပါတ် (ဥပမာ 09123456789)...' : 'Enter phone (e.g. 09123456789)...') : userSearchKeyType === 'reservation_no' ? (lang === 'ja' ? '予約番号 (例: RES-2026-001, RES-2026-102)...' : isMm ? 'ဘွတ်ကင်နံပါတ် (ဥပမာ RES-2026-001)...' : 'Enter booking number (e.g. RES-2026-001)...') : (lang === 'ja' ? 'ユーザーID (例: usr-1, usr-3, usr-7)...' : isMm ? 'User ID (ဥပမာ usr-1, usr-3, usr-7)...' : 'Enter User ID (e.g. usr-1, usr-3, usr-7)...')}"
                         value="${selectedUserCandidate ? (selectedUserCandidate.name || selectedUserCandidate.id) : userSearchInputQuery}"
                         oninput="ScreenAD07.handleUserSearchInput(this.value)"
                         onkeydown="if(event.key==='Enter') ScreenAD07.submitUserSearch()"
                         aria-label="User Search Input">
                  ${selectedUserCandidate || userSearchInputQuery ? `
                    <button type="button" class="ad08-search-clear-btn" onclick="ScreenAD07.clearUserSelection()" title="Clear">
                      ${getIcon('x', 12)}
                    </button>
                  ` : ''}
                  <button type="button" class="ad08-btn ad08-btn-lime" style="height:24px; padding:0 8px; font-size:11px; margin-right:4px; display:inline-flex; align-items:center; gap:3px;" onclick="ScreenAD07.submitUserSearch()" title="Search Candidate">
                    ${getIcon('search', 11)} <span>${lang === 'ja' ? '照会' : isMm ? 'ရှာဖွေ' : 'Search'}</span>
                  </button>
                </div>

                <!-- BD §3.34 ②: User Candidate Dropdown (Members & Guest Bookings separated) -->
                ${isUserCandidateOpen ? `
                  <div id="ad07-user-candidate-dropdown" style="position:absolute; top:calc(100% + 4px); left:0; right:0; z-index:1050; background:var(--ez-surface); border:1px solid var(--ez-outline-variant, rgba(199,197,208,0.8)); border-radius:8px; box-shadow:0 8px 24px rgba(19,21,70,0.15); max-height:300px; overflow-y:auto; padding:6px 0;">
                    ${(() => {
                      const { members, guestBookings } = userSearchCandidates;
                      if (members.length === 0 && guestBookings.length === 0) {
                        return `
                          <div style="padding:10px 14px; font-size:12px; color:var(--ez-text-secondary); text-align:center;">
                            ${lang === 'ja' ? '該当する会員・ゲスト予約が見つかりません (完全一致で入力)' : isMm ? 'ကိုက်ညီသော အသင်းဝင် သို့မဟုတ် ဧည့်သည်ဘွတ်ကင် ရှာမတွေ့ပါ (တိကျစွာ ထည့်သွင်းပါ)' : 'No matching registered members or guest bookings found (Exact match required)'}
                          </div>
                        `;
                      }
                      let itemsHtml = '';
                      if (members.length > 0) {
                        itemsHtml += `
                          <div style="padding:4px 10px; font-size:10.5px; font-weight:700; color:var(--ez-text-secondary); text-transform:uppercase; background:var(--ez-surface-container-low, #f5f3f7); border-bottom:1px solid rgba(199,197,208,0.3);">
                            ${lang === 'ja' ? '一致した会員' : isMm ? 'ကိုက်ညီသော အသင်းဝင်များ' : 'Matching Registered Members'}
                          </div>
                        `;
                        itemsHtml += members.map(m => `
                          <div class="ad08-shop-candidate-item"
                               style="padding:8px 12px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(199,197,208,0.3);"
                               onclick="ScreenAD07.selectUserCandidate('member', '${m.id}')"
                               onmouseenter="this.style.background='var(--ez-surface-container-low, #f5f3f7)'"
                               onmouseleave="this.style.background='transparent'">
                            <div style="display:flex; flex-direction:column; gap:2px;">
                              <div style="font-weight:600; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                                <span>${m.name}</span>
                                <span style="font-size:10.5px; color:var(--ez-text-secondary); font-family:monospace;">(${m.id})</span>
                              </div>
                              <div style="font-size:11px; color:var(--ez-text-secondary);">
                                <span>${maskPersonalInfoString(m.email)}</span> • <span>${maskPersonalInfoString(m.phone)}</span>
                              </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                              <span class="ad08-badge" style="background:${m.status === 'suspended' ? 'var(--ez-tertiary-container)' : m.status === 'deleted' ? 'var(--ez-error-container)' : '#dcfce7'}; color:${m.status === 'suspended' ? 'var(--ez-on-tertiary-container)' : m.status === 'deleted' ? 'var(--ez-error)' : '#166534'}; font-size:10px; padding:2px 6px;">
                                ${m.status === 'suspended' ? (lang === 'ja' ? '停止中' : isMm ? 'ရပ်ဆိုင်း' : 'Suspended') : m.status === 'deleted' ? (lang === 'ja' ? '退会' : isMm ? 'နုတ်ထွက်' : 'Deleted') : (lang === 'ja' ? '有効' : isMm ? 'အသက်ဝင်' : 'Active')}
                              </span>
                              <span style="font-size:10.5px; color:var(--ez-text-muted);">
                                ${lang === 'ja' ? '登録' : isMm ? 'မှတ်ပုံတင်' : 'Reg'}: ${m.registeredAt}
                              </span>
                            </div>
                          </div>
                        `).join('');
                      }

                      if (guestBookings.length > 0) {
                        itemsHtml += `
                          <div style="padding:4px 10px; font-size:10.5px; font-weight:700; color:var(--ez-text-secondary); text-transform:uppercase; background:var(--ez-surface-container-low, #f5f3f7); border-bottom:1px solid rgba(199,197,208,0.3); margin-top:${members.length > 0 ? '4px' : '0'};">
                            ${lang === 'ja' ? '一致したゲスト予約' : isMm ? 'ကိုက်ညီသော ဧည့်သည်ဘွတ်ကင်များ' : 'Matching Guest Bookings'}
                          </div>
                        `;
                        itemsHtml += guestBookings.map(g => `
                          <div class="ad08-shop-candidate-item"
                               style="padding:8px 12px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(199,197,208,0.3);"
                               onclick="ScreenAD07.selectUserCandidate('guest', '${g.id}')"
                               onmouseenter="this.style.background='var(--ez-surface-container-low, #f5f3f7)'"
                               onmouseleave="this.style.background='transparent'">
                            <div style="display:flex; flex-direction:column; gap:2px;">
                              <div style="font-weight:600; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                                <span style="font-family:monospace; color:var(--ez-primary);">${g.id}</span>
                                <span style="font-size:11.5px; color:var(--ez-text-primary);">${isMm && g.shopName_mm ? g.shopName_mm : g.shopName}</span>
                              </div>
                              <div style="font-size:11px; color:var(--ez-text-secondary);">
                                <span>${g.name}</span> • <span>${maskPersonalInfoString(g.phone)}</span>
                              </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                              <span class="ad08-badge" style="background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); font-size:10px; padding:2px 6px;">
                                ${lang === 'ja' ? 'ゲスト予約' : isMm ? 'ဧည့်သည်ဘွတ်ကင်' : 'Guest Booking'}
                              </span>
                              <span style="font-size:10.5px; color:var(--ez-text-muted);">
                                ${g.date} ${g.time}
                              </span>
                            </div>
                          </div>
                        `).join('');
                      }

                      return itemsHtml;
                    })()}
                  </div>
                ` : ''}
              </div>
            </div>

            <!-- Right: Validation Note: Exact Match required (BD §3.34 ②: 部分一致にはしない) -->
            <div style="font-size:11px; color:var(--ez-text-secondary); display:inline-flex; align-items:center; gap:4px; margin-left:auto;">
              ${getIcon('info', 12)}
              <span>${lang === 'ja' ? '個人情報保護のため完全一致で照会します' : isMm ? 'ကိုယ်ရေးအချက်အလက် ကာကွယ်ရေးအတွက် အတိအကျကိုက်ညီမှသာ ရှာဖွေပါမည်' : 'Exact match enforced for privacy protection'}</span>
            </div>
          </div>

          <!-- BD §3.34 ②: User Summary Strip -->
          ${activeGuest ? `
            <div style="margin-top:10px; padding:6px 12px; background:var(--ez-surface); border-radius:6px; border:1px solid rgba(16,185,129,0.3); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:12px;">
                <span style="display:inline-flex; align-items:center; gap:5px; font-weight:700; color:var(--ez-primary); font-family:monospace;">
                  ${getIcon('calendar', 14)} <span>${activeGuest.id}</span>
                </span>
                <span class="ad08-badge" style="background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); font-size:10.5px; padding:2px 7px;">
                  ${lang === 'ja' ? 'ゲスト予約' : isMm ? 'ဧည့်သည်ဘွတ်ကင်' : 'Guest Booking'}
                </span>
                <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? '店舗' : isMm ? 'ဆိုင်' : 'Shop'}: <strong style="color:var(--ez-text-primary);">${isMm && activeGuest.shopName_mm ? activeGuest.shopName_mm : activeGuest.shopName}</strong></span>
                <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? '来店' : isMm ? 'ရက်စွဲ' : 'Date'}: <strong style="color:var(--ez-text-primary);">${activeGuest.date} ${activeGuest.time}</strong></span>
                <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? '電話' : isMm ? 'ဖုန်း' : 'Phone'}: <strong style="color:var(--ez-text-primary);">${maskPersonalInfoString(activeGuest.phone)}</strong></span>
              </div>
              <div style="display:inline-flex; align-items:center; gap:6px;">
                <a href="#/admin/users?reservation_id=${encodeURIComponent(activeGuest.id)}" class="ad08-btn ad08-btn-lime" style="height:26px; padding:0 9px; text-decoration:none; font-size:11.5px; display:inline-flex; align-items:center; gap:4px;">
                  ${getIcon('externalLink', 12)} <span>${lang === 'ja' ? 'AD-05 予約詳細' : isMm ? 'AD-05 ဘွတ်ကင်အသေးစိတ်' : 'Open in AD-05'}</span>
                </a>
                <button type="button" class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px;" onclick="ScreenAD07.clearUserSelection()">
                  ${getIcon('x', 11)} <span>${lang === 'ja' ? '解除' : isMm ? 'ဖယ်ရှား' : 'Clear'}</span>
                </button>
              </div>
            </div>
          ` : activeUser ? `
            <div style="margin-top:10px; padding:6px 12px; background:var(--ez-surface); border-radius:6px; border:1px solid rgba(16,185,129,0.3); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:12px;">
                ${isDeletedOrAnonymized ? `
                  <!-- BD §3.34 ②: 退会・匿名化済みはユーザーIDのみ表示 -->
                  <span style="display:inline-flex; align-items:center; gap:5px; font-weight:700; color:var(--ez-text-secondary); font-family:monospace;">
                    ${getIcon('user', 14)} <span>${activeUser.id}</span>
                  </span>
                  <span class="ad08-badge" style="background:var(--ez-error-container); color:var(--ez-error); font-size:10.5px; padding:2px 7px; font-weight:700;">
                    ${lang === 'ja' ? '退会・匿名化済み' : isMm ? 'နုတ်ထွက်/အမည်ဝှက်ပြီး' : 'Withdrawn & Anonymized'}
                  </span>
                ` : `
                  <span style="display:inline-flex; align-items:center; gap:5px; font-weight:700; color:var(--ez-primary);">
                    ${getIcon('user', 14)} <span>${activeUser.name}</span>
                    <span style="font-size:11px; font-weight:normal; color:var(--ez-text-secondary); font-family:monospace;">(${activeUser.id})</span>
                  </span>
                  <span class="ad08-badge" style="background:${activeUser.status === 'suspended' ? 'var(--ez-tertiary-container)' : '#dcfce7'}; color:${activeUser.status === 'suspended' ? 'var(--ez-on-tertiary-container)' : '#166534'}; font-size:10.5px; padding:2px 7px;">
                    ${activeUser.status === 'suspended' ? (lang === 'ja' ? '停止中' : isMm ? 'ရပ်ဆိုင်း' : 'Suspended') : (lang === 'ja' ? '会員' : isMm ? 'အသင်းဝင်' : 'Active Member')}
                  </span>
                  <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? '登録日' : isMm ? 'မှတ်ပုံတင်ရက်' : 'Reg'}: <strong style="color:var(--ez-text-primary);">${activeUser.registeredAt}</strong></span>
                  <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? '最終ログイン' : isMm ? 'နောက်ဆုံးဝင်ရောက်ချိန်' : 'Last Login'}: <strong style="color:var(--ez-text-primary);">${activeUser.lastLogin ? activeUser.lastLogin.replace('T', ' ').substring(0, 16) : '—'}</strong></span>
                  <span style="color:var(--ez-text-secondary); font-size:11.5px;">${lang === 'ja' ? '直近90日ノーショウ' : isMm ? 'ရက် ၉၀ ပျက်ကွက်မှု' : '90d No-Shows'}: <strong style="color:var(--ez-text-primary);">${activeUser.no_show_count ?? activeUser.noShows ?? 0}</strong></span>
                `}
              </div>
              <div style="display:inline-flex; align-items:center; gap:6px;">
                <a href="#/admin/users?user_id=${encodeURIComponent(activeUser.id)}" class="ad08-btn ad08-btn-lime" style="height:26px; padding:0 9px; text-decoration:none; font-size:11.5px; display:inline-flex; align-items:center; gap:4px;">
                  ${getIcon('externalLink', 12)} <span>${lang === 'ja' ? 'AD-05 で開く' : isMm ? 'AD-05 တွင် ဖွင့်မည်' : 'Open in AD-05'}</span>
                </a>
                <button type="button" class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px;" onclick="ScreenAD07.clearUserSelection()">
                  ${getIcon('x', 11)} <span>${lang === 'ja' ? '解除' : isMm ? 'ဖယ်ရှား' : 'Clear'}</span>
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    // ── Collapsible Advanced Filters (Section ④-2: Compact 4-Column Grid) ──
    const resolvedPartition = resolvePartitionDisplay(fromDate, toDate, lang);
    const advancedFiltersCardHtml = showAdvancedFilters ? `
      <div class="ad08-glass-card" style="padding:10px 14px; margin-bottom:12px; background:var(--ez-surface-container-low); border:1px solid rgba(199,197,208,0.8);">
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; align-items:flex-end;">
          <!-- 1. Severity Filter -->
          <div>
            <label class="ad08-control-label" style="margin-bottom:4px; font-size:10px;">
              <span style="display:inline-flex;">${getIcon('alertCircle', 11)}</span>
              <span>${(typeof I18n !== 'undefined' && I18n.t('audit_label_severity')) || (lang === 'ja' ? '重要度' : isMm ? 'အရေးကြီးမှု' : 'Severity')}</span>
            </label>
            ${renderCustomSelect({
              id: 'ad07-severity-select',
              value: severityFilter,
              triggerStyle: 'height:34px; font-size:12.5px; padding:0 10px;',
              fullWidth: true,
              onChange: 'ScreenAD07.setSeverityFilter',
              options: [
                { value: 'ALL', label: (typeof I18n !== 'undefined' && I18n.t('audit_severity_all')) || (lang === 'ja' ? 'すべての重要度' : lang === 'mm' ? 'အဆင့် အားလုံး' : 'All Severities') },
                { value: 'critical', label: lang === 'ja' ? '緊急' : lang === 'mm' ? 'အရေးပေါ်' : 'Critical' },
                { value: 'warning', label: lang === 'ja' ? '要注意' : lang === 'mm' ? 'သတိပေး' : 'Warning' },
                ...(activeQuickView === 'needs_review' ? [] : [{ value: 'info', label: lang === 'ja' ? '通常' : lang === 'mm' ? 'ပုံမှန်' : 'Info' }])
              ]
            })}
          </div>

          <!-- 2. Grouped Actor Type Filter -->
          <div>
            <label class="ad08-control-label" style="margin-bottom:4px; font-size:10px;">
              <span style="display:inline-flex;">${getIcon('user', 11)}</span>
              <span>${(typeof I18n !== 'undefined' && I18n.t('audit_label_actor')) || (lang === 'ja' ? '操作者種別' : isMm ? 'လုပ်ဆောင်သူ' : 'Actor Type')}</span>
            </label>
            ${renderCustomSelect({
              id: 'ad07-actor-select',
              value: actorTypeFilter,
              triggerStyle: 'height:34px; font-size:12.5px; padding:0 10px;',
              fullWidth: true,
              onChange: 'ScreenAD07.setActorTypeFilter',
              options: [
                { value: 'ALL', label: (typeof I18n !== 'undefined' && I18n.t('audit_actor_all')) || (lang === 'ja' ? 'すべての操作者' : lang === 'mm' ? 'လုပ်ဆောင်သူ အားလုံး' : 'All Actors (7 Roles)') },
                { value: 'system_admin', label: lang === 'ja' ? 'システム管理者' : lang === 'mm' ? 'စနစ် စီမံခန့်ခွဲသူ' : 'System Admin' },
                { value: 'operator', label: lang === 'ja' ? '運営者' : lang === 'mm' ? 'စီမံခန့်ခွဲသူ' : 'Operator' },
                { value: 'shop_owner', label: lang === 'ja' ? '店舗オーナー' : lang === 'mm' ? 'ဆိုင်ပိုင်ရှင်' : 'Shop Owner' },
                { value: 'shop_staff', label: lang === 'ja' ? '店舗スタッフ' : lang === 'mm' ? 'ဆိုင်ဝန်ထမ်း' : 'Shop Staff' },
                { value: 'user', label: lang === 'ja' ? '一般会員' : lang === 'mm' ? 'အသင်းဝင် အသုံးပြုသူ' : 'Registered User' },
                { value: 'guest', label: lang === 'ja' ? 'ゲスト' : lang === 'mm' ? 'ဧည့်သည်' : 'Guest Customer' },
                { value: 'system', label: lang === 'ja' ? 'システム自動処理' : lang === 'mm' ? 'စနစ် အလိုအလျောက်' : 'System Daemon' }
              ]
            })}
          </div>

          <!-- 3. Target Type -->
          <div>
            <label class="ad08-control-label" style="margin-bottom:4px; font-size:10px;">
              <span style="display:inline-flex;">${getIcon('database', 11)}</span>
              <span>${(typeof I18n !== 'undefined' && I18n.t('audit_label_target_type')) || (lang === 'ja' ? '対象種別' : isMm ? 'ပစ်မှတ် အမျိုးအစား' : 'Target Type')}</span>
            </label>
            ${renderCustomSelect({
              id: 'ad07-target-type-select',
              value: targetTypeFilter,
              triggerStyle: 'height:34px; font-size:12.5px; padding:0 10px;',
              fullWidth: true,
              onChange: 'ScreenAD07.setTargetTypeFilter',
              options: [
                { value: 'ALL', label: lang === 'ja' ? 'すべての対象' : lang === 'mm' ? 'ပစ်မှတ် အားလုံး' : 'All Target Types' },
                { value: 'reservations', label: lang === 'ja' ? '予約' : lang === 'mm' ? 'ဘွတ်ကင်များ' : 'Reservations' },
                { value: 'shops', label: lang === 'ja' ? '店舗' : lang === 'mm' ? 'ဆိုင်များ' : 'Shops' },
                { value: 'users', label: lang === 'ja' ? 'ユーザー' : lang === 'mm' ? 'အသုံးပြုသူများ' : 'Users' },
                { value: 'admin_users', label: lang === 'ja' ? '運営アカウント' : lang === 'mm' ? 'Admin အကောင့်များ' : 'Admin Users' },
                { value: 'subscriptions', label: lang === 'ja' ? '店舗契約' : lang === 'mm' ? 'ဆိုင်စာချုပ်' : 'Subscriptions' },
                { value: 'refunds', label: lang === 'ja' ? '返金' : lang === 'mm' ? 'ပြန်အမ်းငွေ' : 'Refunds' },
                { value: 'reports', label: lang === 'ja' ? '帳票・エクスポート' : lang === 'mm' ? 'အစီရင်ခံစာ/ထုတ်ယူမှု' : 'Reports / Export' },
                { value: 'system', label: lang === 'ja' ? 'システム' : lang === 'mm' ? 'စနစ်' : 'System' }
              ]
            })}
          </div>

          <!-- 4. Active Partition & Reset -->
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <label class="ad08-control-label" style="margin-bottom:0; font-size:10px;">
                <span style="display:inline-flex;">${getIcon('database', 11)}</span>
                <span>${(typeof I18n !== 'undefined' && I18n.t('audit_label_partition')) || 'Resolved Partition'}</span>
              </label>
              <button type="button" class="ad08-btn" style="height:20px; padding:0 6px; font-size:10.5px; background:transparent; border:none; color:var(--ez-primary); text-decoration:underline; cursor:pointer;" onclick="ScreenAD07.resetAdvancedFilters()">
                ${(typeof I18n !== 'undefined' && I18n.t('audit_btn_reset')) || (lang === 'ja' ? 'リセット' : isMm ? 'ပြန်စမည်' : 'Reset')}
              </button>
            </div>
            <div style="height:34px; background:var(--ez-surface); border:1px solid rgba(199,197,208,0.8); border-radius:8px; display:flex; align-items:center; justify-content:space-between; padding:0 10px; font-size:11.5px; box-sizing:border-box;">
              <code style="color:var(--ez-primary); font-weight:700; font-size:11.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:calc(100% - 60px);" title="${resolvedPartition.tooltip}">${resolvedPartition.label}</code>
              <span style="font-size:10.5px; color:var(--ez-text-secondary); background:var(--ez-surface-container-high); padding:1px 5px; border-radius:4px; flex-shrink:0; margin-left:6px;">${totalRecords} hits</span>
            </div>
          </div>
        </div>
      </div>
    ` : '';

    // ── Quick View Tabs (Section ④: 8 Compact Tabs per BD §3.34) ──
    const quickViewTabs = [
      { key: 'needs_review', label: (lang === 'ja' ? '要確認' : isMm ? 'စိစစ်ရန်' : 'Review'), isDual: true },
      { key: 'auth', label: (lang === 'ja' ? '認証・不審' : isMm ? 'အကောင့်ဝင်/သံသယ' : 'Auth'), hasAlert: (suspiciousIndicators.length > 0) },
      { key: 'account', label: (lang === 'ja' ? 'アカウント' : isMm ? 'အကောင့်' : 'Account') },
      { key: 'reservation', label: (lang === 'ja' ? '予約' : isMm ? 'ဘွတ်ကင်' : 'Booking') },
      { key: 'shop', label: (lang === 'ja' ? '店舗' : isMm ? 'ဆိုင်' : 'Shop') },
      { key: 'data_access', label: (lang === 'ja' ? '個人情報・アクセス' : isMm ? 'ဒေတာ' : 'Privacy') },
      { key: 'system', label: (lang === 'ja' ? 'システム' : isMm ? 'စနစ်' : 'System') },
      { key: 'all', label: (lang === 'ja' ? 'すべて' : isMm ? 'အားလုံး' : 'All') }
    ];

    // ── Active Filter Chips Calculation (Section ⑤) ──
    const activeChips = [];
    if (viewMode === 'shop' && shopIdSearch) {
      const activeShop = getShopDetails(shopIdSearch);
      const shopDisplayName = activeShop ? (isMm && activeShop.name_mm ? activeShop.name_mm : activeShop.name) : shopIdSearch;
      const chipShopLabel = (typeof I18n !== 'undefined' && I18n.t('audit_chip_shop', { value: shopDisplayName })) ||
        (lang === 'ja' ? `店舗: ${shopDisplayName}` : lang === 'mm' ? `ဆိုင်: ${shopDisplayName}` : `Shop: ${shopDisplayName}`);
      activeChips.push({ label: chipShopLabel, onRemove: `ScreenAD07.clearShopSelection()` });
    }
    if (viewMode === 'shop' && shopStaffFilter !== 'ALL') {
      const chipStaffLabel = (lang === 'ja' ? `スタッフ: ${shopStaffFilter}` : lang === 'mm' ? `ဝန်ထမ်း: ${shopStaffFilter}` : `Staff: ${shopStaffFilter}`);
      activeChips.push({ label: chipStaffLabel, onRemove: `ScreenAD07.setShopStaffFilter('ALL')` });
    }
    if (viewMode === 'user' && userIdSearch) {
      const chipUserLabel = (typeof I18n !== 'undefined' && I18n.t('audit_chip_user', { value: userIdSearch })) ||
        (lang === 'ja' ? `ユーザー: ${userIdSearch}` : lang === 'mm' ? `အသုံးပြုသူ: ${userIdSearch}` : `User: ${userIdSearch}`);
      activeChips.push({ label: chipUserLabel, onRemove: `ScreenAD07.setUserIdSearch('')` });
    }
    if (activeQuickView !== 'all') {
      const qvObj = quickViewTabs.find(t => t.key === activeQuickView);
      if (qvObj) {
        activeChips.push({ label: qvObj.label, onRemove: `ScreenAD07.setActiveQuickView('all')` });
      } else if (activeQuickView === 'security') {
        activeChips.push({ label: lang === 'ja' ? 'セキュリティ (認証・データ参照)' : isMm ? 'လုံခြုံရေး (Auth & Data Access)' : 'Security (Auth + Data Access)', onRemove: `ScreenAD07.setActiveQuickView('all')` });
      }
    }
    if (searchQuery.trim()) {
      const chipSearchLabel = (typeof I18n !== 'undefined' && I18n.t('audit_chip_search', { value: searchQuery })) ||
        (lang === 'ja' ? `"${searchQuery}"` : `"${searchQuery}"`);
      activeChips.push({ label: chipSearchLabel, onRemove: `ScreenAD07.handleSearch('')` });
    }
    if (severityFilter !== 'ALL') {
      activeChips.push({ label: `Severity: ${severityFilter}`, onRemove: `ScreenAD07.setSeverityFilter('ALL')` });
    }
    if (actorTypeFilter !== 'ALL') {
      activeChips.push({ label: `Actor: ${actorTypeFilter}`, onRemove: `ScreenAD07.setActorTypeFilter('ALL')` });
    }
    if (targetTypeFilter !== 'ALL') {
      activeChips.push({ label: `Target: ${targetTypeFilter}`, onRemove: `ScreenAD07.setTargetTypeFilter('ALL')` });
    }
    if (targetIdQuery.trim()) {
      activeChips.push({ label: `Target ID: ${targetIdQuery}`, onRemove: `ScreenAD07.setTargetIdQuery('')` });
    }
    excludedConditions.forEach((ex, idx) => {
      const chipExcludeLabel = (typeof I18n !== 'undefined' && I18n.t('audit_chip_exclude', { value: ex.label || ex.value })) ||
        (lang === 'ja' ? `除外: ${ex.label || ex.value}` : lang === 'mm' ? `ဖယ်ထုတ်: ${ex.label || ex.value}` : `Exclude: ${ex.label || ex.value}`);
      activeChips.push({ label: chipExcludeLabel, isExclude: true, onRemove: `ScreenAD07.removeExcludedCondition(${idx})` });
    });

    const appliedFiltersLabel = (typeof I18n !== 'undefined' && I18n.t('audit_applied_filters')) ||
      (isMm ? 'စစ်ထုတ်မှု:' : lang === 'ja' ? '条件:' : 'Filters:');

    // ── Row 2: Compact Category Tabs + Active Chips + Records Hit Count & Export CSV (BD §3.34 ④, ⑤) ──
    const toolbarRow2Html = `
      <div class="ad08-glass-card" style="padding:6px 12px; margin-bottom:12px; display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <!-- Compact Segmented Category Tabs -->
          <div class="ad08-nav-tabs">
            ${quickViewTabs.map(tab => {
              const isActive = (activeQuickView === tab.key);
              let badgeHtml = '';
              if (tab.isDual) {
                badgeHtml = `
                  <span style="display:inline-flex; gap:2px; margin-left:3px; font-size:9.5px; font-weight:700;">
                    <span style="background:var(--ez-error); color:#fff; padding:0 4px; border-radius:9999px; line-height:15px; height:15px;">${quickViewCounts.needs_review_crit}</span>
                    <span style="background:#d97706; color:#fff; padding:0 4px; border-radius:9999px; line-height:15px; height:15px;">${quickViewCounts.needs_review_warn}</span>
                  </span>
                `;
              } else {
                const count = quickViewCounts[tab.key] || 0;
                badgeHtml = `
                  <span class="ad08-nav-badge" style="background:${isActive ? 'rgba(255,255,255,0.25)' : 'var(--ez-surface-container-highest)'}; color:${isActive ? '#fff' : 'var(--ez-text-secondary)'}; font-size:10px; padding:0 5px; border-radius:9999px; margin-left:3px; font-weight:700; height:15px; line-height:15px; display:inline-flex; align-items:center;">
                    ${count}
                  </span>
                `;
              }
              return `
                <button class="ad08-nav-tab-btn ${isActive ? 'active' : ''}" onclick="ScreenAD07.setActiveQuickView('${tab.key}')">
                  <span>${tab.label}</span>
                  ${tab.hasAlert ? `<span style="color:#f59e0b; display:inline-flex;">${getIcon('alertTriangle', 12)}</span>` : ''}
                  ${badgeHtml}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Right side: Records Hit Count + Secondary Export CSV Button -->
          <div style="font-size:12px; color:var(--ez-text-secondary); font-weight:600; display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-left:auto;">
            <div>
              <span>${(typeof I18n !== 'undefined' && I18n.t('audit_results_count', { count: `<strong>${totalRecords}</strong>` })) ||
                (lang === 'ja' ? `該当 <strong>${totalRecords}</strong> 件` : lang === 'mm' ? `<strong>${totalRecords}</strong> ခု` : `<strong>${totalRecords}</strong> records`)}</span>
              <span style="font-size:11px; color:var(--ez-text-muted); margin-left:3px;">${(typeof I18n !== 'undefined' && I18n.t('audit_results_breakdown', {
                crit: filteredLogs.filter(l => l.severity === 'critical').length,
                warn: filteredLogs.filter(l => l.severity === 'warning').length
              })) || (lang === 'ja' ? `(緊急 ${filteredLogs.filter(l => l.severity === 'critical').length} · 要注意 ${filteredLogs.filter(l => l.severity === 'warning').length})` :
                      lang === 'mm' ? `(အရေးပေါ် ${filteredLogs.filter(l => l.severity === 'critical').length} · သတိပေး ${filteredLogs.filter(l => l.severity === 'warning').length})` :
                      `(Critical: ${filteredLogs.filter(l => l.severity === 'critical').length} · Warning: ${filteredLogs.filter(l => l.severity === 'warning').length})`)}</span>
            </div>

            <!-- Export CSV as Secondary Button -->
            <button class="ad08-btn ad08-btn-secondary" style="height:28px; padding:0 10px; font-size:11.5px; display:inline-flex; align-items:center; gap:5px;" onclick="ScreenAD07.toggleExportConfirmModal(true)" ${isExporting ? 'disabled' : ''}>
              ${getIcon('download', 13)}
              <span>${isExporting ? ((typeof I18n !== 'undefined' && I18n.t('audit_btn_exporting')) || 'Exporting...') : ((typeof I18n !== 'undefined' && I18n.t('audit_btn_export')) || 'Export CSV')}</span>
            </button>
          </div>
        </div>

        <!-- Inline Active Filter Chips Strip (Only renders when there are active filters or clear all is relevant) -->
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; padding-top:4px; border-top:${activeChips.length > 0 ? '1px dashed rgba(199,197,208,0.6)' : 'none'};">
          <span style="font-size:11px; font-weight:700; color:var(--ez-text-secondary);">${appliedFiltersLabel}</span>
          ${activeChips.length === 0 ? `
            <span style="font-size:11px; color:var(--ez-text-muted);">${isMm ? 'မရှိပါ' : lang === 'ja' ? 'なし' : 'None'}</span>
          ` : activeChips.map(c => `
            <span class="ad08-chip">
              <span>${c.label}</span>
              <button class="ad08-chip-close" onclick="${c.onRemove}">&times;</button>
            </span>
          `).join('')}
          ${activeChips.length > 0 ? `
            <button onclick="ScreenAD07.resetFilters()" style="background:transparent; border:none; color:var(--ez-primary); font-size:11px; text-decoration:underline; cursor:pointer; font-weight:600; margin-left:4px;">
              ${(typeof I18n !== 'undefined' && I18n.t('audit_clear_all_filters')) || (isMm ? 'အားလုံးရှင်းမည်' : lang === 'ja' ? '条件クリア' : 'Clear All')}
            </button>
          ` : ''}
        </div>
      </div>
    `;

    // ── Suspicious Access Indicators Panel (Section ⑥) ──
    let suspiciousPanelHtml = '';
    if ((activeQuickView === 'needs_review' || activeQuickView === 'auth') && suspiciousIndicators.length > 0) {
      const suspiciousTitle = (typeof I18n !== 'undefined' && I18n.t('audit_suspicious_title')) ||
        (lang === 'ja' ? '不審アクセスの兆候' : lang === 'mm' ? 'သံသယဖြစ်ဖွယ် ဝင်ရောက်မှု သတိပေးချက်များ' : 'Suspicious Access Indicators');

      const suspiciousBadge = (typeof I18n !== 'undefined' && I18n.t('audit_suspicious_patterns_detected', { count: suspiciousIndicators.length })) ||
        (lang === 'ja' ? `${suspiciousIndicators.length}件の兆候を検知` : lang === 'mm' ? `${suspiciousIndicators.length} ခု သတိပေးချက် တွေ့ရှိသည်` : `${suspiciousIndicators.length} Alert Patterns Detected`);

      suspiciousPanelHtml = `
        <div class="ad08-suspicious-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div style="font-weight:700; font-size:14px; color:#92400e; display:flex; align-items:center; gap:8px;">
              ${getIcon('alertTriangle', 18)}
              <span>${suspiciousTitle}</span>
            </div>
            <span style="font-size:11.5px; color:#b45309; background:#fef3c7; padding:2px 8px; border-radius:9999px; border:1px solid #fcd34d; font-weight:600;">
              ${suspiciousBadge}
            </span>
          </div>

          <div class="ad08-suspicious-grid">
            ${suspiciousIndicators.map(ind => {
              const tileTitle = (lang === 'ja' ? ind.titleJa : lang === 'mm' ? ind.titleMm : ind.titleEn) || ind.titleJa || ind.title;
              const tileDesc = (lang === 'ja' ? ind.descJa : lang === 'mm' ? ind.descMm : ind.descEn) || ind.descJa || ind.desc;
              const tileAction = (lang === 'ja' ? ind.actionLabelJa : lang === 'mm' ? ind.actionLabelMm : ind.actionLabelEn) || ind.actionLabelJa || ind.actionLabel;
              return `
              <div class="ad08-suspicious-tile" onclick="ScreenAD07.handleSuspiciousIndicatorClick('${ind.filterKey}', '${ind.filterValue}')">
                <div>
                  <div style="font-weight:700; font-size:13px; color:${ind.severity === 'critical' ? 'var(--ez-error)' : '#92400e'}; display:flex; align-items:center; gap:6px;">
                    <span style="width:8px; height:8px; border-radius:50%; background:${ind.severity === 'critical' ? 'var(--ez-error)' : '#d97706'};"></span>
                    <span>${tileTitle}</span>
                  </div>
                  <div style="font-size:12px; color:var(--ez-text-secondary); margin-top:6px; line-height:1.4;">
                    ${tileDesc}
                  </div>
                </div>
                <div style="margin-top:10px; display:flex; justify-content:flex-end;">
                  <button class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px; background:#fff;">
                    ${tileAction} &rarr;
                  </button>
                </div>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // ── Table Rows (Section ⑦) ──
    const emptyRelaxationSuggestions = calculateConditionRelaxations();
    const rowsHtml = pagedLogs.length === 0 ? `
      <tr>
        <td colspan="9" style="text-align:center; padding:44px 20px; color:var(--ez-text-muted);">
          <div style="display:flex; justify-content:center; margin-bottom:10px; color:var(--ez-text-muted);">${getIcon('search', 36)}</div>
          <div style="font-weight:700; font-size:16px; color:var(--ez-text-primary);">
            ${(typeof I18n !== 'undefined' && I18n.t('audit_empty_title')) || (isMm ? 'ကိုက်ညီသော စာရင်းစစ် မှတ်တမ်း မရှိပါ' : 'No audit logs match current filters')}
          </div>
          <div style="font-size:13px; margin-top:6px; color:var(--ez-text-secondary); max-width:540px; margin-left:auto; margin-right:auto;">
            ${(typeof I18n !== 'undefined' && I18n.t('msg_empty_logs')) || (isMm ? 'လက်ရှိ ရွေးချယ်ထားသော စစ်ထုတ်မှုများနှင့် ကိုက်ညီသည့် မှတ်တမ်း မတွေ့ရှိပါ။' : 'No logs match the current filter combination.')}
          </div>
          ${emptyRelaxationSuggestions.length > 0 ? `
            <div style="margin-top:16px; padding:12px 16px; background:var(--ez-surface-container-low); border-radius:10px; border:1px solid var(--ez-outline-variant); max-width:600px; margin-left:auto; margin-right:auto; text-align:center;">
              <div style="font-size:12px; font-weight:700; color:var(--ez-primary); display:flex; align-items:center; justify-content:center; gap:6px; margin-bottom:10px;">
                ${getIcon('helpCircle', 14)}
                <span>${isMm ? 'အကြံပြုချက်- အောက်ပါ ကန့်သတ်ချက်များထဲမှ တစ်ခုကို ဖြေလျှော့ပါက မှတ်တမ်းများ ထွက်ပေါ်လာမည်ဖြစ်ပါသည်:' : 'Suggested Filter Relaxations:'}</span>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
                ${emptyRelaxationSuggestions.map(sug => `
                  <button type="button"
                          class="ad08-btn ad08-btn-lime"
                          style="font-size:12px; padding:6px 12px; height:auto; display:inline-flex; align-items:center; gap:6px; box-shadow:0 1px 3px rgba(0,0,0,0.08);"
                          onclick="${sug.actionCode}">
                    ${getIcon('filter', 13)}
                    <span>${isMm ? sug.titleMm : sug.titleEn}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <div style="margin-top:16px;">
            <button class="ad08-btn" onclick="ScreenAD07.resetFilters()">
              ${isMm ? 'စစ်ထုတ်မှုအားလုံး ပြန်လည်သတ်မှတ်မည်' : 'Reset to Default View'}
            </button>
          </div>
        </td>
      </tr>
    ` : pagedLogs.map(log => {
      const createdDate = (log.created_at || log.timestamp || '').split('T')[0];
      const createdTime = ((log.created_at || log.timestamp || '').split('T')[1] || '').substring(0, 5);
      const severity = log.severity || 'info';
      const systemActorLabel = lang === 'ja' ? 'システム' : lang === 'mm' ? 'စနစ်' : 'System';
      let actorLabel = log.actor_name || log.operator || systemActorLabel;
      if (log.actor_type === 'guest' || actorLabel === 'Unknown Guest' || actorLabel === 'Unknown Visitor') {
        actorLabel = (typeof I18n !== 'undefined' && I18n.t('audit_actor_guest')) || (lang === 'ja' ? 'ゲスト' : lang === 'mm' ? 'ဧည့်သည်' : 'Guest');
      } else if (log.actor_type === 'system' || actorLabel === 'System') {
        actorLabel = systemActorLabel;
      }
      const actionName = formatActionLabel(log.action || log.type);
      const targetDisplay = formatTargetDisplay(log);

      return `
        <tr class="ad08-log-row severity-row-${severity}">
          <!-- 1. Timestamp (Yangon Time) -->
          <td style="white-space:nowrap;">
            <div style="font-weight:600; font-size:12px; color:var(--ez-text-primary); font-family:var(--font-mono, monospace);">${createdDate} ${createdTime}</div>
            <div style="font-size:10.5px; color:var(--ez-text-muted);">${formatRelativeTime(log.created_at || log.timestamp)}</div>
          </td>

          <!-- 2. Severity Badge -->
          <td>
            <span class="ad08-interactive-cell" onclick="ScreenAD07.setSeverityFilter('${severity}')" title="Filter by ${severity}">
              <span class="ad08-badge badge-severity-${severity}" style="font-size:10px; padding:2px 7px; border-radius:9999px; font-weight:700;">
                ${lang === 'mm' ? (severity === 'critical' ? 'အရေးပေါ်' : severity === 'warning' ? 'သတိပေး' : 'ပုံမှန်') : (lang === 'ja' ? (severity === 'critical' ? '重大' : severity === 'warning' ? '警告' : '通常') : severity.toUpperCase())}
              </span>
            </span>
          </td>

          <!-- 3. Action (What) -->
          <td>
            <div class="ad08-interactive-cell" style="flex-direction:column; align-items:flex-start;" title="System Action: ${log.action || log.type}">
              <div style="font-weight:700; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                <span>${actionName}</span>
                <button class="ad08-cell-action-btn" onclick="event.stopPropagation(); ScreenAD07.addExcludedCondition('action', '${log.action || log.type}', '${actionName}')" title="Exclude this action">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_btn_exclude_cell')) || (lang === 'ja' ? '- 除外' : lang === 'mm' ? '- ဖယ်ထုတ်မည်' : '- Exclude')}
                </button>
              </div>
              <div style="margin-top:2px;">
                <span class="badge-category">${formatCategoryLabel(log.category || 'general')}</span>
              </div>
            </div>
          </td>

          <!-- 4. Actor (Who) -->
          <td>
            <div class="ad08-interactive-cell" style="flex-direction:column; align-items:flex-start;">
              <div style="font-weight:700; font-size:12.5px; color:var(--ez-text-primary); display:flex; align-items:center; gap:6px;">
                <span>${actorLabel}</span>
                <button class="ad08-cell-action-btn" onclick="event.stopPropagation(); ScreenAD07.addExcludedCondition('actor', '${log.actor_id || actorLabel}', '${actorLabel}')" title="Exclude this actor">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_btn_exclude_cell')) || (lang === 'ja' ? '- 除外' : lang === 'mm' ? '- ဖယ်ထုတ်မည်' : '- Exclude')}
                </button>
              </div>
              <span class="ad08-badge badge-actor-${log.actor_type || 'system'}" style="margin-top:2px; font-size:9.5px; padding:1px 6px; border-radius:9999px;">
                ${formatActorTypeLabel(log.actor_type)}
              </span>
            </div>
          </td>

          <!-- 5. Target Entity -->
          <td>
            <div style="font-weight:600; font-size:12px; color:var(--ez-text-primary);">${targetDisplay}</div>
            <div style="font-size:10.5px; color:var(--ez-text-muted);">${formatTargetTypeLabel(log.target_type)}</div>
          </td>

          <!-- 6. Shop -->
          <td>
            ${log.shop_id ? `
              <span class="ad08-interactive-cell" onclick="ScreenAD07.navigateToShopLogs('${log.shop_id}')" title="View shop audit logs (${log.shop_name || log.shop_id})">
                <span style="font-weight:600; color:var(--ez-primary); text-decoration:underline; font-size:12px;">${log.shop_name || log.shop_id}</span>
                <button class="ad08-cell-action-btn" onclick="event.stopPropagation(); ScreenAD07.addExcludedCondition('shop', '${log.shop_id}', '${log.shop_name || log.shop_id}')" title="Exclude this shop">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_btn_exclude_cell')) || (lang === 'ja' ? '- 除外' : lang === 'mm' ? '- ဖယ်ထုတ်မည်' : '- Exclude')}
                </button>
              </span>
            ` : `<span style="color:var(--ez-text-muted);">—</span>`}
          </td>

          <!-- 7. Related User -->
          <td>
            ${log.subject_user_id ? `
              <span class="ad08-interactive-cell" onclick="ScreenAD07.navigateToUserLogs('${log.subject_user_id}')" title="View user audit logs (${log.subject_user_id})">
                <span style="font-weight:600; color:var(--ez-primary); text-decoration:underline; font-size:12px;">${log.subject_user_name || log.subject_user_id}</span>
                <button class="ad08-cell-action-btn" onclick="event.stopPropagation(); ScreenAD07.addExcludedCondition('user', '${log.subject_user_id}', '${log.subject_user_name || log.subject_user_id}')" title="Exclude this user">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_btn_exclude_cell')) || (lang === 'ja' ? '- 除外' : lang === 'mm' ? '- ဖယ်ထုတ်မည်' : '- Exclude')}
                </button>
              </span>
            ` : `<span style="color:var(--ez-text-muted);">—</span>`}
          </td>

          <!-- 8. IP Address -->
          <td>
            <span class="ad08-interactive-cell" onclick="ScreenAD07.handleSearch('${log.ip_address}')" title="Filter by IP ${log.ip_address}">
              <span style="font-family:monospace; font-size:11px; color:var(--ez-text-secondary);">${log.ip_address || '—'}</span>
              <button class="ad08-cell-action-btn" onclick="event.stopPropagation(); ScreenAD07.addExcludedCondition('ip', '${log.ip_address}', 'IP ${log.ip_address}')" title="Exclude this IP">
                ${(typeof I18n !== 'undefined' && I18n.t('audit_btn_exclude_cell')) || (lang === 'ja' ? '- 除外' : lang === 'mm' ? '- ဖယ်ထုတ်မည်' : '- Exclude')}
              </button>
            </span>
          </td>

          <!-- 9. Row Action (Details) -->
          <td style="text-align:right; white-space:nowrap;">
            <button class="ad08-btn" style="height:28px; padding:0 10px; font-size:11.5px;" onclick="ScreenAD07.openLogModal('${log.id}')">
              ${getIcon('eye', 13)} <span>${(typeof I18n !== 'undefined' && I18n.t('audit_btn_view_detail')) || (lang === 'ja' ? '詳細' : lang === 'mm' ? 'ကြည့်မည်' : 'View')}</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // ── Table Card Container (Section ⑦) ──
    const tableHtml = `
      <div class="ad08-glass-card" style="margin-bottom:20px; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="ad08-table" style="min-width:1080px;">
            <thead>
              <tr>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_timestamp')) || (lang === 'ja' ? '日時 (Yangon)' : lang === 'mm' ? 'အချိန် (ရန်ကုန်)' : 'Timestamp (Yangon)')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_severity')) || (lang === 'ja' ? '重要度' : lang === 'mm' ? 'အရေးကြီးမှုအဆင့်' : 'Severity')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_action')) || (lang === 'ja' ? '操作' : lang === 'mm' ? 'လုပ်ဆောင်ချက်' : 'Action')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_actor')) || (lang === 'ja' ? '操作者' : lang === 'mm' ? 'လုပ်ဆောင်သူ' : 'Actor')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_target')) || (lang === 'ja' ? '対象' : lang === 'mm' ? 'ပစ်မှတ်' : 'Target')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_shop')) || (lang === 'ja' ? '店舗' : lang === 'mm' ? 'ဆိုင်' : 'Shop')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_related_user')) || (lang === 'ja' ? '関連ユーザー' : lang === 'mm' ? 'သက်ဆိုင်ရာ အသုံးပြုသူ' : 'Related User')}</th>
                <th>${(typeof I18n !== 'undefined' && I18n.t('audit_th_ip')) || 'IP'}</th>
                <th style="text-align:right;">${(typeof I18n !== 'undefined' && I18n.t('audit_th_details')) || (lang === 'ja' ? '詳細' : lang === 'mm' ? 'အသေးစိတ်' : 'Details')}</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Cursor Pagination Controls (matching AD-04/AD-05) -->
        ${totalPages > 1 ? `
          <div class="ad08-table-footer">
            <div class="ad08-table-count">
              ${lang === 'ja'
                ? `<strong>${totalRecords > 0 ? startIndex + 1 : 0} - ${endIndex}</strong> / ${totalRecords} 件を表示中`
                : isMm
                  ? `ပြသနေသည် <strong>${totalRecords > 0 ? startIndex + 1 : 0} - ${endIndex}</strong> / ${totalRecords} မှတ်တမ်း`
                  : `Showing <strong>${totalRecords > 0 ? startIndex + 1 : 0} - ${endIndex}</strong> / ${totalRecords} logs`}
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <button class="ad08-pagination-btn" aria-label="Previous Page" ${currentPage <= 1 ? 'disabled' : ''} onclick="ScreenAD07.setPage(${currentPage - 1})">
                ${getIcon('chevronLeft', 14)} ${isMm ? 'ယခင်' : lang === 'ja' ? '前へ' : 'Prev'}
              </button>
              <span style="font-size:12.5px; font-weight:600; font-family:'Inter',sans-serif; color:var(--ez-text-primary);">${isMm ? `စာမျက်နှာ ${currentPage} / ${totalPages}` : lang === 'ja' ? `${currentPage} / ${totalPages} ページ` : `Page ${currentPage} / ${totalPages}`}</span>
              <button class="ad08-pagination-btn" aria-label="Next Page" ${currentPage >= totalPages ? 'disabled' : ''} onclick="ScreenAD07.setPage(${currentPage + 1})">
                ${isMm ? 'ရှေ့သို့' : lang === 'ja' ? '次へ' : 'Next'} ${getIcon('chevronRight', 14)}
              </button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // ── Modal / Right Slide-Over Inspector Drawer (Section ⑧) ──
    const selectedLog = selectedLogId ? (MockData.auditLogs || []).find(l => l.id === selectedLogId) : null;
    const logModalHtml = selectedLog ? `
      <div style="position:fixed; inset:0; z-index:9000; display:flex; justify-content:flex-end; background:rgba(19,21,70,0.45); backdrop-filter:blur(8px);" onclick="ScreenAD07.openLogModal(null)">
        <div style="width:100%; max-width:640px; height:100vh; background:var(--ez-surface); box-shadow:0 12px 32px rgba(19,21,70,0.25); border-left:1px solid rgba(199,197,208,0.8); display:flex; flex-direction:column;" onclick="event.stopPropagation()">
          
          <!-- Drawer Header (BD §3.34 ⑧: Action Name, Severity Badge, Log ID, Timestamp) -->
          <div style="background:var(--ez-primary); color:var(--ez-on-primary); padding:16px 20px; display:flex; justify-content:space-between; align-items:flex-start;">
            <div style="flex:1; padding-right:12px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h2 style="font-size:17px; color:var(--ez-on-primary); margin:0; font-weight:700; line-height:1.3;">
                  ${formatActionLabel(selectedLog.action || selectedLog.type)}
                </h2>
                <span class="ad08-badge badge-severity-${selectedLog.severity || 'info'}" style="font-size:10.5px; padding:2px 7px;">${(selectedLog.severity || 'info').toUpperCase()}</span>
              </div>
              <div style="margin-top:5px; font-size:11.5px; color:var(--ez-secondary-container); display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-family:monospace; letter-spacing:0.3px;">${selectedLog.id}</span>
                <span>•</span>
                <span>${selectedLog.created_at || selectedLog.timestamp}</span>
                <span style="opacity:0.85;">(${formatRelativeTime(selectedLog.created_at || selectedLog.timestamp)})</span>
              </div>
            </div>
            <button onclick="ScreenAD07.openLogModal(null)" aria-label="Close" style="background:transparent; border:none; color:var(--ez-on-primary); cursor:pointer; padding:6px; display:flex; border-radius:6px;">
              ${getIcon('x', 20)}
            </button>
          </div>

          <!-- Drawer Content -->
          <div style="padding:20px; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:14px;">
            
            <!-- Metadata Grid -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px 14px; background:var(--ez-surface-container-low); padding:12px 14px; border-radius:8px; border:1px solid rgba(199,197,208,0.6);">
              <div>
                <span style="font-size:11px; font-weight:600; color:var(--ez-text-secondary); text-transform:uppercase;">${isMm ? 'လုပ်ဆောင်သူ:' : lang === 'ja' ? '操作者:' : 'Actor:'}</span>
                <div style="font-weight:700; margin-top:2px; font-size:13px;">
                  ${selectedLog.actor_type === 'guest'
                    ? ((typeof I18n !== 'undefined' && I18n.t('audit_actor_guest')) || (lang === 'ja' ? 'ゲスト' : lang === 'mm' ? 'ဧည့်သည်' : 'Guest'))
                    : `${(selectedLog.actor_type === 'system' || (!selectedLog.actor_name && !selectedLog.operator)) ? (isMm ? 'စနစ်' : lang === 'ja' ? 'システム' : 'System') : (selectedLog.actor_name || selectedLog.operator)} (${formatActorTypeLabel(selectedLog.actor_type)})`}
                </div>
                <div style="margin-top:2px; font-size:11px; font-family:monospace; color:var(--ez-text-secondary);">
                  ${isMm ? 'လုပ်ဆောင်သူ ID' : 'Actor ID'}: <code>${selectedLog.actor_id || '—'}</code>
                </div>
              </div>
              <div>
                <span style="font-size:11px; font-weight:600; color:var(--ez-text-secondary); text-transform:uppercase;">${isMm ? 'အမျိုးအစားနှင့် လုပ်ဆောင်ချက်:' : lang === 'ja' ? 'カテゴリ・操作:' : 'Category &amp; Action:'}</span>
                <div style="margin-top:2px; display:flex; align-items:center; gap:6px;">
                  <span class="badge-category">${formatCategoryLabel(selectedLog.category)}</span>
                  <code style="font-size:11.5px; font-family:monospace; color:var(--ez-primary);">${selectedLog.action || selectedLog.type}</code>
                </div>
              </div>
              <div>
                <span style="font-size:11px; font-weight:600; color:var(--ez-text-secondary); text-transform:uppercase;">${isMm ? 'ပစ်မှတ်နှင့် ဆက်စပ်မှု:' : lang === 'ja' ? '対象・関連:' : 'Target &amp; Relations:'}</span>
                <div style="font-weight:700; margin-top:2px; font-size:13px;">${formatTargetDisplay(selectedLog)}</div>
                <!-- BD §3.34 ⑧: 店舗(→ AD-04)・関連ユーザー(→ AD-05)・予約(→ AD-05 予約詳細)へのリンク -->
                <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
                  ${selectedLog.shop_id ? `
                    <a href="#/admin/shop-management?shop_id=${encodeURIComponent(selectedLog.shop_id)}" class="ad08-btn ad08-btn-lime" style="height:22px; padding:0 6px; font-size:10px; text-decoration:none; display:inline-flex; align-items:center; gap:3px;">
                      ${getIcon('externalLink', 10)} <span>${isMm ? 'ဆိုင်စီမံခန့်ခွဲမှု' : lang === 'ja' ? '店舗管理へ' : 'View Shop'}</span>
                    </a>
                  ` : ''}
                  ${selectedLog.subject_user_id ? `
                    <a href="#/admin/users?user_id=${encodeURIComponent(selectedLog.subject_user_id)}" class="ad08-btn ad08-btn-lime" style="height:22px; padding:0 6px; font-size:10px; text-decoration:none; display:inline-flex; align-items:center; gap:3px;">
                      ${getIcon('externalLink', 10)} <span>${isMm ? 'သုံးစွဲသူအချက်အလက်' : lang === 'ja' ? 'ユーザー管理へ' : 'View User'}</span>
                    </a>
                  ` : ''}
                  ${(selectedLog.target_type === 'reservations' || (selectedLog.request_body && selectedLog.request_body.reservation_id)) ? `
                    <a href="#/admin/users?reservation_id=${encodeURIComponent(selectedLog.target_id || (selectedLog.request_body && selectedLog.request_body.reservation_id))}" class="ad08-btn" style="height:22px; padding:0 6px; font-size:10px; text-decoration:none; display:inline-flex; align-items:center; gap:3px;">
                      ${getIcon('externalLink', 10)} <span>${isMm ? 'ဘွတ်ကင်အသေးစိတ်' : lang === 'ja' ? '予約詳細へ' : 'Reservation Detail'}</span>
                    </a>
                  ` : ''}
                </div>
              </div>
              <div>
                <span style="font-size:11px; font-weight:600; color:var(--ez-text-secondary); text-transform:uppercase;">${isMm ? 'အပိုင်းခွဲ (Partition):' : 'Partition:'}</span>
                <div style="margin-top:2px; font-size:11px; font-family:monospace; color:var(--ez-text-secondary);">${selectedLog.partition_name || 'operation_logs_y2026m07'}</div>
              </div>
              <div style="grid-column:1 / -1;">
                <span style="font-size:11px; font-weight:600; color:var(--ez-text-secondary); text-transform:uppercase;">${isMm ? 'ကွန်ရက်နှင့် Request:' : lang === 'ja' ? 'ネットワーク情報:' : 'Network &amp; Client:'}</span>
                <div style="margin-top:2px; font-size:11.5px; font-family:monospace; color:var(--ez-text-primary);">
                  IP: ${selectedLog.ip_address} | Request ID: <code>${selectedLog.request_id}</code>
                </div>
              </div>
            </div>

            <!-- Follow Sequence Section (前後を追う: BD §3.34 ⑧) -->
            <div style="background:var(--ez-bg); padding:10px 12px; border-radius:8px; border:1px solid rgba(199,197,208,0.7);">
              <div style="font-size:11.5px; font-weight:700; color:var(--ez-primary); margin-bottom:6px; display:flex; align-items:center; gap:6px;">
                ${getIcon('link', 13)} <span>${(typeof I18n !== 'undefined' && I18n.t('audit_follow_sequences_title')) || (lang === 'ja' ? '前後を追う' : lang === 'mm' ? 'မှတ်တမ်း အစဉ်လိုက် ခြေရာခံခြင်း' : 'Follow Log Sequences')}</span>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px;" onclick="ScreenAD07.followSameRequestId('${selectedLog.request_id}')">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_follow_same_request')) || (lang === 'ja' ? '同じリクエストIDのログ' : lang === 'mm' ? 'တူညီသော Request ID မှတ်တမ်းများ' : 'Same Request ID Logs')}
                </button>
                <button class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px;" onclick="ScreenAD07.followActorWindow('${selectedLog.actor_id || selectedLog.actor_name}')">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_follow_actor_window')) || (lang === 'ja' ? 'この操作者の前後30分のログ' : lang === 'mm' ? 'ဤလုပ်ဆောင်သူ၏ မိနစ် ၃၀ အတွင်း မှတ်တမ်းများ' : 'Actor ±30 Mins Logs')}
                </button>
                <button class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px;" onclick="ScreenAD07.followTargetHistory('${selectedLog.target_id}')">
                  ${(typeof I18n !== 'undefined' && I18n.t('audit_follow_target_history')) || (lang === 'ja' ? 'この対象の全履歴' : lang === 'mm' ? 'ဤပစ်မှတ်၏ မှတ်တမ်း ရာဇဝင် အားလုံး' : 'All History for Target')}
                </button>
              </div>
            </div>

            <!-- JSON Payload View (Masked summary per r262 AD-07; PERM-003 system_admin only) -->
            <div>
              ${currentAdminRole === 'system_admin' ? `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:8px; flex-wrap:wrap;">
                  <span style="font-size:12px; font-weight:700; color:var(--ez-text-primary); display:inline-flex; align-items:center; gap:6px;">
                    <span>request_body (${isMm ? 'ဖုံးကွယ်ထားသော အနှစ်ချုပ်' : 'Masked JSON Summary'})</span>
                    <span style="font-size:10px; font-weight:700; padding:1px 6px; border-radius:4px; background:var(--ez-warning-container, #fef3c7); color:#92400e;">${isMm ? 'PII ဖုံးကွယ်ပြီး' : 'Masked'}</span>
                  </span>
                  <button class="ad08-btn" style="height:26px; padding:0 8px; font-size:11px;" onclick="ScreenAD07.copyMaskedJson('${selectedLog.id}')">
                    ${getIcon('copy', 12)} Copy Masked JSON
                  </button>
                </div>
                <div class="ad08-json-viewer">${formatPrettyJson(maskSensitivePayload(selectedLog.request_body))}</div>
              ` : `
                <div style="display:flex; align-items:center; gap:8px; padding:12px 14px; border-radius:8px; background:var(--ez-surface-container-low); border:1px solid var(--ez-outline-variant); color:var(--ez-text-secondary); font-size:12px;">
                  ${getIcon('lock', 14)}
                  <span>${lang === 'ja' ? '詳細なペイロード（request_body）の閲覧は System Admin 権限が必要です。' : isMm ? 'အသေးစိတ် Payload (request_body) ကြည့်ရှုရန် System Admin ခွင့်ပြုချက် လိုအပ်ပါသည်။' : 'Detailed request_body / error payload inspection is restricted to System Administrators.'}</span>
                </div>
              `}
            </div>

            <!-- Archive & Retention Policy Note (r262 AD-07: Private DigitalOcean Spaces Parquet 3-year) -->
            <div style="display:flex; align-items:flex-start; gap:8px; padding:10px 12px; border-radius:8px; background:var(--ez-surface-container-low); border:1px solid var(--ez-outline-variant); color:var(--ez-text-secondary); font-size:11.5px; line-height:1.5;">
              ${getIcon('database', 14)}
              <div>
                <strong style="color:var(--ez-text-primary);">${isMm ? 'မှတ်တမ်း သိမ်းဆည်းမှု မူဝါဒ' : 'Archive & Retention Policy'}:</strong>
                ${isMm
                  ? 'လတ်တလော ရက် ၉၀ အား ရှာဖွေနိုင်သော DB တွင် ထားရှိပြီး ထို့ထက်ကျော်လွန်သော မှတ်တမ်းများကို <strong>Private DigitalOcean Spaces (Parquet)</strong> တွင် <strong>၃ နှစ်</strong> သိမ်းဆည်းပါသည်။'
                  : 'Recent <strong>90 days</strong> remain searchable in PostgreSQL partitions. Older logs are archived to <strong>Private DigitalOcean Spaces (Parquet)</strong> for <strong>3-year retention</strong>.'}
              </div>
            </div>

          </div>

          <!-- Drawer Footer -->
          <div style="padding:16px 24px; border-top:1px solid rgba(199,197,208,0.7); display:flex; justify-content:flex-end; background:var(--ez-bg);">
            <button class="ad08-btn" onclick="ScreenAD07.openLogModal(null)">${isMm ? 'ပိတ်မည်' : lang === 'ja' ? '閉じる' : 'Close Inspector'}</button>
          </div>
        </div>
      </div>
    ` : '';

    // ── Export Confirmation Modal (Section ⑨ - Compact & Concise) ──
    const exportModalHtml = showExportConfirmModal ? `
      <div style="position:fixed; inset:0; z-index:9100; background:rgba(19,21,70,0.55); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:16px;" onclick="ScreenAD07.toggleExportConfirmModal(false)">
        <div style="background:var(--ez-surface); border-radius:12px; border:1px solid rgba(199,197,208,0.8); box-shadow:0 16px 40px rgba(19,21,70,0.2); width:100%; max-width:440px; padding:18px 20px;" onclick="event.stopPropagation()">
          
          <!-- Header -->
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:12px;">
            <div style="width:32px; height:32px; border-radius:8px; background:var(--ez-secondary-container); color:var(--ez-primary); display:flex; align-items:center; justify-content:center;">
              ${getIcon('download', 18)}
            </div>
            <div>
              <h3 style="margin:0; font-size:15px; font-weight:700;">${lang === 'ja' ? 'CSV出力' : isMm ? 'CSV ထုတ်ယူခြင်း' : 'Export CSV'}</h3>
            </div>
          </div>

          <!-- Scope Summary Badge -->
          <div style="margin-bottom:10px; padding:8px 11px; background:var(--ez-surface-container-low); border-radius:6px; font-size:12px; display:flex; flex-direction:column; gap:6px; color:var(--ez-text-secondary); width:100%; box-sizing:border-box;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-weight:700; color:var(--ez-text-primary); font-size:12.5px;">${filteredLogs.length} ${lang === 'ja' ? '件' : isMm ? 'ခု' : 'logs'}</span>
              <span style="opacity:0.4;">•</span>
              <span style="font-family:monospace; font-size:11.5px; color:var(--ez-text-primary);">${fromDate} ~ ${toDate}</span>
            </div>
            ${viewMode === 'shop' && shopIdSearch ? `
              <div style="display:flex; align-items:center; gap:6px; font-size:11px; flex-wrap:wrap;">
                <span style="color:var(--ez-text-muted);">${lang === 'ja' ? '起点 (店舗):' : isMm ? 'ဆိုင်:' : 'Origin (Shop):'}</span>
                <strong style="color:var(--ez-primary);">${getShopDetails(shopIdSearch) ? (isMm && getShopDetails(shopIdSearch).name_mm ? getShopDetails(shopIdSearch).name_mm : getShopDetails(shopIdSearch).name) : shopIdSearch}</strong>
                <span style="opacity:0.4;">•</span>
                <span>${lang === 'ja' ? 'タブ:' : 'Tab:'} ${activeQuickView}</span>
                ${shopStaffFilter !== 'ALL' ? `<span style="opacity:0.4;">•</span><span>${lang === 'ja' ? 'スタッフ:' : isMm ? 'ဝန်ထမ်း:' : 'Staff:'} ${shopStaffFilter}</span>` : ''}
              </div>
            ` : viewMode === 'user' && userIdSearch ? `
              <div style="display:flex; align-items:center; gap:6px; font-size:11px; flex-wrap:wrap;">
                <span style="color:var(--ez-text-muted);">${lang === 'ja' ? '起点 (ユーザー):' : isMm ? 'အသုံးပြုသူ:' : 'Origin (User):'}</span>
                <strong style="color:var(--ez-primary);">${userIdSearch}</strong>
                <span style="opacity:0.4;">•</span>
                <span>${lang === 'ja' ? 'タブ:' : 'Tab:'} ${activeQuickView}</span>
              </div>
            ` : ''}
          </div>

          <!-- Concise PDPA Warning Notice -->
          <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:6px; padding:7px 10px; font-size:11.5px; color:#92400e; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            ${getIcon('alertTriangle', 14)}
            <span>${lang === 'ja' ? 'この操作は監査ログに記録されます (PDPA)' : isMm ? 'ထုတ်ယူမှုအား audit log တွင် မှတ်တမ်းတင်ပါမည် (PDPA)' : 'Action is recorded in audit logs (PDPA).'}</span>
          </div>

          <!-- BD §3.34 ⑨: request_body inclusion restricted to system_admin role (CHK-SCR-AD07-AUTH-007) -->
          <div style="padding:10px 12px; background:var(--ez-surface-container-low); border:1px solid var(--ez-outline-variant); border-radius:8px;">
            <div style="display:flex; align-items:flex-start; gap:8px;">
              <input type="checkbox"
                     id="ad07-export-request-body-cb"
                     style="margin-top:2px; cursor:${currentAdminRole === 'system_admin' ? 'pointer' : 'not-allowed'};"
                     ${exportIncludeRequestBody && currentAdminRole === 'system_admin' ? 'checked' : ''}
                     ${currentAdminRole !== 'system_admin' ? 'disabled' : ''}
                     onchange="ScreenAD07.setExportIncludeRequestBody(this.checked)">
              <div style="flex:1;">
                <label for="ad07-export-request-body-cb" style="font-size:12px; font-weight:600; cursor:${currentAdminRole === 'system_admin' ? 'pointer' : 'not-allowed'}; color:var(--ez-text-primary); display:flex; align-items:center; gap:5px;">
                  <span>${lang === 'ja' ? 'JSONB payload を含める' : isMm ? 'JSONB Payload ထည့်သွင်းမည်' : 'Include JSONB Payload'}</span>
                </label>
                <div style="font-size:10.5px; color:var(--ez-text-secondary); margin-top:2px; display:flex; align-items:center; gap:4px;">
                  ${currentAdminRole === 'system_admin' ? 
                    `${getIcon('check', 12)} <span>${lang === 'ja' ? 'system_admin のみ許可 (規定: 除外)' : isMm ? 'system_admin သာ ခွင့်ပြုသည် (မူလ- မပါ)' : 'System Admin authorized (Default: excluded)'}</span>` : 
                    `${getIcon('lock', 12)} <span>${lang === 'ja' ? 'system_admin のみ (現在: Operator)' : isMm ? 'system_admin သာ (လက်ရှိ: Operator)' : 'System Admin only (Current: Operator)'}</span>`}
                </div>
              </div>
            </div>
          </div>

          <!-- Buttons -->
          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
            <button class="ad08-btn" style="height:32px; padding:0 12px; font-size:12px;" onclick="ScreenAD07.toggleExportConfirmModal(false)">${lang === 'ja' ? 'キャンセル' : isMm ? 'ပယ်ဖျက်' : 'Cancel'}</button>
            <button class="ad08-btn ad08-btn-lime" style="height:32px; padding:0 12px; font-size:12px;" onclick="ScreenAD07.executeAsyncCsvExport()">
              ${getIcon('download', 13)} <span>${lang === 'ja' ? 'CSV出力' : isMm ? 'CSV ထုတ်ယူမည်' : 'Export CSV'}</span>
            </button>
          </div>
        </div>
      </div>
    ` : '';

    const content = `
      ${buildScopedStyles()}
      <div class="ad08-container animate-fade-in">
        ${toolbarRow1Html}
        ${specialSearchPanelHtml}
        ${advancedFiltersCardHtml}
        ${toolbarRow2Html}
        ${suspiciousPanelHtml}
        ${tableHtml}
        ${logModalHtml}
        ${exportModalHtml}
      </div>
    `;

    if (typeof App !== 'undefined' && typeof App.renderAdminPage === 'function') {
      const pageTitle = (typeof I18n !== 'undefined' && typeof I18n.t === 'function')
        ? (I18n.t('sidebar_audit_log') || 'Audit Log')
        : 'Audit Log';
      App.renderAdminPage('admin', pageTitle, content);
    } else {
      app.innerHTML = content;
    }

    restoreActiveFocus();

    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }
  }

  // ── StateDock Simulator Presets ──
  const demoStates = {
    title: 'AD-07 Operation Audit Log View',
    currentState: () => {
      if (viewMode === 'shop') return 'shop_search_view';
      if (viewMode === 'user') return 'user_search_view';
      if (activeQuickView === 'auth') return 'suspicious_auth';
      if (excludedConditions.length > 0) return 'excluded_noise';
      return 'needs_review_7d';
    },
    presets: [
      {
        id: 'needs_review_7d',
        label: '[Baseline] Needs Review (Last 7 Days)',
        icon: 'alertCircle',
        helpMm: 'အခြေခံဒီဇိုင်း v2.7 အတိုင်း "要確認" နှင့် "直近7日" မူလအခြေအနေ',
        apply: () => {
          ScreenAD07.resetFilters();
        }
      },
      {
        id: 'suspicious_auth',
        label: '[Suspicious] Suspicious Access Detection (4 Alerts)',
        icon: 'alertTriangle',
        helpMm: 'သံသယဖြစ်ဖွယ် IP Failure Burst နှင့် Blocked IP များအား စစ်ဆေးခြင်း',
        apply: () => {
          ScreenAD07.resetFilters();
          ScreenAD07.setActiveQuickView('auth');
        }
      },
      {
        id: 'shop_search_view',
        label: '[Mode] Search by Shop (Last 30 Days)',
        icon: 'shop',
        helpMm: 'ဆိုင်အလိုက် ၃၀ ရက်စာ Audit Log သီးသန့် စစ်ထုတ်ခြင်း',
        apply: () => {
          ScreenAD07.resetFilters();
          ScreenAD07.setViewMode('shop');
          ScreenAD07.setShopIdSearch('r1');
        }
      },
      {
        id: 'user_search_view',
        label: '[Mode] Search by User (Last 90 Days)',
        icon: 'user',
        helpMm: 'အသုံးပြုသူအလိုက် ၉၀ ရက်စာ Audit Log သီးသန့် စစ်ထုတ်ခြင်း',
        apply: () => {
          ScreenAD07.resetFilters();
          ScreenAD07.setViewMode('user');
          ScreenAD07.setUserIdSearch('usr-3');
        }
      },
      {
        id: 'custom_date_range',
        label: '[Date] Custom Range Date Picker (期間を指定)',
        icon: 'calendar',
        helpMm: 'ရက်စွဲသတ်မှတ်ချက် (期間を指定) ဖွင့်လှစ်၍ From/To Capsule ပေါ်လာစေခြင်း',
        apply: () => {
          ScreenAD07.resetFilters();
          ScreenAD07.handleDatePresetChange('custom');
        }
      },
      {
        id: 'excluded_noise',
        label: '[Exclusion] Noise Filtering (Exclude create_reservation)',
        icon: 'filter',
        helpMm: 'ပုံမှန် Reservation Created မှတ်တမ်းများကို ဖယ်ထုတ်စစ်ဆေးခြင်း',
        apply: () => {
          ScreenAD07.resetFilters();
          ScreenAD07.addExcludedCondition('action', 'create_reservation', 'Reservation created');
        }
      },
      {
        id: 'zero_hit_guidance',
        label: '[0-Hit] Empty State Condition Relaxation Suggestions',
        icon: 'search',
        helpMm: '0-Hit ဖြစ်ပေါ်စေသည့် စစ်ထုတ်မှုဖြင့် Condition Relaxation Guidance အား စမ်းသပ်ခြင်း',
        apply: () => {
          ScreenAD07.resetFilters();
          ScreenAD07.handleSearch('nonexistent_audit_token_xyz999');
        }
      },
      {
        id: 'ip_blocked',
        label: '[Security] Simulate Unauthorized IP Access (403 Forbidden)',
        icon: 'shield',
        helpMm: 'ခွင့်ပြုချက်မရှိသော IP ဖြင့် ဝင်ရောက်ခြင်း (403 AUTH_IP_NOT_ALLOWED) အား စမ်းသပ်ခြင်း',
        apply: () => {
          ScreenAD07.setIpWhitelisted(false);
        }
      },
      {
        id: 'ip_allowed',
        label: '[Security] Recover Whitelisted Corporate IP (Authorized)',
        icon: 'shield',
        helpMm: 'ခွင့်ပြုထားသော IP သို့ ပြန်လည်ပြောင်းလဲ၍ ပုံမှန်မျက်နှာပြင်သို့ ပြန်ရောက်စေခြင်း',
        apply: () => {
          ScreenAD07.setIpWhitelisted(true);
        }
      },
      {
        id: 'role_sysadmin',
        label: '[Role] system_admin (Full CSV Payload Authorized)',
        icon: 'user',
        helpMm: 'system_admin အခွင့်အာဏာသို့ ပြောင်းပြီး request_body ပါဝင်သော CSV ထုတ်ယူခွင့် စမ်းသပ်ခြင်း',
        apply: () => {
          ScreenAD07.setAdminRole('system_admin');
        }
      },
      {
        id: 'role_operator',
        label: '[Role] operator (Standard Operations)',
        icon: 'user',
        helpMm: 'operator အဖြစ်သို့ ပြောင်းလဲခြင်း',
        apply: () => {
          ScreenAD07.setAdminRole('operator');
        }
      }
    ],
    renderDiagnostics: () => {
      const logs = MockData.auditLogs || [];
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-07 Operation Audit Log View</strong></div>
          <div>Total Indexed Logs: <strong>${logs.length}</strong></div>
          <div>Current Role: <strong>${currentAdminRole}</strong></div>
          <div>IP Whitelisted: <strong>${ipWhitelisted ? 'YES (Authorized)' : 'NO (403 Forbidden)'}</strong></div>
          <div>Active View Mode: <strong>${viewMode.toUpperCase()}</strong></div>
          <div>Active Quick View: <strong>${activeQuickView.toUpperCase()}</strong></div>
          <div>Period: <strong>${fromDate} ~ ${toDate} (${datePreset})</strong></div>
          <div>Active Excluded Filters: <strong>${excludedConditions.length}</strong></div>
          <div>Invariant: <strong>BD v2.7 §3.34 / Revision 244 Compliant (KPI Cards Abolished)</strong></div>
        </div>
      `;
    }
  };

  return {
    render,
    setViewMode: (mode) => {
      viewMode = mode;
      currentPage = 1;
      if (mode === 'shop') {
        datePreset = 'last_30_days';
        fromDate = '2026-06-21';
        toDate = '2026-07-21';
        activeQuickView = 'all';
      } else if (mode === 'user') {
        datePreset = 'last_90_days';
        fromDate = '2026-04-21';
        toDate = '2026-07-21';
        activeQuickView = 'all';
      }
      render();
    },
    setActiveQuickView: (qv) => {
      activeQuickView = qv;
      currentPage = 1;
      render();
    },
    toggleAdvancedFilters: () => {
      showAdvancedFilters = !showAdvancedFilters;
      render();
    },
    resetAdvancedFilters: () => {
      severityFilter = 'ALL';
      actorTypeFilter = 'ALL';
      actionFilter = 'ALL';
      targetTypeFilter = 'ALL';
      targetIdQuery = '';
      currentPage = 1;
      render();
    },
    setSeverityFilter: (sev) => {
      severityFilter = sev;
      currentPage = 1;
      render();
    },
    setActorTypeFilter: (at) => {
      actorTypeFilter = at;
      currentPage = 1;
      render();
    },
    setTargetTypeFilter: (tt) => {
      targetTypeFilter = tt;
      currentPage = 1;
      render();
    },
    setTargetIdQuery: (tq) => {
      targetIdQuery = tq;
      currentPage = 1;
      render();
    },
    navigateToShopLogs: (shopId) => {
      viewMode = 'shop';
      shopIdSearch = shopId;
      shopStaffFilter = 'ALL';
      datePreset = 'last_30_days';
      fromDate = '2026-06-21';
      toDate = '2026-07-21';
      activeQuickView = 'all';
      currentPage = 1;
      render();
    },
    navigateToUserLogs: (userId) => {
      viewMode = 'user';
      userSearchKeyType = 'user_id';
      userIdSearch = userId;
      userSearchInputQuery = userId;
      const uDetails = getUserDetails(userId);
      selectedUserCandidate = uDetails ? { type: 'member', ...uDetails } : { type: 'member', id: userId, name: userId };
      datePreset = 'last_90_days';
      fromDate = '2026-04-21';
      toDate = '2026-07-21';
      activeQuickView = 'all';
      currentPage = 1;
      syncUserIdToUrl(userId);
      if (piiDebounceTimer) clearTimeout(piiDebounceTimer);
      piiDebounceTimer = setTimeout(() => {
        auditPersonalInfoQuery(userIdSearch, 'user_search');
      }, 500);
      render();
    },
    setShopIdSearch: (v) => {
      shopIdSearch = v;
      shopSearchInputQuery = '';
      isShopAutocompleteOpen = false;
      shopStaffFilter = 'ALL';
      currentPage = 1;
      render();
    },
    handleShopSearchInput: (v) => {
      shopSearchInputQuery = v;
      isShopAutocompleteOpen = true;
      render();
    },
    openShopAutocomplete: () => {
      isShopAutocompleteOpen = true;
      render();
    },
    closeShopAutocomplete: () => {
      isShopAutocompleteOpen = false;
      render();
    },
    selectShop: (shopId) => {
      shopIdSearch = shopId;
      shopSearchInputQuery = '';
      isShopAutocompleteOpen = false;
      shopStaffFilter = 'ALL';
      currentPage = 1;
      render();
    },
    clearShopSelection: () => {
      shopIdSearch = '';
      shopSearchInputQuery = '';
      isShopAutocompleteOpen = false;
      shopStaffFilter = 'ALL';
      currentPage = 1;
      render();
    },
    resetShopScopes: () => {
      shopScopeShopOps = true;
      shopScopeContracts = true;
      shopScopeStaffLogins = true;
      currentPage = 1;
      render();
    },
    handleUserSearchInput: (v) => {
      userSearchInputQuery = v;
      userSearchFeedback = null;
    },
    submitUserSearch: () => {
      const q = userSearchInputQuery.trim();
      if (!q) {
        userSearchCandidates = { members: [], guestBookings: [] };
        isUserCandidateOpen = false;
        render();
        return;
      }
      const candidates = findUserOrGuestCandidates(userSearchKeyType, q);
      const totalCount = candidates.members.length + candidates.guestBookings.length;
      if (totalCount === 1) {
        if (candidates.members.length === 1) {
          ScreenAD07.selectUserCandidate('member', candidates.members[0].id);
        } else {
          ScreenAD07.selectUserCandidate('guest', candidates.guestBookings[0].id);
        }
      } else {
        userSearchCandidates = candidates;
        isUserCandidateOpen = true;
        if (userSearchKeyType === 'email' || userSearchKeyType === 'phone') {
          auditPersonalInfoQuery(q, 'user_search');
        }
        render();
      }
    },
    selectUserCandidate: (type, id) => {
      const candidates = findUserOrGuestCandidates(type === 'member' ? 'user_id' : 'reservation_no', id);
      const item = type === 'member' ? (candidates.members[0] || getUserDetails(id)) : candidates.guestBookings[0];
      selectedUserCandidate = { type, ...(item || { id, name: id }) };
      userIdSearch = id;
      userSearchInputQuery = (item && item.name) || id;
      isUserCandidateOpen = false;
      userSearchCandidates = { members: [], guestBookings: [] };
      currentPage = 1;
      syncUserIdToUrl(id);
      render();
    },
    clearUserSelection: () => {
      selectedUserCandidate = null;
      userIdSearch = '';
      userSearchInputQuery = '';
      isUserCandidateOpen = false;
      userSearchCandidates = { members: [], guestBookings: [] };
      currentPage = 1;
      syncUserIdToUrl(null);
      render();
    },
    closeUserCandidateDropdown: () => {
      isUserCandidateOpen = false;
      render();
    },
    selectGlobalUserCandidate: (type, id) => {
      viewMode = 'user';
      userSearchKeyType = type === 'member' ? 'user_id' : 'reservation_no';
      datePreset = 'last_90_days';
      fromDate = '2026-04-21';
      toDate = '2026-07-21';
      activeQuickView = 'all';
      isGlobalSearchCandidateOpen = false;
      searchQuery = '';
      ScreenAD07.selectUserCandidate(type, id);
    },
    closeGlobalCandidateDropdown: () => {
      isGlobalSearchCandidateOpen = false;
      render();
    },
    setUserIdSearch: (v) => {
      userIdSearch = v;
      userSearchInputQuery = v;
      currentPage = 1;
      if (piiDebounceTimer) clearTimeout(piiDebounceTimer);
      piiDebounceTimer = setTimeout(() => {
        auditPersonalInfoQuery(userIdSearch, 'user_search');
      }, 500);
      render();
    },
    handleSearch: (v) => {
      searchQuery = v;
      currentPage = 1;
      if (viewMode === 'all' && v && v.trim()) {
        const trimmed = v.trim();
        const isEmail = trimmed.includes('@');
        const digits = (trimmed.match(/\d/g) || []).length;
        const isPhone = digits >= 7;
        if (isEmail || isPhone) {
          const keyType = isEmail ? 'email' : 'phone';
          const candidates = findUserOrGuestCandidates(keyType, trimmed);
          if (candidates.members.length > 0 || candidates.guestBookings.length > 0) {
            globalSearchCandidates = candidates;
            isGlobalSearchCandidateOpen = true;
          } else {
            isGlobalSearchCandidateOpen = false;
          }
        } else {
          isGlobalSearchCandidateOpen = false;
        }
      } else {
        isGlobalSearchCandidateOpen = false;
      }
      if (piiDebounceTimer) clearTimeout(piiDebounceTimer);
      piiDebounceTimer = setTimeout(() => {
        auditPersonalInfoQuery(searchQuery, 'global_search');
      }, 500);
      render();
    },
    setFromDate: (v) => {
      datePreset = 'custom';
      fromDate = v;
      validateDateRange(fromDate, toDate, true);
      currentPage = 1;
      render();
    },
    setToDate: (v) => {
      datePreset = 'custom';
      toDate = v;
      validateDateRange(fromDate, toDate, true);
      currentPage = 1;
      render();
    },
    handleDatePresetChange,
    setPage: (p) => {
      const filtered = getFilteredLogs();
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (p < 1 || p > totalPages) return;
      currentPage = p;
      activeCellPopover = null;
      render();
    },
    addExcludedCondition: (type, value, label) => {
      if (!excludedConditions.some(ex => ex.type === type && ex.value === value)) {
        excludedConditions.push({ type, value, label: label || value });
        currentPage = 1;
        render();
      }
    },
    removeExcludedCondition: (idx) => {
      excludedConditions.splice(idx, 1);
      currentPage = 1;
      render();
    },
    handleSuspiciousIndicatorClick: (key, val) => {
      if (key === 'ip') {
        searchQuery = val;
      } else if (key === 'target_id') {
        targetIdQuery = val;
        showAdvancedFilters = true;
      } else if (key === 'action') {
        actionFilter = val;
        showAdvancedFilters = true;
      } else if (key === 'actor_name') {
        searchQuery = val;
      }
      currentPage = 1;
      render();
    },
    followSameRequestId: (reqId) => {
      searchQuery = reqId;
      activeQuickView = 'all';
      datePreset = 'all_partition';
      fromDate = '2026-01-01';
      toDate = '2026-12-31';
      openLogModal(null);
      render();
    },
    followActorWindow: (actorKey) => {
      searchQuery = actorKey;
      activeQuickView = 'all';
      datePreset = 'last_7_days';
      openLogModal(null);
      render();
    },
    followTargetHistory: (targetId) => {
      targetIdQuery = targetId;
      showAdvancedFilters = true;
      activeQuickView = 'all';
      datePreset = 'all_partition';
      fromDate = '2026-01-01';
      toDate = '2026-12-31';
      openLogModal(null);
      render();
    },
    setIpWhitelisted: (wl) => {
      ipWhitelisted = wl;
      render();
    },
    resetFilters: () => {
      viewMode = 'all';
      activeQuickView = 'needs_review';
      datePreset = 'last_7_days';
      fromDate = '2026-07-14';
      toDate = '2026-07-21';
      dateRangeError = null;
      showAdvancedFilters = false;
      severityFilter = 'ALL';
      actorTypeFilter = 'ALL';
      actionFilter = 'ALL';
      targetTypeFilter = 'ALL';
      targetIdQuery = '';
      shopIdSearch = '';
      userIdSearch = '';
      userSearchInputQuery = '';
      selectedUserCandidate = null;
      isUserCandidateOpen = false;
      userSearchCandidates = { members: [], guestBookings: [] };
      isGlobalSearchCandidateOpen = false;
      globalSearchCandidates = { members: [], guestBookings: [] };
      searchQuery = '';
      shopScopeShopOps = true;
      shopScopeContracts = true;
      shopScopeStaffLogins = true;
      shopStaffFilter = 'ALL';
      userSearchKeyType = 'email';
      excludedConditions = [];
      currentPage = 1;
      selectedLogId = null;
      syncLogIdToUrl(null);
      syncUserIdToUrl(null);
      render();
    },
    toggleShopScopeContracts: (val) => {
      shopScopeContracts = val !== undefined ? !!val : !shopScopeContracts;
      currentPage = 1;
      render();
    },
    toggleShopScopeStaffLogins: (val) => {
      shopScopeStaffLogins = val !== undefined ? !!val : !shopScopeStaffLogins;
      currentPage = 1;
      render();
    },
    setShopStaffFilter: (val) => {
      shopStaffFilter = val || 'ALL';
      currentPage = 1;
      render();
    },
    setUserSearchKeyType: (val) => {
      userSearchKeyType = val || 'email';
      userSearchInputQuery = '';
      selectedUserCandidate = null;
      userIdSearch = '';
      isUserCandidateOpen = false;
      userSearchCandidates = { members: [], guestBookings: [] };
      currentPage = 1;
      render();
    },
    openLogModal,
    toggleExportConfirmModal: (show) => {
      if (show && !validateDateRange(fromDate, toDate, true)) {
        return;
      }
      showExportConfirmModal = show;
      render();
    },
    setExportIncludeRequestBody: (val) => {
      exportIncludeRequestBody = !!val;
      render();
    },
    toggleAdminRoleSim: () => {
      currentAdminRole = currentAdminRole === 'system_admin' ? 'operator' : 'system_admin';
      if (currentAdminRole !== 'system_admin') {
        exportIncludeRequestBody = false;
      }
      render();
    },
    setAdminRole: (role) => {
      currentAdminRole = role;
      if (currentAdminRole !== 'system_admin') {
        exportIncludeRequestBody = false;
      }
      render();
    },
    clearAllExclusions: () => {
      excludedConditions = [];
      currentPage = 1;
      render();
    },
    getAdminRole: () => currentAdminRole,
    executeAsyncCsvExport,
    copyMaskedJson,
    demoStates
  };
})();

// Global ESC key dismiss listener for drawer / modals
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (window.ScreenAD07 && typeof window.ScreenAD07.openLogModal === 'function') {
        window.ScreenAD07.openLogModal(null);
      }
      if (window.ScreenAD07 && typeof window.ScreenAD07.closeShopAutocomplete === 'function') {
        window.ScreenAD07.closeShopAutocomplete();
      }
      if (window.ScreenAD07 && typeof window.ScreenAD07.closeUserCandidateDropdown === 'function') {
        window.ScreenAD07.closeUserCandidateDropdown();
      }
      if (window.ScreenAD07 && typeof window.ScreenAD07.closeGlobalCandidateDropdown === 'function') {
        window.ScreenAD07.closeGlobalCandidateDropdown();
      }
    }
  });
  window.addEventListener('click', (e) => {
    const shopInput = document.getElementById('ad07-shop-search-input');
    const shopDropdown = document.getElementById('ad07-shop-autocomplete-dropdown');
    if (shopDropdown && shopInput && !shopInput.contains(e.target) && !shopDropdown.contains(e.target)) {
      if (window.ScreenAD07 && typeof window.ScreenAD07.closeShopAutocomplete === 'function') {
        window.ScreenAD07.closeShopAutocomplete();
      }
    }
    const userInput = document.getElementById('ad07-user-search-input');
    const userDropdown = document.getElementById('ad07-user-candidate-dropdown');
    if (userDropdown && userInput && !userInput.contains(e.target) && !userDropdown.contains(e.target)) {
      if (window.ScreenAD07 && typeof window.ScreenAD07.closeUserCandidateDropdown === 'function') {
        window.ScreenAD07.closeUserCandidateDropdown();
      }
    }
    const globalInput = document.getElementById('ad07-search-input');
    const globalDropdown = document.getElementById('ad07-global-candidate-dropdown');
    if (globalDropdown && globalInput && !globalInput.contains(e.target) && !globalDropdown.contains(e.target)) {
      if (window.ScreenAD07 && typeof window.ScreenAD07.closeGlobalCandidateDropdown === 'function') {
        window.ScreenAD07.closeGlobalCandidateDropdown();
      }
    }
  });
}

window.ScreenAD07 = ScreenAD07;
window.ScreenAD08 = ScreenAD07;
window.ScreenAD07DemoStates = ScreenAD07.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-07', ScreenAD07.demoStates);
  StateDock.register('/admin/audit-log', ScreenAD07.demoStates);
}
