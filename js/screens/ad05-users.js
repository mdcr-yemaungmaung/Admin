/* ============================================================
   EzBookNow Screen AD-05 — User Management (renumbered from AD-03)
   Function B-04 · FL-04 Operator Moderation & PDPA Section 24 Compliance
   Primary SSOT: docs/01_bd/EzBookNow_画面設計書.md §3.32 (L1613-L1688)
   Strict Kinetic Glass Design System & Components.icon Alignment
   - Palette Tokens: var(--color-primary), var(--color-secondary), var(--color-surface), etc.
   - Glassmorphism: Backdrop blur (16px), 1px solid white 10% opacity border
   - Vector SVGs: Components.icon() / Lucide vector SVGs only (zero raw emojis)
   - Typography: Outfit (Headlines & Display Numbers), Inter (Body, Labels & Controls)
   ============================================================ */

const ScreenAD05 = (() => {
  // --- Core State ---
  let userList = (typeof MockData !== 'undefined' && MockData.adminUsers)
    ? MockData.adminUsers.map(u => {
        let name_en = u.name;
        let name_mm = u.name;
        if (u.id === 'usr-1' || u.name === 'Alex' || u.name === 'ဦးကျော်ဇေယျ') {
          name_en = 'Kyaw Zeya';
          name_mm = 'ဦးကျော်ဇေယျ';
        } else if (u.name === 'May Thet Hnin') {
          name_en = 'May Thet Hnin';
          name_mm = 'ဒေါ်မေသက်နှင်း';
        } else if (u.name === 'Ko Zaw') {
          name_en = 'Ko Zaw';
          name_mm = 'ကိုဇော်';
        } else if (u.name === 'Su Su Lwin') {
          name_en = 'Su Su Lwin';
          name_mm = 'ဒေါ်စုစုလွင်';
        } else if (u.name === 'Thiha Aung') {
          name_en = 'Thiha Aung';
          name_mm = 'ကိုသီဟအောင်';
        } else if (u.name === 'Nandar Htay') {
          name_en = 'Nandar Htay';
          name_mm = 'ဒေါ်နန္ဒာဌေး';
        } else if (u.name === 'Kyaw Swar') {
          name_en = 'Kyaw Swar';
          name_mm = 'ကိုကျော်စွာ';
        } else if (u.name === 'Htet Myat') {
          name_en = 'Htet Myat';
          name_mm = 'ကိုထက်မြတ်';
        }
        return {
          ...u,
          name: name_en,
          name_en: name_en,
          name_mm: name_mm,
          preferred_lang: 'my'
        };
      })
    : [
        { id: 'usr-1', name: 'Kyaw Zeya', name_en: 'Kyaw Zeya', name_mm: 'ဦးကျော်ဇေယျ', email: 'alex@example.com', phone: '+95 9 123 456 789', status: 'active', registeredAt: '2026-01-15', lastLogin: '2026-07-15T08:30:00', auth_provider: 'email', preferred_lang: 'my', no_show_count: 0, active_bookings: 2 },
        { id: 'usr-2', name: 'May Thet Hnin', name_en: 'May Thet Hnin', name_mm: 'ဒေါ်မေသက်နှင်း', email: 'maythet@gmail.com', phone: '+95 9 234 567 890', status: 'active', registeredAt: '2026-02-20', lastLogin: '2026-07-14T19:00:00', auth_provider: 'google', preferred_lang: 'en', no_show_count: 1, active_bookings: 1 },
        { id: 'usr-3', name: 'Ko Zaw', name_en: 'Ko Zaw', name_mm: 'ကိုဇော်', email: 'kozaw@outlook.com', phone: '+95 9 345 678 901', status: 'suspended', registeredAt: '2026-03-10', lastLogin: '2026-06-01T12:00:00', auth_provider: 'email', preferred_lang: 'my', no_show_count: 5, active_bookings: 0, suspend_reason: 'Frequent no-shows (5 times without prior notice)' },
        { id: 'usr-4', name: 'Su Su Lwin', name_en: 'Su Su Lwin', name_mm: 'ဒေါ်စုစုလွင်', email: 'susu@yahoo.com', phone: '+95 9 456 789 012', status: 'active', registeredAt: '2026-04-05', lastLogin: '2026-07-15T07:45:00', auth_provider: 'facebook', preferred_lang: 'en', no_show_count: 0, active_bookings: 3 },
        { id: 'usr-5', name: 'Thiha Aung', name_en: 'Thiha Aung', name_mm: 'ကိုသီဟအောင်', email: 'thiha@gmail.com', phone: '+95 9 567 890 123', status: 'active', registeredAt: '2026-05-12', lastLogin: '2026-07-13T22:15:00', auth_provider: 'email', preferred_lang: 'my', no_show_count: 2, active_bookings: 1 },
        { id: 'usr-6', name: 'Nandar Htay', name_en: 'Nandar Htay', name_mm: 'ဒေါ်နန္ဒာဌေး', email: 'nandar@outlook.com', phone: '+95 9 678 901 234', status: 'active', registeredAt: '2026-06-01', lastLogin: '2026-07-15T10:00:00', auth_provider: 'google', preferred_lang: 'en', no_show_count: 0, active_bookings: 0 },
        { id: 'usr-7', name: 'Kyaw Swar', name_en: 'Kyaw Swar', name_mm: 'ကိုကျော်စွာ', email: 'kyawswar@gmail.com', phone: '+95 9 789 012 345', status: 'deleted', registeredAt: '2026-01-20', lastLogin: '2026-05-10T14:00:00', auth_provider: 'email', preferred_lang: 'my', no_show_count: 3, active_bookings: 0, deleted_at: '2026-06-15T09:00:00' },
        { id: 'usr-8', name: 'Htet Myat', name_en: 'Htet Myat', name_mm: 'ကိုထက်မြတ်', email: 'htetmyat@yahoo.com', phone: '+95 9 890 123 456', status: 'active', registeredAt: '2026-03-25', lastLogin: '2026-07-12T18:30:00', auth_provider: 'facebook', preferred_lang: 'en', no_show_count: 1, active_bookings: 1 }
      ];

  // Filters
  let searchQuery = '';
  let statusFilter = 'ALL';       // ALL, active, suspended, deleted
  let providerFilter = 'ALL';     // ALL, email, google, facebook
  let dateFrom = '';              // YYYY-MM-DD
  let dateTo = '';                // YYYY-MM-DD

  // Cursor Pagination simulation
  let currentPage = 1;
  const PAGE_SIZE = 20;
  let currentCursor = 'cur_usr_001';

  // PDPA Email Unmasking state (Set of user IDs whose email is currently unmasked)
  const unmaskedUserIds = new Set();

  // Active User Drawer & Reservation Modal state
  let selectedDrawerUserId = null;
  let selectedReservationId = null;
  let resvModalTab = 'details'; // 'details' | 'history'
  let drawerActiveTab = 'reservations'; // 'reservations' | 'operation_logs' (BD §3.32 L1644)
  let drawerHistoryFilters = {
    status: 'ALL',
    shop: 'ALL',
    from: '',
    to: ''
  };
  let drawerHistoryPage = 1;
  const DRAWER_HISTORY_PAGE_SIZE = 5;

  // Persistent Alert Banner with Auto-Dismiss for Deletion per Message Design msg.success.account_deleted
  let deletedAccountNotice = null;
  let deletedNoticeTimer = null;

  // Action Modals State
  let actionTargetUserId = null;
  let suspendReasonInput = '';
  let reactivateReasonInput = '';
  let deleteReasonInput = '';
  let forceLogoutReasonInput = '';

  // Top-level AD-05 View Mode: Members | Guest Inquiries (r262)
  let activeTopTab = 'members'; // 'members' | 'guest_inquiries'
  let guestSearchBookingNo = '';
  let guestChannelFilter = 'ALL'; // ALL | online | phone | walk_in
  let selectedGuestCaseId = 'gq-001';
  let currentOperatorId = 'adm-001'; // Demo switcher: adm-001 vs adm-002 (2-person approval)
  const revealedGuestFields = new Set(); // keys: `${caseId}:${field}`

  const demoOperators = [
    { id: 'adm-001', name: 'Aung Kyaw (Admin)', role: 'operator' },
    { id: 'adm-002', name: 'Su Myat (2nd Approver)', role: 'system_admin' }
  ];

  function getOperatorName(opId) {
    const op = demoOperators.find(o => o.id === opId);
    return op ? op.name : (opId || '—');
  }

  function addDaysIso(dateStr, days) {
    const d = dateStr ? new Date(dateStr) : new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function maskPhone(p) {
    const s = String(p || '');
    if (s.length < 6) return '***';
    return s.slice(0, 6) + ' *** ' + s.slice(-3);
  }

  function maskEmail(e) {
    const s = String(e || '');
    const parts = s.split('@');
    if (parts.length !== 2) return '***';
    const local = parts[0];
    return local.slice(0, 2) + '***@' + parts[1];
  }

  function maskName(n) {
    const s = String(n || '').trim();
    if (!s) return '***';
    return s.split(/\s+/).map(w => w.length <= 1 ? w : w[0] + '***').join(' ');
  }

  // Mock Guest Inquiry Cases (Online Guest, Phone Booking, Walk-in)
  let guestInquiries = [
    {
      id: 'gq-001',
      bookingNo: 'BKG-2026-8812',
      channel: 'online',
      shopName: 'Golden Duck Restaurant',
      shopName_mm: 'ရွှေဘဲ စားသောက်ဆိုင်',
      visitDate: '2026-12-20 19:00',
      guests: 4,
      customerName: 'Hlaing Myo',
      phone: '+95 9 441 228 910',
      email: 'hlaing.myo@gmail.com',
      verification_status: 'verified',
      createdAt: '2026-12-26 11:10',
      notes: 'Online guest asked to remove contact info after dining.',
      reveal_log: [
        { field: 'phone', by: 'adm-001', reason: 'Verified caller matches booking SMS reference', at: '2026-12-26 11:15' }
      ],
      deletion_request: {
        status: 'pending_approval',
        requested_by: 'adm-001',
        requested_at: '2026-12-26 11:20',
        request_reason: 'Guest requested PDPA personal data erasure via support ticket #4412.',
        approved_by: null,
        approved_at: null,
        returned_by: null,
        return_reason: '',
        deadline: '2027-01-25',
        completed_at: null,
        storage_tasks: [
          { target: 'Primary DB', status: 'pending', updated_at: '—' },
          { target: 'Analytics & Logs', status: 'pending', updated_at: '—' },
          { target: 'Spaces Parquet Backup', status: 'pending', updated_at: '—' },
          { target: 'Email Provider', status: 'pending', updated_at: '—' }
        ]
      }
    },
    {
      id: 'gq-002',
      bookingNo: 'BKG-2026-8845',
      channel: 'phone',
      shopName: 'Shan Yoe Yar',
      shopName_mm: 'ရှမ်းရိုးရာ',
      visitDate: '2026-12-28 12:30',
      guests: 2,
      customerName: 'Thuzar Win',
      phone: '+95 9 778 901 342',
      email: 'thuzar.w@outlook.com',
      verification_status: 'verifying',
      createdAt: '2026-12-27 09:42',
      notes: 'Phone booking inquiry — waiting for SMS OTP / callback verification.',
      reveal_log: [],
      deletion_request: {
        status: 'none',
        requested_by: null,
        requested_at: null,
        request_reason: '',
        approved_by: null,
        approved_at: null,
        returned_by: null,
        return_reason: '',
        deadline: null,
        completed_at: null,
        storage_tasks: []
      }
    },
    {
      id: 'gq-003',
      bookingNo: 'BKG-2026-8890',
      channel: 'walk_in',
      shopName: 'Mandalay Kitchen',
      shopName_mm: 'မန္တလေး မီးဖိုချောင်',
      visitDate: '2026-12-18 18:15',
      guests: 6,
      customerName: 'Min Khant',
      phone: '+95 9 250 614 887',
      email: 'minkhant@yahoo.com',
      verification_status: 'verified',
      createdAt: '2026-12-24 14:05',
      notes: 'Walk-in guest phone log erasure approved by 2nd operator.',
      reveal_log: [
        { field: 'email', by: 'adm-002', reason: '2nd-approver identity confirmation before erasure', at: '2026-12-24 15:10' }
      ],
      deletion_request: {
        status: 'approved',
        requested_by: 'adm-001',
        requested_at: '2026-12-24 14:20',
        request_reason: 'Walk-in customer requested deletion of stored phone/email.',
        approved_by: 'adm-002',
        approved_at: '2026-12-24 15:12',
        returned_by: null,
        return_reason: '',
        deadline: '2027-01-23',
        completed_at: null,
        storage_tasks: [
          { target: 'Primary DB', status: 'completed', updated_at: '2026-12-24 15:15' },
          { target: 'Analytics & Logs', status: 'in_progress', updated_at: '2026-12-24 15:22' },
          { target: 'Spaces Parquet Backup', status: 'failed', updated_at: '2026-12-24 15:24' },
          { target: 'Email Provider', status: 'pending', updated_at: '—' }
        ]
      }
    },
    {
      id: 'gq-004',
      bookingNo: 'BKG-2026-8701',
      channel: 'online',
      shopName: 'Rangoon Tea House',
      shopName_mm: 'ရန်ကုန် လက်ဖက်ရည်ဆိုင်',
      visitDate: '2026-11-30 10:00',
      guests: 3,
      customerName: 'Ei Ei Phyo',
      phone: '+95 9 965 332 118',
      email: 'eieiphyo@gmail.com',
      verification_status: 'verified',
      createdAt: '2026-12-01 08:30',
      notes: 'All storage erasure tasks completed ahead of 30-day deadline.',
      reveal_log: [],
      deletion_request: {
        status: 'approved',
        requested_by: 'adm-001',
        requested_at: '2026-12-01 09:00',
        request_reason: 'Guest PDPA erasure request via email.',
        approved_by: 'adm-002',
        approved_at: '2026-12-01 10:05',
        returned_by: null,
        return_reason: '',
        deadline: '2026-12-31',
        completed_at: '2026-12-18 14:40',
        storage_tasks: [
          { target: 'Primary DB', status: 'completed', updated_at: '2026-12-01 10:12' },
          { target: 'Analytics & Logs', status: 'completed', updated_at: '2026-12-02 02:00' },
          { target: 'Spaces Parquet Backup', status: 'completed', updated_at: '2026-12-18 14:35' },
          { target: 'Email Provider', status: 'completed', updated_at: '2026-12-18 14:40' }
        ]
      }
    }
  ];

  // ── Icon Helper (Lucide Vector SVGs via Components.icon) ──────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && typeof Components.icon === 'function') {
      return Components.icon(name, size);
    }
    return '';
  }

  function renderBadge(variant, iconName, label, extraClass = '') {
    const cls = extraClass ? `badge badge--${variant} ${extraClass}` : `badge badge--${variant}`;
    return `<span class="${cls}">${getIcon(iconName, 12)} ${label}</span>`;
  }

  function renderUserStatusBadge(status, lang, extraClass = '') {
    if (status === 'active') {
      return renderBadge('success', 'check', lang === 'mm' ? 'ဖွင့်ထားသည်' : 'Active', extraClass);
    }
    if (status === 'suspended') {
      return renderBadge('warning', 'alertCircle', lang === 'mm' ? 'ရပ်ဆိုင်းထားသည်' : 'Suspended', extraClass);
    }
    return renderBadge('error', 'x', lang === 'mm' ? 'ဖျက်ပြီး' : 'Deleted', extraClass);
  }

  function renderResvStatusBadge(status, lang) {
    const key = String(status || '').toLowerCase();
    const map = {
      confirmed: ['success', 'check', lang === 'mm' ? 'အတည်ပြုပြီး' : 'Confirmed'],
      pending:   ['warning', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending'],
      waiting:   ['warning', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Waiting'],
      no_show:   ['error', 'x', lang === 'mm' ? 'မလာရောက်ပါ' : 'No Show'],
      completed: ['neutral', 'check', lang === 'mm' ? 'ပြီးစီးပြီး' : 'Completed'],
      cancelled: ['neutral', 'x', lang === 'mm' ? 'ပယ်ဖျက်ပြီး' : 'Cancelled']
    };
    const cfg = map[key] || ['neutral', 'info', status];
    return renderBadge(cfg[0], cfg[1], cfg[2]);
  }

  function renderSeverityBadge(severity, lang) {
    const sev = String(severity || 'info').toLowerCase();
    if (sev === 'critical') {
      return renderBadge('error', 'alertTriangle', lang === 'mm' ? 'အရေးကြီး' : 'Critical');
    }
    if (sev === 'warning') {
      return renderBadge('warning', 'alertCircle', lang === 'mm' ? 'သတိပေးချက်' : 'Warning');
    }
    return renderBadge('neutral', 'info', lang === 'mm' ? 'အချက်အလက်' : 'Info');
  }

  // ── Toast Notification Helper ─────────────────────────────────
  function showToast(type, title, message) {
    if (typeof window.showToast === 'function') {
      window.showToast(type, title, message);
      return;
    }
    const container = document.getElementById('ad05-toast-container') || createToastContainer();
    const toast = document.createElement('div');
    const bg = type === 'error' ? 'var(--color-error)' : type === 'warning' ? 'var(--color-warning)' : 'var(--color-secondary)';
    toast.style.cssText = `background:${bg}; color:var(--color-surface); padding:12px 18px; border-radius:8px; box-shadow:0 8px 24px rgba(15,17,66,0.18); font-family:'Inter',sans-serif; font-size:13px; display:flex; align-items:center; gap:10px; margin-top:8px; animation:slideIn 0.2s ease-out;`;
    toast.innerHTML = `<span style="display:flex;">${getIcon(type === 'error' ? 'alertCircle' : 'check', 16)}</span> <div><strong>${title}</strong><div style="font-size:12px; opacity:0.9;">${message}</div></div>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  function createToastContainer() {
    const el = document.createElement('div');
    el.id = 'ad05-toast-container';
    el.style.cssText = 'position:fixed; top:20px; right:20px; z-index:10000; display:flex; flex-direction:column; max-width:380px;';
    document.body.appendChild(el);
    return el;
  }

  // ── Synchronous Audit Log Dispatcher (operation_logs BD §3.34 & Code Design §1.3) ──
  function logAudit(action, category, target, details, subjectUserId, severity) {
    const isCritical = action === 'suspend_user' || action === 'withdraw_user_by_admin';
    const isWarning = action === 'unsuspend_user' || action === 'send_password_reset_link' || action === 'force_logout_user' || action === 'reveal_user_email';
    const finalSeverity = severity || (isCritical ? 'critical' : isWarning ? 'warning' : 'info');
    const entry = {
      id: `OPLOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
      partition_name: `operation_logs_y${new Date().getFullYear()}m${String(new Date().getMonth() + 1).padStart(2, '0')}`,
      actor_type: (typeof Router !== 'undefined' && Router.authState?.admin?.role === 'system_admin') ? 'system_admin' : 'operator',
      actor_id: (typeof Router !== 'undefined' && Router.authState?.admin?.role === 'system_admin') ? 'adm-001' : 'adm-002',
      actor_name: (typeof Router !== 'undefined' && Router.authState?.admin?.role === 'system_admin') ? 'Ko Aung (System Admin)' : 'Kyaw Kyaw (Operator)',
      operator: (typeof Router !== 'undefined' && Router.authState?.admin?.role === 'system_admin') ? 'Ko Aung (You)' : 'Kyaw Kyaw (You)',
      action: action,
      category: category || 'moderation',
      severity: finalSeverity,
      subject_user_id: subjectUserId || (selectedDrawerUserId || null),
      target_id: subjectUserId || (selectedDrawerUserId || null),
      type: action,
      target: target,
      target_type: 'users',
      timestamp: new Date().toISOString(),
      details: details
    };
    if (typeof MockData !== 'undefined') {
      if (!MockData.auditLogs) MockData.auditLogs = [];
      MockData.auditLogs.unshift(entry);
    }
    return entry;
  }

  // ── PDPA Email Masking Logic ──────────────────────────────────
  function getMaskedEmailString(email) {
    if (!email || !email.includes('@')) return email || '';
    return email.replace(/^([^@])([^@]*)@(.+)$/, (_, first, _rest, domain) => `${first}***@${domain}`);
  }

  function toggleEmailUnmask(userId, event) {
    if (event) event.stopPropagation();
    const user = userList.find(u => u.id === userId);
    if (!user) return;

    const lang = I18n.getLang();
    if (unmaskedUserIds.has(userId)) {
      unmaskedUserIds.delete(userId);
      showToast('info', lang === 'mm' ? 'အီးမေးလ် ပြန်ဖုံးထားပါသည်' : 'Email Masked', lang === 'mm' ? 'PDPA ကာကွယ်မှုဖြင့် အီးမေးလ်ကို ပြန်လည်ဖုံးအုပ်လိုက်ပါသည်' : 'Email masked per PDPA policy');
    } else {
      unmaskedUserIds.add(userId);
      logAudit('reveal_user_email', 'pdpa', user.email, `Operator unmasked clear-text email for ${user.name} (${user.id}) under PDPA section 24`, user.id, 'warning');
      showToast('info', lang === 'mm' ? 'အီးမေးလ် ဖော်ပြလိုက်ပါသည်' : 'Email Unmasked', lang === 'mm' ? 'အီးမေးလ်အား စစ်ဆေးရန် ဖွင့်လှစ်ပြသထားပါသည်' : 'Email address unmasked for administrative verification');
    }
    updateDrawerBody();
  }

  // ── Mock Legal Consents (user_consents) Lookup ────────────────
  function getUserConsents(user) {
    const regDate = user.registeredAt || '2026-01-15';
    return {
      terms_version: 'v1.2',
      terms_agreed_at: `${regDate}T08:30:00+06:30`
    };
  }

  // ── Mock Reservation Subsystem (Single Source of Truth) ───────
  function getUserReservations(userId) {
    const user = userList.find(u => u.id === userId);
    if (!user) return [];

    // Detailed seed reservations per user
    const baseList = [
      {
        id: 'RES-2026-001',
        userId: 'usr-1',
        shopId: 'r1',
        shopName: 'The Glass Pavilion',
        shopName_mm: 'မှန်ခန်းမ စားသောက်ဆိုင်',
        shopPhone: '+95 1 234 5678',
        shopAddress: 'No. 42 Inya Road, Bahan Township, Yangon',
        userName: 'ဦးကျော်ဇေယျ',
        userPhone: '+95 9 123 456 789',
        userEmail: 'alex@example.com',
        date: '2026-07-20',
        time: '19:00',
        durationMinutes: 120,
        guests: 4,
        seatTag: 'Window View / Lakefront',
        table: 'T-01 (Table 1 - Window)',
        course: 'Premium Wagyu Dinner Course × 4 (Chef Special)',
        amountMMK: 180000,
        paymentStatus: 'at_store',
        notes: 'Birthday celebration — window view requested with birthday dessert plate.',
        status: 'confirmed',
        source: 'online',
        timeline: [
          { status: 'pending', time: '2026-07-15 08:30:00', actor: 'Customer (Online)' },
          { status: 'confirmed', time: '2026-07-15 08:32:00', actor: 'System (Auto-Confirm)' }
        ],
        notifications: [
          { channel: 'email', template: 'Booking Received', sentAt: '2026-07-15 08:30:05', status: 'delivered' },
          { channel: 'email', template: 'Booking Confirmed', sentAt: '2026-07-15 08:32:01', status: 'delivered' },
          { channel: 'in_app', template: '24h Reminder', sentAt: '2026-07-19 12:00:00', status: 'read' }
        ]
      },
      {
        id: 'RES-2026-002',
        userId: 'usr-1',
        shopId: 'r2',
        shopName: 'Golden Mandalay',
        shopName_mm: 'ရွှေမန္တလေး စားသောက်ဆိုင်',
        shopPhone: '+95 2 345 6789',
        shopAddress: 'No. 18 78th Street, Chanayethazan, Mandalay',
        userName: 'ဦးကျော်ဇေယျ',
        userPhone: '+95 9 123 456 789',
        userEmail: 'alex@example.com',
        date: '2026-07-18',
        time: '12:00',
        durationMinutes: 90,
        guests: 2,
        seatTag: 'Main Dining Hall',
        table: 'T-04',
        course: 'Traditional Royal Mandalay Feast × 2',
        amountMMK: 40000,
        paymentStatus: 'at_store',
        notes: 'Vegetarian options preferred for 1 guest.',
        status: 'pending',
        source: 'online',
        timeline: [
          { status: 'pending', time: '2026-07-14 10:15:00', actor: 'Customer (Online)' }
        ],
        notifications: [
          { channel: 'email', template: 'Booking Received', sentAt: '2026-07-14 10:15:04', status: 'delivered' }
        ]
      },
      {
        id: 'RES-2026-003',
        userId: 'usr-1',
        shopId: 'r3',
        shopName: 'Sakura Garden',
        shopName_mm: 'ဆာကူရာဥယျာဉ် ဂျပန်စားသောက်ဆိုင်',
        shopPhone: '+95 1 555 7788',
        shopAddress: 'No. 88 University Avenue, Bahan, Yangon',
        userName: 'ဦးကျော်ဇေယျ',
        userPhone: '+95 9 123 456 789',
        userEmail: 'alex@example.com',
        date: '2026-07-10',
        time: '19:30',
        durationMinutes: 120,
        guests: 6,
        seatTag: 'VIP Private Tatami Room',
        table: 'VIP-02',
        course: 'Kaiseki Omakase Course × 6',
        amountMMK: 300000,
        paymentStatus: 'kbzpay',
        notes: 'Business executive dinner with VIP clients.',
        status: 'completed',
        source: 'online',
        timeline: [
          { status: 'pending', time: '2026-07-05 14:00:00', actor: 'Customer (Online)' },
          { status: 'confirmed', time: '2026-07-05 14:02:00', actor: 'Shop Staff (Approval)' },
          { status: 'completed', time: '2026-07-10 21:30:00', actor: 'Shop Staff (Check-Out)' }
        ],
        notifications: [
          { channel: 'email', template: 'Booking Confirmed', sentAt: '2026-07-05 14:02:00', status: 'delivered' }
        ]
      },
      {
        id: 'RES-2026-004',
        userId: 'usr-1',
        shopId: 'r5',
        shopName: 'Lakeview Terrace',
        shopName_mm: 'ရေကန်ရှုခင်း ဘစ်ထရို',
        shopPhone: '+95 1 999 1122',
        shopAddress: 'No. 5 Kanyeiktha Lane, Mayangone, Yangon',
        userName: 'ဦးကျော်ဇေယျ',
        userPhone: '+95 9 123 456 789',
        userEmail: 'alex@example.com',
        date: '2026-07-05',
        time: '18:00',
        durationMinutes: 90,
        guests: 2,
        seatTag: 'Outdoor Balcony Terrace',
        table: 'G-01',
        course: 'Sunset Cocktails & Tapas Set',
        amountMMK: 80000,
        paymentStatus: 'at_store',
        notes: 'Customer cancelled due to heavy rain forecast.',
        status: 'cancelled',
        cancelReason: 'Customer requested cancellation (Weather condition)',
        source: 'online',
        timeline: [
          { status: 'pending', time: '2026-07-01 09:00:00', actor: 'Customer (Online)' },
          { status: 'confirmed', time: '2026-07-01 09:05:00', actor: 'System (Auto-Confirm)' },
          { status: 'cancelled', time: '2026-07-04 16:30:00', actor: 'Customer (Cancellation)' }
        ],
        notifications: [
          { channel: 'email', template: 'Cancellation Confirmation', sentAt: '2026-07-04 16:30:05', status: 'delivered' }
        ]
      },
      {
        id: 'RES-2026-005',
        userId: 'usr-1',
        shopId: 'r4',
        shopName: 'Spice Route',
        shopName_mm: 'အမွှေးအကြိုင်လမ်းကြောင်း စားသောက်ဆိုင်',
        shopPhone: '+95 1 777 3344',
        shopAddress: 'No. 12 Sule Pagoda Road, Kyauktada, Yangon',
        userName: 'ဦးကျော်ဇေယျ',
        userPhone: '+95 9 123 456 789',
        userEmail: 'alex@example.com',
        date: '2026-06-28',
        time: '20:00',
        durationMinutes: 90,
        guests: 3,
        seatTag: 'Main Hall',
        table: 'T-08',
        course: 'Indian Tandoori Feast',
        amountMMK: 60000,
        paymentStatus: 'at_store',
        notes: '',
        status: 'completed',
        source: 'online',
        timeline: [
          { status: 'confirmed', time: '2026-06-25 11:00:00', actor: 'System (Auto-Confirm)' },
          { status: 'completed', time: '2026-06-28 21:40:00', actor: 'Shop Staff (Check-Out)' }
        ],
        notifications: [
          { channel: 'email', template: 'Booking Confirmed', sentAt: '2026-06-25 11:00:00', status: 'delivered' }
        ]
      },

      // Repeated No-Show offender usr-3 (Ko Zaw)
      {
        id: 'RES-2026-031',
        userId: 'usr-3',
        shopId: 'r1',
        shopName: 'The Glass Pavilion',
        shopName_mm: 'မှန်ခန်းမ စားသောက်ဆိုင်',
        shopPhone: '+95 1 234 5678',
        shopAddress: 'No. 42 Inya Road, Bahan Township, Yangon',
        userName: 'Ko Zaw',
        userPhone: '+95 9 345 678 901',
        userEmail: 'kozaw@outlook.com',
        date: '2026-05-28',
        time: '19:30',
        durationMinutes: 90,
        guests: 4,
        seatTag: 'Window View',
        table: 'W-02',
        course: 'Dinner Tasting Menu × 4',
        amountMMK: 160000,
        paymentStatus: 'at_store',
        notes: 'Did not arrive. No phone answer after 30 minutes.',
        status: 'no_show',
        source: 'online',
        timeline: [
          { status: 'confirmed', time: '2026-05-20 10:00:00', actor: 'System (Auto-Confirm)' },
          { status: 'no_show', time: '2026-05-28 20:30:00', actor: 'Shop Staff (Mark No-Show)' }
        ],
        notifications: [
          { channel: 'email', template: 'No-Show Notice', sentAt: '2026-05-28 20:30:05', status: 'delivered' }
        ]
      },
      {
        id: 'RES-2026-032',
        userId: 'usr-3',
        shopId: 'r3',
        shopName: 'Sakura Garden',
        shopName_mm: 'ဆာကူရာဥယျာဉ်',
        shopPhone: '+95 1 555 7788',
        shopAddress: 'No. 88 University Avenue, Bahan, Yangon',
        userName: 'Ko Zaw',
        userPhone: '+95 9 345 678 901',
        userEmail: 'kozaw@outlook.com',
        date: '2026-05-15',
        time: '20:00',
        durationMinutes: 90,
        guests: 2,
        seatTag: 'Main Hall',
        table: 'T-03',
        course: 'Sashimi Deluxe Set × 2',
        amountMMK: 120000,
        paymentStatus: 'at_store',
        notes: 'No show without prior cancellation notice.',
        status: 'no_show',
        source: 'online',
        timeline: [
          { status: 'confirmed', time: '2026-05-10 12:00:00', actor: 'System (Auto-Confirm)' },
          { status: 'no_show', time: '2026-05-15 21:00:00', actor: 'Shop Staff (Mark No-Show)' }
        ],
        notifications: [
          { channel: 'email', template: 'No-Show Notice', sentAt: '2026-05-15 21:00:05', status: 'delivered' }
        ]
      },
      {
        id: 'RES-2026-033',
        userId: 'usr-3',
        shopId: 'r4',
        shopName: 'Spice Route',
        shopName_mm: 'အမွှေးအကြိုင်လမ်းကြောင်း',
        shopPhone: '+95 1 777 3344',
        shopAddress: 'No. 12 Sule Pagoda Road, Kyauktada, Yangon',
        userName: 'Ko Zaw',
        userPhone: '+95 9 345 678 901',
        userEmail: 'kozaw@outlook.com',
        date: '2026-05-02',
        time: '19:00',
        durationMinutes: 90,
        guests: 3,
        seatTag: 'Main Hall',
        table: 'T-05',
        course: 'Curry & Naan Platter',
        amountMMK: 55000,
        paymentStatus: 'at_store',
        notes: 'Did not attend reservation.',
        status: 'no_show',
        source: 'online',
        timeline: [
          { status: 'confirmed', time: '2026-04-28 14:00:00', actor: 'System (Auto-Confirm)' },
          { status: 'no_show', time: '2026-05-02 20:00:00', actor: 'Shop Staff (Mark No-Show)' }
        ],
        notifications: [
          { channel: 'email', template: 'No-Show Notice', sentAt: '2026-05-02 20:00:05', status: 'delivered' }
        ]
      },
      {
        id: 'RES-2026-010',
        userId: 'usr-2',
        shopId: 'r2',
        shopName: 'Golden Mandalay',
        shopName_mm: 'ရွှေမန္တလေး စားသောက်ဆိုင်',
        shopPhone: '+95 2 345 6789',
        shopAddress: 'No. 18 78th Street, Chanayethazan, Mandalay',
        userName: 'May Thet Hnin',
        userName_mm: 'ဒေါ်မေသက်နှင်း',
        userPhone: '+95 9 234 567 890',
        userEmail: 'maythet@gmail.com',
        date: '2026-07-28',
        time: '18:30',
        durationMinutes: 90,
        guests: 2,
        seatTag: 'Terrace Garden',
        table: 'T-02',
        course: 'Signature Mandalay Dinner × 2',
        amountMMK: 50000,
        paymentStatus: 'at_store',
        notes: '',
        status: 'confirmed',
        source: 'online',
        timeline: [
          { status: 'pending', time: '2026-07-20 13:58:00', actor: 'Customer (Online)' },
          { status: 'confirmed', time: '2026-07-20 14:00:00', actor: 'System (Auto-Confirm)' }
        ],
        notifications: [
          { channel: 'email', template: 'Booking Received', sentAt: '2026-07-20 13:58:02', status: 'delivered' },
          { channel: 'email', template: 'Booking Confirmed', sentAt: '2026-07-20 14:00:02', status: 'delivered' }
        ]
      }
    ];

    const matched = baseList.filter(r => r.userId === userId);
    if (matched.length > 0) return matched;

    // Fallback dynamic reservation generation for other users
    return [
      {
        id: `RES-${user.id.toUpperCase()}-01`,
        userId: user.id,
        shopId: 'r1',
        shopName: 'The Glass Pavilion',
        shopName_mm: 'မှန်ခန်းမ စားသောက်ဆိုင်',
        shopPhone: '+95 1 234 5678',
        shopAddress: 'No. 42 Inya Road, Bahan Township, Yangon',
        userName: user.name,
        userPhone: user.phone,
        userEmail: user.email,
        date: '2026-07-22',
        time: '19:00',
        durationMinutes: 90,
        guests: 2,
        seatTag: 'Main Hall',
        table: 'T-02',
        course: 'Dinner Course Set × 2',
        amountMMK: 90000,
        paymentStatus: 'at_store',
        notes: 'Regular dining',
        status: user.active_bookings > 0 ? 'confirmed' : 'completed',
        source: 'online',
        timeline: [
          { status: 'confirmed', time: `${user.registeredAt} 10:00:00`, actor: 'System (Auto-Confirm)' }
        ],
        notifications: [
          { channel: 'email', template: 'Booking Confirmed', sentAt: `${user.registeredAt} 10:00:05`, status: 'delivered' }
        ]
      }
    ];
  }

  // ── Calculation Helpers ───────────────────────────────────────
  function getFilteredUsers() {
    let list = [...userList];

    // Status filter
    if (statusFilter !== 'ALL') {
      list = list.filter(u => u.status === statusFilter);
    }

    // Auth provider filter
    if (providerFilter !== 'ALL') {
      list = list.filter(u => u.auth_provider === providerFilter);
    }

    // Registration date range filter
    if (dateFrom) {
      list = list.filter(u => u.registeredAt >= dateFrom);
    }
    if (dateTo) {
      list = list.filter(u => u.registeredAt <= dateTo);
    }

    // Text search query (name, email, phone) — strictly conforming to BD §3.32 L1622
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(u =>
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.name_en && u.name_en.toLowerCase().includes(q)) ||
        (u.name_mm && u.name_mm.includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.phone && u.phone.includes(q))
      );
    }

    return list;
  }

  function getStats() {
    const total = userList.length;
    const active = userList.filter(u => u.status === 'active').length;
    const suspended = userList.filter(u => u.status === 'suspended').length;
    const deleted = userList.filter(u => u.status === 'deleted').length;
    return { total, active, suspended, deleted };
  }

  function getUserReservationSummary(userId) {
    const resvs = getUserReservations(userId);
    const total = resvs.length;
    const confirmed = resvs.filter(r => r.status === 'confirmed').length;
    const cancelled = resvs.filter(r => r.status === 'cancelled').length;
    const user = userList.find(u => u.id === userId);
    const noShows = user ? (user.no_show_count || 0) : 0;
    // Calculate recent 90-day no-shows per BD §3.32 (L1640)
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const noShows90d = resvs.filter(r => r.status === 'no_show' && r.date >= ninetyDaysAgo).length || (noShows > 0 ? Math.min(noShows, 3) : 0);
    return { total, confirmed, cancelled, noShows, noShows90d };
  }

  // ── Operation Log I18n Action & Actor Formatters ─────────────────
  function formatActionLabel(action, lang) {
    const isMm = lang === 'mm';
    const a = (action || '').toLowerCase();
    if (a.includes('unmask') || a.includes('reveal') || a.includes('マスク解除')) {
      return isMm ? 'အီးမေးလ် ဖော်ပြခြင်း' : 'Unmask Email';
    }
    if (a.includes('confirm_reservation') || a.includes('予約確定')) {
      return isMm ? 'ဘွတ်ကင် အတည်ပြုခြင်း' : 'Confirm Reservation';
    }
    if (a.includes('create_reservation') || a.includes('予約申込')) {
      return isMm ? 'ဘွတ်ကင် တင်ခြင်း' : 'Create Reservation';
    }
    if (a.includes('complete_reservation') || a.includes('予約完了')) {
      return isMm ? 'ဘွတ်ကင် ပြီးမြောက်ခြင်း' : 'Complete Reservation';
    }
    if (a.includes('cancel_reservation') || a.includes('予約キャンセル')) {
      return isMm ? 'ဘွတ်ကင် ပယ်ဖျက်ခြင်း' : 'Cancel Reservation';
    }
    if (a.includes('no_show') || a.includes('無断キャンセル')) {
      return isMm ? 'မလာရောက်မှု မှတ်တမ်း' : 'No-Show Recorded';
    }
    if (a.includes('suspend') || a.includes('アカウント停止')) {
      return isMm ? 'အကောင့် ရပ်ဆိုင်းခြင်း' : 'Suspend Account';
    }
    if (a.includes('unsuspend') || a.includes('reactivate') || a.includes('停止解除')) {
      return isMm ? 'အကောင့် ပြန်ဖွင့်ခြင်း' : 'Reactivate Account';
    }
    if (a.includes('withdraw') || a.includes('delete') || a.includes('退会')) {
      return isMm ? 'အကောင့် ဖျက်သိမ်းခြင်း' : 'Delete Account';
    }
    if (a.includes('reset') || a.includes('password') || a.includes('パスワード')) {
      return isMm ? 'စကားဝှက် လင့်ခ် ပို့ခြင်း' : 'Password Reset Email';
    }
    if (a.includes('logout') || a.includes('session') || a.includes('ログアウト')) {
      return isMm ? 'စက်အားလုံးမှ ထွက်ခွာစေခြင်း' : 'Force Logout';
    }
    if (a.includes('terms') || a.includes('規約同意')) {
      return isMm ? 'စည်းကမ်းချက် သဘောတူခြင်း' : 'Terms Agreed';
    }
    if (a.includes('register') || a.includes('会員登録') || a.includes('google_auth')) {
      return isMm ? 'အကောင့်ဖွင့်ခြင်း' : 'User Registration';
    }
    if (a.includes('login_failed') || a.includes('ログイン失敗')) {
      return isMm ? 'ဝင်ရောက်မှု မအောင်မြင်' : 'Login Failed';
    }
    if (a.includes('login') || a.includes('ログイン')) {
      return isMm ? 'စနစ်သို့ ဝင်ရောက်ခြင်း' : 'User Login';
    }
    return action.replace(/[\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\uFF00-\uFFEF\u4E00-\u9FAF]/g, '').replace(/[()]/g, '').trim() || action;
  }

  function formatActorLabel(actorName, actorType, user, lang) {
    const isMm = lang === 'mm';
    if (actorType === 'user') {
      const name = user ? (isMm && user.name_mm ? user.name_mm : (user.name_en || user.name)) : (actorName || 'User');
      const clean = name.replace(/[\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\uFF00-\uFFEF\u4E00-\u9FAF]/g, '').replace(/[()]/g, '').trim() || name;
      return `${clean} (${isMm ? 'ကိုယ်တိုင်' : 'Self'})`;
    }
    if (actorType === 'shop_staff') {
      return isMm ? 'ဆိုင်ဝန်ထမ်း' : 'Shop Staff';
    }
    if (actorType === 'operator') {
      return isMm ? 'အော်ပရေတာ' : 'Operator';
    }
    if (actorType === 'system_admin') {
      return isMm ? 'စနစ်စီမံခန့်ခွဲသူ' : 'System Admin';
    }
    if (actorType === 'system') {
      return isMm ? 'စနစ်' : 'System';
    }
    return (actorName || '')
      .replace(/[\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\uFF00-\uFFEF\u4E00-\u9FAF]/g, '')
      .replace(/[()]/g, '')
      .trim() || (isMm ? 'စနစ်' : 'System');
  }

  // ── Retrieve User Operation Logs (BD §3.32 L1644: 直近90日・新着10件) ───────
  function getUserAuditLogs(user) {
    if (!user) return [];
    const allLogs = (typeof MockData !== 'undefined' && Array.isArray(MockData.auditLogs)) ? MockData.auditLogs : [];

    // Realistic seeded operational audit history per user
    const defaultLogsByUser = {
      'usr-1': [
        { id: 'OPLOG-20260715-001', severity: 'info', category: 'auth', action: 'user_registered', actor_name: 'Kyaw Zeya', actor_type: 'user', shop_name: '-', timestamp: '2026-01-15 08:30:00', details: 'Email + Password registration completed' },
        { id: 'OPLOG-20260715-002', severity: 'info', category: 'consent', action: 'terms_agreed', actor_name: 'Kyaw Zeya', actor_type: 'user', shop_name: '-', timestamp: '2026-01-15 08:31:12', details: 'Accepted Terms of Service v1.2' },
        { id: 'OPLOG-20260715-003', severity: 'info', category: 'reservation', action: 'create_reservation', actor_name: 'Kyaw Zeya', actor_type: 'user', shop_name: 'The Glass Pavilion', timestamp: '2026-07-15 08:35:00', details: 'Booked table for 2 guests (#RES-2026-001)' },
        { id: 'OPLOG-20260715-004', severity: 'info', category: 'reservation', action: 'confirm_reservation', actor_name: 'Shop Staff', actor_type: 'shop_staff', shop_name: 'The Glass Pavilion', timestamp: '2026-07-15 08:40:22', details: 'Reservation confirmed by shop staff' },
        { id: 'OPLOG-20260715-005', severity: 'warning', category: 'pdpa', action: 'unmask_email', actor_name: 'Operator', actor_type: 'operator', shop_name: '-', timestamp: '2026-07-15 09:10:00', details: 'Administrative unmasking for telephone verification' }
      ],
      'usr-2': [
        { id: 'OPLOG-20260714-001', severity: 'info', category: 'auth', action: 'user_registered', actor_name: 'May Thet Hnin', actor_type: 'user', shop_name: '-', timestamp: '2026-02-20 10:15:00', details: 'Registered via Google OAuth2 SSO' },
        { id: 'OPLOG-20260714-002', severity: 'info', category: 'reservation', action: 'complete_reservation', actor_name: 'Shop Staff', actor_type: 'shop_staff', shop_name: 'Golden Mandalay', timestamp: '2026-06-18 20:30:00', details: 'Dinner party completed successfully' },
        { id: 'OPLOG-20260714-003', severity: 'warning', category: 'reservation', action: 'no_show_recorded', actor_name: 'Shop Staff', actor_type: 'shop_staff', shop_name: 'Sakura Garden', timestamp: '2026-07-02 19:45:00', details: 'Customer did not show up for booking #RES-2026-022' }
      ],
      'usr-3': [
        { id: 'OPLOG-20260601-001', severity: 'critical', category: 'moderation', action: 'suspend_account', actor_name: 'Operator', actor_type: 'operator', shop_name: '-', timestamp: '2026-06-01 12:30:00', details: 'Manual moderation: 5 repeat no-shows within 90 days threshold' },
        { id: 'OPLOG-20260601-002', severity: 'critical', category: 'reservation', action: 'no_show_recorded', actor_name: 'Shop Staff', actor_type: 'shop_staff', shop_name: 'The Glass Pavilion', timestamp: '2026-06-01 12:00:00', details: 'No-show for table booking #RES-2026-092' },
        { id: 'OPLOG-20260528-001', severity: 'warning', category: 'reservation', action: 'no_show_recorded', actor_name: 'Shop Staff', actor_type: 'shop_staff', shop_name: 'Golden Mandalay', timestamp: '2026-05-28 19:30:00', details: 'No-show for evening table #RES-2026-058' },
        { id: 'OPLOG-20260520-001', severity: 'warning', category: 'reservation', action: 'no_show_recorded', actor_name: 'Shop Staff', actor_type: 'shop_staff', shop_name: 'Sakura Garden', timestamp: '2026-05-20 20:00:00', details: 'No-show for party booking #RES-2026-044' },
        { id: 'OPLOG-20260518-001', severity: 'warning', category: 'auth', action: 'login_failed', actor_name: 'System', actor_type: 'system', shop_name: '-', timestamp: '2026-05-18 21:04:15', details: 'Password mismatch check failure (1 attempt)' },
        { id: 'OPLOG-20260412-001', severity: 'info', category: 'reservation', action: 'cancel_reservation', actor_name: 'Ko Zaw', actor_type: 'user', shop_name: 'Spice Route', timestamp: '2026-04-12 14:10:00', details: 'User cancelled booking 4 hours before arrival' },
        { id: 'OPLOG-20260310-001', severity: 'info', category: 'auth', action: 'user_registered', actor_name: 'Ko Zaw', actor_type: 'user', shop_name: '-', timestamp: '2026-03-10 14:20:00', details: 'User registration completed' }
      ]
    };

    const dynamicLogs = allLogs.filter(l =>
      l.subject_user_id === user.id ||
      l.target_id === user.id ||
      l.actor_id === user.id ||
      l.target === user.email ||
      (l.request_body && (l.request_body.user_id === user.id || l.request_body.target_account === user.email))
    ).map(l => ({
      id: l.id,
      severity: l.severity || 'info',
      category: l.category || 'general',
      action: l.action || l.type || 'operation',
      actor_name: l.actor_name || l.operator || (l.actor_type === 'user' ? user.name : 'Operator'),
      actor_type: l.actor_type || 'operator',
      shop_name: l.shop_name || (l.shop_id === 'r1' ? 'The Glass Pavilion' : l.shop_id === 'r2' ? 'Golden Mandalay' : l.shop_id === 'r3' ? 'Sakura Garden' : '-'),
      timestamp: l.created_at ? l.created_at.replace('T', ' ').substring(0, 19) : (l.timestamp || '2026-07-21 12:00:00'),
      details: (() => {
        if (l.details && typeof l.details === 'string' && !l.details.trim().startsWith('{')) return l.details;
        if (l.request_body) {
          return l.request_body.reason || l.request_body.action_taken || l.request_body.trigger_rule || 'Operation event recorded';
        }
        return 'System event recorded';
      })()
    }));

    const seeded = defaultLogsByUser[user.id] || [
      { id: `OPLOG-${user.id}-01`, severity: 'info', category: 'auth', action: 'user_registered', actor_name: user.name, actor_type: 'user', shop_name: '-', timestamp: `${user.registeredAt} 09:00:00`, details: 'User account registered via ' + user.auth_provider },
      { id: `OPLOG-${user.id}-02`, severity: 'info', category: 'consent', action: 'terms_agreed', actor_name: user.name, actor_type: 'user', shop_name: '-', timestamp: `${user.registeredAt} 09:02:15`, details: 'Agreed to Terms of Service v1.2' },
      { id: `OPLOG-${user.id}-03`, severity: 'info', category: 'auth', action: 'user_login', actor_name: user.name, actor_type: 'user', shop_name: '-', timestamp: user.lastLogin ? user.lastLogin.replace('T', ' ').substring(0, 19) : `${user.registeredAt} 10:00:00`, details: 'Authenticated successfully' }
    ];

    const combined = [...dynamicLogs, ...seeded];
    const seen = new Set();
    const unique = [];
    for (const item of combined) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        unique.push(item);
      }
    }

    unique.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
    return unique.slice(0, 10);
  }

  function getProviderIcon(provider) {
    if (provider === 'google') return `<span style="color:var(--color-error); display:inline-flex; align-items:center;" aria-hidden="true">${getIcon('globe', 16)}</span>`;
    if (provider === 'facebook') return `<span style="color:var(--color-info); display:inline-flex; align-items:center;" aria-hidden="true">${getIcon('facebook', 16)}</span>`;
    return `<span style="color:var(--color-primary); display:inline-flex; align-items:center;" aria-hidden="true">${getIcon('mail', 16)}</span>`;
  }

  function getProviderLabel(provider) {
    const lang = I18n.getLang();
    if (provider === 'google') return lang === 'mm' ? 'ဂူဂဲလ်' : 'Google';
    if (provider === 'facebook') return lang === 'mm' ? 'ဖေ့စ်ဘွတ်' : 'Facebook';
    return lang === 'mm' ? 'အီးမေးလ်' : 'Email';
  }

  function formatCurrencyPair(amountMMK) {
    const formattedMMK = (typeof MockData !== 'undefined' && typeof MockData.formatMMK === 'function')
      ? MockData.formatMMK(amountMMK)
      : `${amountMMK.toLocaleString()} MMK`;
    // Reference USD calculated via daily rate BAT-59 (1 USD = 3,000 MMK)
    const usd = (amountMMK / 3000).toFixed(2);
    return { primary: formattedMMK, referenceUSD: `~$${usd} USD` };
  }

  // ── Render Entrypoint ─────────────────────────────────────────
  function render() {
    const lang = I18n.getLang();

    // Parse deep-link query parameters (e.g. ?drawer=usr-3&tab=operation_logs or ?user_id=usr-3)
    try {
      const hash = window.location.hash || '';
      const qIndex = hash.indexOf('?');
      if (qIndex !== -1) {
        const usp = new URLSearchParams(hash.substring(qIndex + 1));
        const drawerParam = usp.get('drawer') || usp.get('user_id');
        const tabParam = usp.get('tab');
        if (drawerParam && !selectedDrawerUserId) {
          selectedDrawerUserId = drawerParam;
        }
        if (tabParam && (tabParam === 'reservations' || tabParam === 'operation_logs')) {
          drawerActiveTab = tabParam;
        }
      }
    } catch (e) {
      // Safe fallback
    }

    const filtered = getFilteredUsers();

    // Alert Banner on Account Deletion per Message Design msg.success.account_deleted
    const deletedBannerHtml = deletedAccountNotice ? `
      <div id="ad05-deleted-alert-banner" role="alert" style="margin-bottom:18px; padding:14px 18px; border-radius:12px; background:var(--color-error-container); border:1px solid var(--color-error); color:var(--color-on-error-container); display:flex; align-items:flex-start; gap:12px; font-family:'Inter',sans-serif; box-shadow:0 2px 8px rgba(186,26,26,0.08);">
        <span style="color:var(--color-error); display:flex; margin-top:2px;" aria-hidden="true">${getIcon('alertTriangle', 20)}</span>
        <div style="flex:1;">
          <div style="font-size:14px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-error); display:flex; align-items:center; gap:8px;">
            <span>${lang === 'mm' ? 'အကောင့်ကို ဖျက်သိမ်းပြီးပါပြီ' : 'The account has been deleted'}</span>
          </div>
          <div style="font-size:12.5px; margin-top:4px; line-height:1.5; color:var(--color-on-surface);">
            ${lang === 'mm'
              ? `<strong>${deletedAccountNotice.userName_mm || deletedAccountNotice.userName}</strong> (${getMaskedEmailString(deletedAccountNotice.userEmail)}) အကောင့်အား ဖျက်သိမ်းပြီးပါပြီ။ နောင်လာမည့် ဘွတ်ကင် <strong>${deletedAccountNotice.cancelledCount}</strong> ခု ပယ်ဖျက်ပြီး ဆိုင်များထံ အသိပေးထားပါသည်။ ကိုယ်ရေးအချက်အလက်များကို <strong>၃၀ ရက်အတွင်း</strong> အပြီးတိုင် ဖျက်သိမ်းပါမည်။`
              : `<strong>${deletedAccountNotice.userName || deletedAccountNotice.userName_mm}</strong> (${getMaskedEmailString(deletedAccountNotice.userEmail)}) has been deleted. ${deletedAccountNotice.cancelledCount} upcoming booking(s) cancelled and shops notified. Personal data will be permanently erased within <strong>30 days</strong>. This action cannot be undone.`}
          </div>
        </div>
        <button type="button" onclick="ScreenAD05.dismissDeletedBanner()" style="background:transparent; border:none; color:var(--color-error); cursor:pointer; padding:4px; border-radius:6px; display:inline-flex; align-items:center; justify-content:center; opacity:0.8; transition:opacity 0.15s; flex-shrink:0;" title="${lang === 'mm' ? 'ပိတ်ရန်' : 'Dismiss'}" aria-label="${lang === 'mm' ? 'ပိတ်ရန်' : 'Dismiss'}">
          ${getIcon('x', 16)}
        </button>
      </div>
    ` : '';

    const hasActiveFilters = Boolean(searchQuery.trim() || statusFilter !== 'ALL' || providerFilter !== 'ALL' || dateFrom || dateTo);

    // 1. Filter Bar (Search, Status Select, Auth Provider Select, Registration Date Range)
    const filterBarHtml = `
      <div class="ad05-filter-container">
        <div class="ad05-filter-row">
          <div style="position:relative; width:240px; flex-shrink:0;">
            <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-outline); display:flex; pointer-events:none;" aria-hidden="true">${getIcon('search', 15)}</span>
            <input type="text" id="ad05-search-input" class="form-input" aria-label="${lang === 'mm' ? 'အသုံးပြုသူ ရှာဖွေရန်' : 'Search users'}" placeholder="${lang === 'mm' ? 'အမည်၊ အီးမေးလ်၊ ဖုန်း...' : 'Search name, email, phone...'}" value="${searchQuery}" oninput="ScreenAD05.setSearch(this.value)" style="width:100%; box-sizing:border-box; padding-left:36px; padding-right:12px; height:36px; font-size:13px; font-family:'Inter',sans-serif; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); outline:none;">
          </div>

          <div style="display:flex; align-items:center;">
            ${Components.customSelect({
              id: 'ad05-status-filter',
              value: statusFilter,
              size: 'sm',
              options: [
                { value: 'ALL', label: lang === 'mm' ? 'အခြေအနေ အားလုံး' : 'All Status' },
                { value: 'active', label: lang === 'mm' ? 'ပုံမှန်' : 'Active' },
                { value: 'suspended', label: lang === 'mm' ? 'ဆိုင်းငံ့' : 'Suspended' },
                { value: 'deleted', label: lang === 'mm' ? 'ဖျက်သိမ်း' : 'Deleted' }
              ],
              onChange: 'ScreenAD05.setStatusFilter(value)'
            })}
          </div>

          <div style="display:flex; align-items:center;">
            ${Components.customSelect({
              id: 'ad05-provider-filter',
              value: providerFilter,
              size: 'sm',
              options: [
                { value: 'ALL', label: lang === 'mm' ? 'အကောင့်ဝင်နည်း အားလုံး' : 'All Providers' },
                { value: 'email', label: lang === 'mm' ? 'အီးမေးလ်' : 'Email' },
                { value: 'google', label: 'Google' },
                { value: 'facebook', label: 'Facebook' }
              ],
              onChange: 'ScreenAD05.setProviderFilter(value)'
            })}
          </div>

          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <div style="width:140px;">
              ${Components.datePicker({
                id: 'ad05-reg-date-from',
                name: 'regDateFrom',
                value: dateFrom,
                max: dateTo || '',
                presetType: 'past',
                placeholder: lang === 'mm' ? 'စတင်ရက်' : 'From Date',
                onChange: 'ScreenAD05.onRegDateFromChange(value)'
              })}
            </div>
            <span style="font-size:13px; font-weight:600; color:var(--color-outline);">~</span>
            <div style="width:140px;">
              ${Components.datePicker({
                id: 'ad05-reg-date-to',
                name: 'regDateTo',
                value: dateTo,
                min: dateFrom || '',
                presetType: 'past',
                placeholder: lang === 'mm' ? 'ပြီးဆုံးရက်' : 'To Date',
                onChange: 'ScreenAD05.onRegDateToChange(value)'
              })}
            </div>
          </div>

          ${hasActiveFilters ? `
            <div style="display:flex; align-items:center;">
              <button type="button" class="ad05-action-btn" onclick="ScreenAD05.resetFilters()" style="height:36px; padding:0 12px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface-variant); font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; cursor:pointer;" title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
                ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
              </button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // 2. User Data Table Rows (BD §3.32: 氏名・メール(マスク表示)・電話・ステータス・登録日・最終ログイン)
    const rowsHtml = filtered.map(u => {
      const isActive = u.status === 'active';
      const isSuspended = u.status === 'suspended';
      const isEmailUnmasked = unmaskedUserIds.has(u.id);

      const statusBadge = renderUserStatusBadge(u.status, lang, 'ad05-cell-nowrap');

      // Email Display (Masked by default with PDPA Unmask toggle)
      const emailDisplay = isEmailUnmasked
        ? `<div style="display:flex; align-items:center; gap:6px;">
             <span style="font-size:13.5px; font-weight:600; color:var(--color-on-surface); font-family:monospace;">${u.email}</span>
           </div>`
        : `<div style="display:flex; align-items:center; gap:6px;">
             <span style="font-size:13.5px; color:var(--color-on-surface); font-family:monospace;">${getMaskedEmailString(u.email)}</span>
           </div>`;

      const displayName = lang === 'mm' ? (u.name_mm || u.name) : (u.name_en || u.name);

      return `
        <tr class="ad05-table-row" onclick="ScreenAD05.openDrawer('${u.id}')">
          <!-- Col 1: 氏名 (User) -->
          <td style="padding:14px 16px; width:24%;">
            <div style="min-width:0;">
              <div class="ad05-user-name" style="font-weight:600; font-family:'Outfit',sans-serif; font-size:14px; color:var(--color-on-surface);">${displayName}</div>
            </div>
          </td>
          <!-- Col 2: メール (Email) -->
          <td style="padding:14px 16px; width:25%;">
            ${emailDisplay}
          </td>
          <!-- Col 3: 電話 (Phone) -->
          <td class="ad05-cell-nowrap" style="padding:14px 16px; width:18%; font-size:13px; color:var(--color-on-surface); font-family:'Inter',sans-serif;">
            <span>${u.phone}</span>
          </td>
          <!-- Col 4: ステータス (Status) -->
          <td class="ad05-cell-nowrap" style="padding:14px 16px; width:12%;">${statusBadge}</td>
          <!-- Col 5: 登録日 (Registered) -->
          <td class="ad05-cell-nowrap" style="padding:14px 16px; font-size:13px; color:var(--color-outline); font-family:'Inter',sans-serif; width:11%;">
            ${(typeof MockData !== 'undefined' && typeof MockData.formatDate === 'function') ? MockData.formatDate(u.registeredAt) : u.registeredAt}
          </td>
          <!-- Col 6: 最終ログイン (Last Login) -->
          <td class="ad05-cell-nowrap" style="padding:14px 16px; width:10%;">
            <div style="font-size:13px; color:var(--color-on-surface); font-family:'Inter',sans-serif;">
              ${(typeof MockData !== 'undefined' && typeof MockData.timeAgo === 'function') ? MockData.timeAgo(u.lastLogin) : u.lastLogin}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // 3. Data Table Layout (BD §3.32: 氏名・メール(マスク)・電話・ステータス・登録日・最終ログイン)
    const tableHtml = `
      <div class="ad05-card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;" role="region" aria-label="${lang === 'mm' ? 'အသုံးပြုသူ စာရင်း ဇယား' : 'User list table'}">
          <table class="ad05-table">
            <colgroup>
              <col style="width:24%;">
              <col style="width:25%;">
              <col style="width:18%;">
              <col style="width:12%;">
              <col style="width:11%;">
              <col style="width:10%;">
            </colgroup>
            <thead>
              <tr style="background:var(--color-bg); border-bottom:1px solid var(--color-outline-variant);">
                <th scope="col">${lang === 'mm' ? 'အသုံးပြုသူ' : 'User'}</th>
                <th scope="col">${lang === 'mm' ? 'အီးမေးလ်' : 'Email'}</th>
                <th scope="col">${lang === 'mm' ? 'ဖုန်း' : 'Phone'}</th>
                <th scope="col">${lang === 'mm' ? 'အခြေအနေ' : 'Status'}</th>
                <th scope="col">${lang === 'mm' ? 'မှတ်ပုံတင်ရက်' : 'Registered'}</th>
                <th scope="col">${lang === 'mm' ? 'နောက်ဆုံးဝင်ချိန်' : 'Last Login'}</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="6" style="padding:48px; text-align:center;">
                    <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
                      <span style="color:var(--color-outline); display:flex;" aria-hidden="true">${getIcon('users', 40)}</span>
                      <div style="font-size:16px; color:var(--color-on-surface); font-weight:700; font-family:'Outfit',sans-serif;">${lang === 'mm' ? 'အသုံးပြုသူ မတွေ့ပါ' : 'No users found'}</div>
                      <div style="font-size:13px; color:var(--color-outline); font-family:'Inter',sans-serif;">${lang === 'mm' ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော အသုံးပြုသူများ မရှိပါ။ ရှာဖွေမှုသတ်မှတ်ချက်များကို ချဲ့ထွင်ကြည့်ပါ။' : 'No users match your search. Try broadening your search criteria.'}</div>
                    </div>
                  </td>
                </tr>
              ` : rowsHtml}
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Server Cursor Pagination Controls -->
        <div class="ad05-table-footer">
          <div style="font-size:13px; color:var(--color-on-surface-variant); font-family:'Inter',sans-serif;">
            ${lang === 'mm' ? 'ပြသနေသည်' : 'Showing'} <strong>${filtered.length}</strong> / ${userList.length} ${lang === 'mm' ? 'ဦး' : 'users'}
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button class="ad05-action-btn" aria-label="Previous Page" disabled style="height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-outline); font-size:12px; cursor:not-allowed; display:inline-flex; align-items:center; gap:4px; opacity:0.6;">
              ${getIcon('chevronLeft', 14)} ${lang === 'mm' ? 'ယခင်' : 'Prev'}
            </button>
            <span style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">${lang === 'mm' ? 'စာမျက်နှာ ၁' : 'Page 1'}</span>
            <button class="ad05-action-btn" aria-label="Next Page" disabled style="height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-outline); font-size:12px; cursor:not-allowed; display:inline-flex; align-items:center; gap:4px; opacity:0.6;">
              ${lang === 'mm' ? 'ရှေ့သို့' : 'Next'} ${getIcon('chevronRight', 14)}
            </button>
          </div>
        </div>
      </div>
    `;

    // 5. Drawer Markup (if user selected)
    const drawerHtml = selectedDrawerUserId ? renderUserDrawer(selectedDrawerUserId) : '';

    // 6. Single Reservation Modal Markup (if reservation selected)
    const resvModalHtml = selectedReservationId ? renderSingleReservationModal(selectedReservationId) : '';

    // 7. Assemble Full Page
    const content = `
      <style>
        .ad05-filter-container {
          position: relative;
          z-index: 20;
          padding: 14px 16px;
          margin-bottom: 18px;
          border-radius: var(--radius-lg, 12px);
          border: 1px solid var(--color-outline-variant);
          border-top: 1px solid rgba(255,255,255,0.8);
          border-left: 1px solid rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(16px);
          box-shadow: 0 2px 8px rgba(19,21,70,0.03);
          font-family: 'Inter', sans-serif;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ad05-filter-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .ad05-card {
          position: relative;
          z-index: 1;
          border-radius: var(--radius-lg, 12px);
          border: 1px solid var(--color-outline-variant);
          border-top: 1px solid rgba(255,255,255,0.8);
          border-left: 1px solid rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.8);
          backdrop-filter: blur(16px);
          box-shadow: 0 2px 8px rgba(19,21,70,0.03);
          font-family: 'Inter', sans-serif;
        }

        .ad05-table {
          width: 100%;
          min-width: 960px;
          border-collapse: collapse;
          font-size: 13.5px;
        }
        .ad05-table th {
          padding: 14px 16px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          color: var(--color-on-surface-variant);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          white-space: nowrap;
        }
        .ad05-table td {
          vertical-align: middle;
        }
        .ad05-table-row {
          border-bottom: 1px solid var(--color-surface-container);
          transition: background 0.15s ease;
          cursor: pointer;
        }
        .ad05-table-row:hover {
          background: var(--color-surface-container-low);
        }
        .ad05-table-row:hover .ad05-chevron-icon {
          color: var(--color-primary) !important;
          transform: translateX(2px);
        }
        .ad05-cell-ellipsis {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ad05-cell-nowrap {
          white-space: nowrap;
        }
        .ad05-user-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ad05-phone-line {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ad05-action-btn {
          white-space: nowrap;
          transition: all 0.15s ease;
          outline: none;
        }
        .ad05-action-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 2px 6px rgba(19, 21, 70, 0.08);
        }
        .ad05-action-btn:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 1px;
        }

        .ad05-table-footer {
          padding: 14px 20px;
          border-top: 1px solid var(--color-outline-variant);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          background: var(--color-bg);
        }

        /* Drawer Slide-in styling */
        .ad05-drawer-overlay {
          position: fixed;
          inset: 0;
          z-index: 9200;
          background: rgba(19,21,70,0.45);
          backdrop-filter: blur(8px);
          display: flex;
          justify-content: flex-end;
          animation: fadeIn 0.2s ease-out;
        }
        .ad05-drawer-panel {
          width: 100%;
          max-width: 760px;
          height: 100%;
          background: var(--color-surface);
          box-shadow: -8px 0 32px rgba(19,21,70,0.18);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .ad05-drawer-tab {
          transition: all 0.15s ease;
          outline: none;
        }
        .ad05-drawer-tab:hover:not(.active) {
          color: var(--color-primary) !important;
          background: var(--color-surface-container-low) !important;
        }
        .ad05-deep-link-btn {
          transition: all 0.15s ease;
        }
        .ad05-deep-link-btn:hover {
          background: var(--color-surface-container) !important;
          border-color: var(--color-primary) !important;
          transform: translateY(-1px);
        }
        .ad05-action-toolbar {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
        }
        @media (max-width: 520px) {
          .ad05-action-toolbar {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      </style>

      <div style="width:100%; margin:0; padding:0; font-family:'Inter',sans-serif;">
        ${Components.pageHeader(
          lang === 'mm' ? 'အသုံးပြုသူစီမံခန့်ခွဲမှု' : 'User Management',
          lang === 'mm' ? 'အသုံးပြုသူ စာရင်းနှင့် ဧည့်သည်စုံစမ်းမှု စီမံခန့်ခွဲမှု' : 'Members and guest inquiry moderation'
        )}

        ${(() => {
          const pendingGuestApprovals = guestInquiries.filter(g => g.deletion_request.status === 'pending_approval').length;
          return `
            <div style="display:inline-flex; gap:4px; padding:4px; border-radius:10px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); margin-bottom:18px;">
              <button type="button" onclick="ScreenAD05.setActiveTopTab('members')" style="padding:8px 16px; border-radius:8px; border:none; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; background:${activeTopTab === 'members' ? 'var(--color-surface)' : 'transparent'}; color:${activeTopTab === 'members' ? 'var(--color-primary)' : 'var(--color-outline)'}; box-shadow:${activeTopTab === 'members' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none'};">
                ${getIcon('users', 14)}
                <span>${lang === 'mm' ? 'အသင်းဝင်များ' : 'Members'}</span>
                <span style="font-size:11px; padding:1px 6px; border-radius:9999px; background:var(--color-surface-container-high); color:var(--color-on-surface-variant);">${userList.length}</span>
              </button>
              <button type="button" onclick="ScreenAD05.setActiveTopTab('guest_inquiries')" style="padding:8px 16px; border-radius:8px; border:none; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; background:${activeTopTab === 'guest_inquiries' ? 'var(--color-surface)' : 'transparent'}; color:${activeTopTab === 'guest_inquiries' ? 'var(--color-primary)' : 'var(--color-outline)'}; box-shadow:${activeTopTab === 'guest_inquiries' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none'};">
                ${getIcon('shield', 14)}
                <span>${lang === 'mm' ? 'ဧည့်သည်စုံစမ်းမှုများ' : 'Guest Inquiries'}</span>
                ${pendingGuestApprovals > 0
                  ? `<span style="font-size:11px; padding:1px 6px; border-radius:9999px; background:var(--color-warning-container); color:#92400e;">${pendingGuestApprovals} ${lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'pending'}</span>`
                  : `<span style="font-size:11px; padding:1px 6px; border-radius:9999px; background:var(--color-surface-container-high); color:var(--color-on-surface-variant);">${guestInquiries.length}</span>`}
              </button>
            </div>
          `;
        })()}

        ${deletedBannerHtml}
        ${activeTopTab === 'members' ? `${filterBarHtml}${tableHtml}` : renderGuestInquiriesPanel(lang)}
      </div>

      <div id="ad05-drawer-container">${activeTopTab === 'members' ? drawerHtml : ''}</div>
      <div id="ad05-resv-modal-container">${activeTopTab === 'members' ? resvModalHtml : ''}</div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_users'), content);

    // Sync with StateDock if available
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }
  }

  // ── User Detail Drawer Renderer ───────────────────────────────
  function updateDrawerBody() {
    const bodyEl = document.getElementById('ad05-user-drawer-body');
    if (!bodyEl || !selectedDrawerUserId) {
      render();
      return;
    }
    const user = userList.find(u => u.id === selectedDrawerUserId);
    if (!user) {
      render();
      return;
    }
    const currentScrollTop = bodyEl.scrollTop;
    bodyEl.innerHTML = renderUserDrawerBodyContent(user);
    bodyEl.scrollTop = currentScrollTop;
  }

  function renderUserDrawer(userId) {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === userId);
    if (!user) return '';

    const displayName = lang === 'mm' ? (user.name_mm || user.name) : (user.name_en || user.name);
    const rawName = user.name_en || user.name || 'User';
    const initials = rawName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

    const statusBadge = renderUserStatusBadge(user.status, lang);

    return `
      <div id="ad05-user-drawer-overlay" class="ad05-drawer-overlay" onclick="ScreenAD05.closeDrawer(event)">
        <div class="ad05-drawer-panel" onclick="event.stopPropagation()">
          <!-- Drawer Header (Refined Hero) -->
          <div style="padding:16px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; justify-content:space-between; background:var(--color-surface); box-shadow:0 1px 3px rgba(19,21,70,0.03);">
            <div style="display:flex; align-items:center; gap:12px; min-width:0;">
              <div style="width:40px; height:40px; border-radius:50%; background:var(--color-primary); color:#ffffff; font-family:'Outfit',sans-serif; font-weight:700; font-size:14px; display:flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:0 2px 6px rgba(19,21,70,0.15);">
                ${initials}
              </div>
              <div style="min-width:0;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span style="font-size:17px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${displayName}</span>
                  <span style="font-family:monospace; font-size:11px; font-weight:600; padding:1px 6px; border-radius:5px; background:var(--color-surface-container); color:var(--color-outline);">${user.id}</span>
                  ${statusBadge}
                </div>
              </div>
            </div>
            <button aria-label="Close Drawer" onclick="ScreenAD05.closeDrawer()" style="width:34px; height:34px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-outline); display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.15s ease; flex-shrink:0;">
              ${getIcon('x', 18)}
            </button>
          </div>

          <!-- Drawer Body (Scrollable) -->
          <div id="ad05-user-drawer-body" style="flex:1; overflow-y:auto; padding:18px 24px; display:flex; flex-direction:column; gap:16px;">
            ${renderUserDrawerBodyContent(user)}
          </div>

          <!-- Drawer Footer -->
          <div style="padding:12px 24px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface); display:flex; justify-content:flex-end;">
            <button class="ad05-action-btn" onclick="ScreenAD05.closeDrawer()" style="padding:7px 18px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); font-size:12.5px; font-weight:600; cursor:pointer;">
              ${lang === 'mm' ? 'ပိတ်မည်' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderUserDrawerBodyContent(user) {
    const lang = I18n.getLang();
    const summary = getUserReservationSummary(user.id);
    const consents = getUserConsents(user);
    const allResvs = getUserReservations(user.id);
    const userAuditLogs = getUserAuditLogs(user);

    // Apply drawer history filters
    let filteredResvs = [...allResvs];
    if (drawerHistoryFilters.status !== 'ALL') {
      filteredResvs = filteredResvs.filter(r => r.status === drawerHistoryFilters.status);
    }
    if (drawerHistoryFilters.shop !== 'ALL') {
      filteredResvs = filteredResvs.filter(r => r.shopId === drawerHistoryFilters.shop);
    }
    if (drawerHistoryFilters.from) {
      filteredResvs = filteredResvs.filter(r => r.date >= drawerHistoryFilters.from);
    }
    if (drawerHistoryFilters.to) {
      filteredResvs = filteredResvs.filter(r => r.date <= drawerHistoryFilters.to);
    }

    const totalHistoryResvs = filteredResvs.length;
    const historyTotalPages = Math.max(1, Math.ceil(totalHistoryResvs / DRAWER_HISTORY_PAGE_SIZE));
    if (drawerHistoryPage > historyTotalPages) drawerHistoryPage = historyTotalPages;
    const pagedResvs = filteredResvs.slice(
      (drawerHistoryPage - 1) * DRAWER_HISTORY_PAGE_SIZE,
      drawerHistoryPage * DRAWER_HISTORY_PAGE_SIZE
    );

    const isEmailUnmasked = unmaskedUserIds.has(user.id);
    const isSSO = user.auth_provider === 'google' || user.auth_provider === 'facebook';
    const hasHighNoShows = summary.noShows >= 3;

    return `
      <!-- 1. Compact Action Toolbar (BD §3.32: 5 Actions with Lifecycle Guards) -->
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <!-- Suspend Button (Active only) -->
        ${user.status === 'active' ? `
          <button class="ad05-action-btn" onclick="ScreenAD05.promptSuspend('${user.id}')" style="padding:6px 12px; border-radius:7px; border:1px solid #fcd34d; background:#fffbeb; color:#92400e; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('alertCircle', 13)} <span>${lang === 'mm' ? 'ရပ်ဆိုင်းရန်' : 'Suspend Account'}</span>
          </button>
        ` : ''}

        <!-- Reactivate Button (Suspended only) -->
        ${user.status === 'suspended' ? `
          <button class="ad05-action-btn" onclick="ScreenAD05.promptReactivate('${user.id}')" style="padding:6px 12px; border-radius:7px; border:1px solid #86efac; background:#f0fdf4; color:#166534; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('check', 13)} <span>${lang === 'mm' ? 'ပြန်ဖွင့်ရန်' : 'Reactivate Account'}</span>
          </button>
        ` : ''}

        <!-- Password Reset Email Button (Non-deleted, SSO Guarded) -->
        ${user.status !== 'deleted' ? `
          <button class="ad05-action-btn" ${isSSO ? 'disabled' : ''} onclick="ScreenAD05.promptPasswordReset('${user.id}')" title="${isSSO ? 'SSO users (Google/Facebook) must reset password via their provider' : 'Send password reset link (MAIL-02)'}" style="padding:6px 12px; border-radius:7px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:${isSSO ? 'var(--color-outline)' : 'var(--color-primary)'}; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; cursor:${isSSO ? 'not-allowed' : 'pointer'}; opacity:${isSSO ? '0.5' : '1'};">
            ${getIcon('lock', 13)} <span>${lang === 'mm' ? 'စကားဝှက် ပို့ရန်' : 'Reset Password'}</span>
          </button>
        ` : ''}

        <!-- Force Logout Button (Non-deleted) -->
        ${user.status !== 'deleted' ? `
          <button class="ad05-action-btn" onclick="ScreenAD05.promptForceLogout('${user.id}')" style="padding:6px 12px; border-radius:7px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('logOut', 13)} <span>${lang === 'mm' ? 'ထွက်ခွာစေရန်' : 'Force Logout'}</span>
          </button>
        ` : ''}

        <!-- Delete Button (Non-deleted only, pushed right) -->
        ${user.status !== 'deleted' ? `
          <button class="ad05-action-btn" onclick="ScreenAD05.promptDelete('${user.id}')" style="padding:6px 12px; border-radius:7px; border:1px solid #fecaca; background:#fef2f2; color:#b91c1c; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-left:auto;">
            ${getIcon('trash', 13)} <span>${lang === 'mm' ? 'ဖျက်ရန်' : 'Delete'}</span>
          </button>
        ` : ''}
      </div>

      <!-- 2. Merged Profile Overview & Legal Consents Metadata Card (BD §3.32 & DD §項目9) -->
      <div style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:12px; padding:14px 16px; box-shadow:0 1px 3px rgba(19,21,70,0.03); display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="font-size:11.5px; font-weight:700; font-family:'Outfit',sans-serif; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-primary); display:flex; align-items:center; gap:6px;">
            ${getIcon('user', 13)} ${lang === 'mm' ? 'အသုံးပြုသူ အချက်အလက်' : 'User Information'}
          </div>
          <div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:600; color:var(--color-on-surface-variant); background:var(--color-surface-container); padding:2px 8px; border-radius:9999px;">
            ${getIcon('shield', 12)} Terms v${consents.terms_version} (${lang === 'mm' ? 'သဘောတူပြီး' : 'Agreed'}: ${consents.terms_agreed_at.split('T')[0]})
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:10px 14px; font-size:12.5px;">
          <!-- 1. Masked Email with PDPA eye toggle -->
          <div>
            <div style="font-size:11px; color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'အီးမေးလ် (PDPA)' : 'Email (PDPA)'}:</div>
            <div style="display:flex; align-items:center; gap:5px; margin-top:2px;">
              <span style="font-family:monospace; font-size:12px; font-weight:600; color:var(--color-on-surface);">
                ${isEmailUnmasked ? user.email : getMaskedEmailString(user.email)}
              </span>
              <button onclick="ScreenAD05.toggleEmailUnmask('${user.id}', event)" title="Toggle PDPA Mask" style="background:none; border:none; cursor:pointer; color:var(--color-primary); display:inline-flex; padding:2px;">
                ${getIcon(isEmailUnmasked ? 'eyeOff' : 'eye', 13)}
              </button>
            </div>
          </div>

          <!-- 2. Phone Number -->
          <div>
            <div style="font-size:11px; color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'ဖုန်း' : 'Phone'}:</div>
            <div style="margin-top:2px; font-family:'Inter',sans-serif; font-weight:500; color:var(--color-on-surface); font-size:12px;">${user.phone || '-'}</div>
          </div>

          <!-- 3. Auth Provider -->
          <div>
            <div style="font-size:11px; color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'ဝင်ရောက်နည်း' : 'Provider'}:</div>
            <div style="display:flex; align-items:center; gap:5px; margin-top:2px;">
              ${getProviderIcon(user.auth_provider)}
              <span style="font-weight:600; color:var(--color-on-surface); font-size:12px;">${getProviderLabel(user.auth_provider)}</span>
            </div>
          </div>

          <!-- 4. Registration Date -->
          <div>
            <div style="font-size:11px; color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'မှတ်ပုံတင်ရက်' : 'Registered'}:</div>
            <div style="margin-top:2px; color:var(--color-outline); font-size:12px;">${user.registeredAt}</div>
          </div>

          <!-- 5. Last Login -->
          <div>
            <div style="font-size:11px; color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'နောက်ဆုံးဝင်ရောက်' : 'Last Login'}:</div>
            <div style="margin-top:2px; color:var(--color-on-surface); font-size:12px; font-weight:500;">${user.lastLogin || '-'}</div>
          </div>
        </div>
      </div>

      <!-- 3. Reservation Summary KPI Cards (BD §3.32 L1640: 総数 / 確定 / キャンセル / ノーショウ) -->
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:10px;">
        <!-- Total -->
        <div style="padding:12px 14px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-top:3px solid var(--color-primary); border-radius:10px; box-shadow:0 1px 3px rgba(19,21,70,0.03);">
          <div style="font-size:11px; font-weight:600; color:var(--color-outline); text-transform:uppercase; letter-spacing:0.04em;">${lang === 'mm' ? 'စုစုပေါင်း' : 'Total'}</div>
          <div style="font-size:22px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-primary); margin-top:3px;">${summary.total}</div>
        </div>

        <!-- Confirmed (Subtle Deep Green Accent, No Neon) -->
        <div style="padding:12px 14px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-top:3px solid #16a34a; border-radius:10px; box-shadow:0 1px 3px rgba(19,21,70,0.03);">
          <div style="font-size:11px; font-weight:600; color:#166534; text-transform:uppercase; letter-spacing:0.04em; display:flex; align-items:center; gap:5px;">
            <span style="width:6px; height:6px; border-radius:50%; background:#16a34a; display:inline-block;"></span>
            ${lang === 'mm' ? 'အတည်ပြုပြီး' : 'Confirmed'}
          </div>
          <div style="font-size:22px; font-weight:700; font-family:'Outfit',sans-serif; color:#15803d; margin-top:3px;">${summary.confirmed}</div>
        </div>

        <!-- Cancelled -->
        <div style="padding:12px 14px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-top:3px solid var(--color-outline); border-radius:10px; box-shadow:0 1px 3px rgba(19,21,70,0.03);">
          <div style="font-size:11px; font-weight:600; color:var(--color-outline); text-transform:uppercase; letter-spacing:0.04em;">${lang === 'mm' ? 'ပယ်ဖျက်' : 'Cancelled'}</div>
          <div style="font-size:22px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface-variant); margin-top:3px;">${summary.cancelled}</div>
        </div>

        <!-- No-Shows -->
        <div style="padding:12px 14px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-top:3px solid ${hasHighNoShows ? 'var(--color-error)' : '#d97706'}; border-radius:10px; box-shadow:0 1px 3px rgba(19,21,70,0.03);">
          <div style="font-size:11px; font-weight:700; color:${hasHighNoShows ? 'var(--color-error)' : '#b45309'}; text-transform:uppercase; letter-spacing:0.04em; display:flex; align-items:center; justify-content:space-between;">
            <span>${lang === 'mm' ? 'မလာရောက်မှု' : 'No-Shows'}</span>
            <span style="font-size:10px; font-weight:600; opacity:0.85; background:${hasHighNoShows ? '#fee2e2' : '#fef3c7'}; padding:1px 5px; border-radius:4px;">90d: ${summary.noShows90d}</span>
          </div>
          <div style="font-size:22px; font-weight:700; font-family:'Outfit',sans-serif; color:${hasHighNoShows ? 'var(--color-error)' : '#b45309'}; margin-top:3px;">${summary.noShows}</div>
        </div>
      </div>

      <!-- 4. User Detail Segmented Tabs (BD §3.32: 予約履歴 / 操作ログ) -->
      <div style="border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; justify-content:space-between; margin-top:2px;">
        <div style="display:flex; align-items:center; gap:4px;">
          <button class="ad05-drawer-tab ${drawerActiveTab === 'reservations' ? 'active' : ''}" onclick="ScreenAD05.setDrawerActiveTab('reservations')" style="padding:9px 16px; border:none; background:none; cursor:pointer; font-size:13px; font-weight:700; font-family:'Outfit',sans-serif; display:inline-flex; align-items:center; gap:8px; border-bottom:2px solid ${drawerActiveTab === 'reservations' ? 'var(--color-primary)' : 'transparent'}; color:${drawerActiveTab === 'reservations' ? 'var(--color-primary)' : 'var(--color-outline)'};">
            ${getIcon('calendar', 14)}
            <span>${lang === 'mm' ? 'ဘွတ်ကင်မှတ်တမ်း' : 'Reservation History'}</span>
            <span style="font-size:11px; padding:1px 6px; border-radius:9999px; background:${drawerActiveTab === 'reservations' ? 'var(--color-primary-container)' : 'var(--color-surface-container)'}; color:${drawerActiveTab === 'reservations' ? 'var(--color-on-primary)' : 'var(--color-outline)'}; font-weight:600;">
              ${allResvs.length}
            </span>
          </button>
          <button class="ad05-drawer-tab ${drawerActiveTab === 'operation_logs' ? 'active' : ''}" onclick="ScreenAD05.setDrawerActiveTab('operation_logs')" style="padding:9px 16px; border:none; background:none; cursor:pointer; font-size:13px; font-weight:700; font-family:'Outfit',sans-serif; display:inline-flex; align-items:center; gap:8px; border-bottom:2px solid ${drawerActiveTab === 'operation_logs' ? 'var(--color-primary)' : 'transparent'}; color:${drawerActiveTab === 'operation_logs' ? 'var(--color-primary)' : 'var(--color-outline)'};">
            ${getIcon('clipboard', 14)}
            <span>${lang === 'mm' ? 'လုပ်ဆောင်ချက်မှတ်တမ်း' : 'Operation Logs'}</span>
            <span style="font-size:11px; padding:1px 6px; border-radius:9999px; background:${drawerActiveTab === 'operation_logs' ? 'var(--color-primary-container)' : 'var(--color-surface-container)'}; color:${drawerActiveTab === 'operation_logs' ? 'var(--color-on-primary)' : 'var(--color-outline)'}; font-weight:600;">
              ${userAuditLogs.length}
            </span>
          </button>
        </div>

        ${drawerActiveTab === 'operation_logs' ? `
          <a href="#/admin/audit-log?user_id=${user.id}" onclick="ScreenAD05.closeDrawer()" class="ad05-deep-link-btn" style="font-size:11.5px; font-weight:700; color:var(--color-primary); text-decoration:none; display:inline-flex; align-items:center; gap:5px; background:var(--color-surface); padding:5px 12px; border-radius:9999px; border:1px solid var(--color-outline-variant);">
            ${getIcon('externalLink', 12)}
            <span>${lang === 'mm' ? 'စနစ်မှတ်တမ်း အားလုံးကြည့်ရန် →' : 'View all logs →'}</span>
          </a>
        ` : ''}
      </div>

      ${drawerActiveTab === 'reservations' ? `
        <!-- Tab 1: User Reservation History List (Filterable Read-Only, BD §3.32) -->
        <div style="display:flex; flex-direction:column; gap:10px;">
          <!-- Inline Filters for History List (BD §3.32: 期間 / ステータス / 店舗) -->
          <div style="padding:8px 12px; background:var(--color-bg); border:1px solid var(--color-outline-variant); border-radius:8px; display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:12px;">
            ${Components.customSelect({
              id: 'ad05-drawer-status-filter',
              value: (drawerHistoryFilters && drawerHistoryFilters.status) || 'ALL',
              size: 'xs',
              options: [
                { value: 'ALL', label: lang === 'mm' ? 'အခြေအနေ အားလုံး' : 'All Statuses' },
                { value: 'confirmed', label: 'Confirmed' },
                { value: 'completed', label: 'Completed' },
                { value: 'pending', label: 'Pending' },
                { value: 'cancelled', label: 'Cancelled' },
                { value: 'no_show', label: 'No-Show' }
              ],
              onChange: "ScreenAD05.setDrawerHistoryFilter('status', value)"
            })}

            ${Components.customSelect({
              id: 'ad05-drawer-shop-filter',
              value: (drawerHistoryFilters && drawerHistoryFilters.shop) || 'ALL',
              size: 'xs',
              options: [
                { value: 'ALL', label: lang === 'mm' ? 'ဆိုင် အားလုံး' : 'All Shops' },
                { value: 'r1', label: 'The Glass Pavilion' },
                { value: 'r2', label: 'Golden Mandalay' },
                { value: 'r3', label: 'Sakura Garden' },
                { value: 'r4', label: 'Spice Route' },
                { value: 'r5', label: 'Lakeview Terrace' }
              ],
              onChange: "ScreenAD05.setDrawerHistoryFilter('shop', value)"
            })}

            <div style="display:inline-flex; align-items:center; gap:4px; flex-wrap:wrap;">
              <span style="font-size:11px; color:var(--color-outline);">${lang === 'mm' ? 'ကာလ:' : 'Date:'}</span>
              <div style="width:125px;">
                ${Components.datePicker({
                  id: 'ad05-drawer-date-from',
                  name: 'drawerDateFrom',
                  value: drawerHistoryFilters.from || '',
                  max: drawerHistoryFilters.to || '',
                  presetType: 'reservation',
                  placeholder: lang === 'mm' ? 'စတင်' : 'From',
                  className: 'ez-datepicker-sm',
                  onChange: 'ScreenAD05.onDrawerDateFromChange(value)'
                })}
              </div>
              <span style="font-size:11px; color:var(--color-outline);">~</span>
              <div style="width:125px;">
                ${Components.datePicker({
                  id: 'ad05-drawer-date-to',
                  name: 'drawerDateTo',
                  value: drawerHistoryFilters.to || '',
                  min: drawerHistoryFilters.from || '',
                  presetType: 'reservation',
                  placeholder: lang === 'mm' ? 'ပြီးဆုံး' : 'To',
                  className: 'ez-datepicker-sm',
                  onChange: 'ScreenAD05.onDrawerDateToChange(value)'
                })}
              </div>
            </div>

            ${(drawerHistoryFilters.status !== 'ALL' || drawerHistoryFilters.shop !== 'ALL' || drawerHistoryFilters.from || drawerHistoryFilters.to) ? `
              <button type="button" class="ad05-action-btn" onclick="ScreenAD05.resetDrawerHistoryFilters()" style="height:26px; padding:0 8px; border-radius:6px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-outline); font-size:11px; cursor:pointer; display:inline-flex; align-items:center; gap:3px;">
                ${getIcon('refresh', 11)} ${lang === 'mm' ? 'ရှင်းလင်း' : 'Reset'}
              </button>
            ` : ''}
          </div>

          <!-- History Table -->
          <div style="border:1px solid var(--color-outline-variant); border-radius:8px; overflow:hidden;">
            <table style="width:100%; border-collapse:collapse; font-size:12px;">
              <thead>
                <tr style="background:var(--color-bg); border-bottom:1px solid var(--color-outline-variant); text-align:left; color:var(--color-on-surface-variant);">
                  <th style="padding:10px 12px;">Resv ID</th>
                  <th style="padding:10px 12px;">Shop</th>
                  <th style="padding:10px 12px;">Date / Time</th>
                  <th style="padding:10px 12px; text-align:center;">Guests</th>
                  <th style="padding:10px 12px;">Status</th>
                  <th style="padding:10px 12px;">Source</th>
                </tr>
              </thead>
              <tbody>
                ${totalHistoryResvs === 0 ? `
                  <tr><td colspan="6" style="padding:24px; text-align:center; color:var(--color-outline);">No reservations matching filter criteria.</td></tr>
                ` : pagedResvs.map(r => `
                  <tr style="border-bottom:1px solid var(--color-surface-container); cursor:pointer; transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container-low)'" onmouseout="this.style.background='transparent'" onclick="ScreenAD05.openReservationModal('${r.id}')">
                    <td style="padding:10px 12px; font-family:'Outfit',sans-serif; font-weight:700; color:var(--color-primary);">${r.id}</td>
                    <td style="padding:10px 12px; font-weight:600; color:var(--color-on-surface);">${lang === 'mm' ? (r.shopName_mm || r.shopName) : r.shopName}</td>
                    <td style="padding:10px 12px; color:var(--color-outline); font-family:'Inter',sans-serif;">${r.date} ${r.time}</td>
                    <td style="padding:10px 12px; text-align:center; font-weight:600;">${r.guests}p</td>
                    <td style="padding:10px 12px;">
                      ${renderResvStatusBadge(r.status, lang)}
                    </td>
                    <td style="padding:10px 12px; color:var(--color-outline); font-size:11.5px;">${r.source}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Cursor Pagination Bar for Drawer History List (BD §3.32) -->
          ${totalHistoryResvs > 0 ? `
            <div style="display:flex; align-items:center; justify-content:space-between; padding:8px 12px; background:var(--color-bg); border:1px solid var(--color-outline-variant); border-top:none; border-radius:0 0 8px 8px; font-size:11.5px; color:var(--color-outline); font-family:'Inter',sans-serif;">
              <div>
                ${lang === 'mm' ? 'ပြသနေသည်' : 'Showing'} <strong>${pagedResvs.length}</strong> / ${totalHistoryResvs} ${lang === 'mm' ? 'ခု' : 'items'}
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <button type="button" class="ad05-action-btn" ${drawerHistoryPage <= 1 ? 'disabled' : ''} onclick="ScreenAD05.setDrawerHistoryPage(${drawerHistoryPage - 1})" style="height:26px; padding:0 8px; border-radius:6px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:${drawerHistoryPage <= 1 ? 'var(--color-outline)' : 'var(--color-primary)'}; font-size:11px; cursor:${drawerHistoryPage <= 1 ? 'not-allowed' : 'pointer'}; opacity:${drawerHistoryPage <= 1 ? '0.5' : '1'}; display:inline-flex; align-items:center; gap:3px;">
                  ${getIcon('chevronLeft', 12)} ${lang === 'mm' ? 'ယခင်' : 'Prev'}
                </button>
                <span style="font-weight:600; color:var(--color-on-surface); font-size:11px;">${lang === 'mm' ? `စာမျက်နှာ ${drawerHistoryPage} / ${historyTotalPages}` : `Page ${drawerHistoryPage} / ${historyTotalPages}`}</span>
                <button type="button" class="ad05-action-btn" ${drawerHistoryPage >= historyTotalPages ? 'disabled' : ''} onclick="ScreenAD05.setDrawerHistoryPage(${drawerHistoryPage + 1})" style="height:26px; padding:0 8px; border-radius:6px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:${drawerHistoryPage >= historyTotalPages ? 'var(--color-outline)' : 'var(--color-primary)'}; font-size:11px; cursor:${drawerHistoryPage >= historyTotalPages ? 'not-allowed' : 'pointer'}; opacity:${drawerHistoryPage >= historyTotalPages ? '0.5' : '1'}; display:inline-flex; align-items:center; gap:3px;">
                  ${lang === 'mm' ? 'ရှေ့သို့' : 'Next'} ${getIcon('chevronRight', 12)}
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      ` : `
        <!-- Tab 2: Operation Logs Content (BD §3.32) -->
        <div style="display:flex; flex-direction:column; gap:10px;">
          <!-- Operation Logs Data Table (5 BD Columns: 重要度バッジ / 日時 / 操作 / 操作者 / 店舗) -->
          <div style="border:1px solid var(--color-outline-variant); border-radius:8px; overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; font-size:12px; min-width:620px;">
              <thead>
                <tr style="background:var(--color-bg); border-bottom:1px solid var(--color-outline-variant); text-align:left; color:var(--color-on-surface-variant);">
                  <th style="padding:10px 12px; width:85px; white-space:nowrap;">${lang === 'mm' ? 'အရေးပါမှု' : 'Severity'}</th>
                  <th style="padding:10px 12px; width:140px; white-space:nowrap;">${lang === 'mm' ? 'ရက်စွဲ/အချိန်' : 'Timestamp'}</th>
                  <th style="padding:10px 12px; min-width:180px;">${lang === 'mm' ? 'လုပ်ဆောင်ချက်' : 'Action'}</th>
                  <th style="padding:10px 12px; width:130px; white-space:nowrap;">${lang === 'mm' ? 'လုပ်ဆောင်သူ' : 'Actor'}</th>
                  <th style="padding:10px 12px; width:120px; white-space:nowrap;">${lang === 'mm' ? 'ဆိုင်' : 'Shop'}</th>
                </tr>
              </thead>
              <tbody>
                ${userAuditLogs.length === 0 ? `
                  <tr><td colspan="5" style="padding:28px; text-align:center; color:var(--color-outline);">No recent operation logs found within the last 90 days.</td></tr>
                ` : userAuditLogs.map(l => `
                  <tr style="border-bottom:1px solid var(--color-surface-container); transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container-low)'" onmouseout="this.style.background='transparent'">
                    <!-- Col 1: 重要度バッジ -->
                    <td style="padding:10px 12px; white-space:nowrap;">
                      ${renderSeverityBadge(l.severity, lang)}
                    </td>
                    <!-- Col 2: 日時 -->
                    <td style="padding:10px 12px; font-family:'Inter',sans-serif; color:var(--color-outline); white-space:nowrap;">
                      ${l.timestamp}
                    </td>
                    <!-- Col 3: 操作 -->
                    <td style="padding:10px 12px; word-break:break-word;">
                      <div style="font-weight:600; color:var(--color-on-surface); font-family:'Outfit',sans-serif;">${formatActionLabel(l.action, lang)}</div>
                      <div style="font-size:11px; color:var(--color-outline); margin-top:2px; font-family:'Inter',sans-serif; line-height:1.4;">${l.details}</div>
                    </td>
                    <!-- Col 4: 操作者 -->
                    <td style="padding:10px 12px; color:var(--color-on-surface); font-size:12px; white-space:nowrap;">
                      <div style="display:flex; align-items:center; gap:6px;">
                        <span style="color:var(--color-outline); display:flex;" aria-hidden="true">
                          ${getIcon(l.actor_type === 'user' ? 'user' : l.actor_type === 'operator' ? 'shield' : l.actor_type === 'shop_staff' ? 'store' : 'clipboard', 13)}
                        </span>
                        <span style="font-weight:500;">${formatActorLabel(l.actor_name, l.actor_type, user, lang)}</span>
                      </div>
                    </td>
                    <!-- Col 5: 店舗 -->
                    <td style="padding:10px 12px; color:var(--color-on-surface-variant); font-size:12px; white-space:nowrap;">
                      ${l.shop_name}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;
  }

  // ── Single Reservation Detail 10-Item Snapshot Modal (Review Issue No.41) ──
  function renderSingleReservationModal(resvId) {
    const lang = I18n.getLang();
    let resv = null;
    for (const u of userList) {
      const found = getUserReservations(u.id).find(r => r.id === resvId);
      if (found) { resv = found; break; }
    }
    if (!resv) return '';

    const activityCount = (resv.timeline?.length || 0) + (resv.notifications?.length || 0);

    return `
      <div id="ad05-resv-modal-overlay" style="position:fixed; inset:0; z-index:9500; background:rgba(19,21,70,0.55); backdrop-filter:blur(10px); display:flex; align-items:center; justify-content:center; padding:16px;" onclick="ScreenAD05.closeReservationModal(event)">
        <div style="background:var(--color-surface); border-radius:14px; border:1px solid var(--color-outline-variant); box-shadow:0 16px 40px rgba(19,21,70,0.2); width:100%; max-width:640px; max-height:90vh; display:flex; flex-direction:column; overflow:hidden;" onclick="event.stopPropagation()">
          
          <!-- Modal Header -->
          <div style="padding:16px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; justify-content:space-between; background:var(--color-surface); gap:12px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0;">
              <span style="font-size:16px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface); white-space:nowrap;">
                ${lang === 'mm' ? 'ဘွတ်ကင်အသေးစိတ်' : 'Reservation Detail'}:
              </span>
              <span style="font-size:16px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-primary); white-space:nowrap;">
                ${resv.id}
              </span>
              ${renderResvStatusBadge(resv.status, lang)}
            </div>
            <button aria-label="Close Modal" onclick="ScreenAD05.closeReservationModal()" style="width:32px; height:32px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-outline); display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;">
              ${getIcon('x', 16)}
            </button>
          </div>

          <!-- 2-Tab Navigation Bar -->
          <div style="display:flex; border-bottom:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); padding:0 24px; gap:8px;">
            <button type="button" onclick="ScreenAD05.switchResvModalTab('details')" style="padding:12px 16px; font-size:13px; font-weight:700; font-family:'Inter',sans-serif; background:none; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; border-bottom:2px solid ${resvModalTab === 'details' ? 'var(--color-primary)' : 'transparent'}; color:${resvModalTab === 'details' ? 'var(--color-primary)' : 'var(--color-outline)'}; transition:all 0.15s ease;">
              ${getIcon('fileText', 14)}
              <span>${lang === 'mm' ? 'ဘွတ်ကင်အချက်အလက်' : 'Booking Details'}</span>
            </button>
            <button type="button" onclick="ScreenAD05.switchResvModalTab('history')" style="padding:12px 16px; font-size:13px; font-weight:700; font-family:'Inter',sans-serif; background:none; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; border-bottom:2px solid ${resvModalTab === 'history' ? 'var(--color-primary)' : 'transparent'}; color:${resvModalTab === 'history' ? 'var(--color-primary)' : 'var(--color-outline)'}; transition:all 0.15s ease;">
              ${getIcon('clock', 14)}
              <span>${lang === 'mm' ? 'မှတ်တမ်းနှင့် အသိပေးချက်' : 'Activity & History'}</span>
              <span style="font-size:11px; font-weight:700; padding:1px 6px; border-radius:9999px; background:${resvModalTab === 'history' ? 'var(--color-primary)' : 'var(--color-surface-container-high)'}; color:${resvModalTab === 'history' ? 'var(--color-on-primary)' : 'var(--color-outline)'};">
                ${activityCount}
              </span>
            </button>
          </div>

          <!-- Modal Body: Single Unified Panel (No nested card boxes!) -->
          <div style="flex:1; overflow-y:auto; padding:24px; font-size:13px; font-family:'Inter',sans-serif; background:var(--color-surface);">
            ${resvModalTab === 'details' ? `
              <!-- TAB 1: BOOKING DETAILS (Unified Clean Panel) -->
              <div style="display:flex; flex-direction:column; gap:18px;">
                
                <!-- 1. Shop Header Block -->
                <div>
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
                    <div>
                      <div style="font-size:11px; font-weight:700; color:var(--color-outline); letter-spacing:0.05em; text-transform:uppercase;">
                        ${lang === 'mm' ? 'ဆိုင် အချက်အလက်' : 'Shop Information'}
                      </div>
                      <div style="font-size:16px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface); margin-top:3px;">
                        <a href="#/admin/shop-management" onclick="ScreenAD05.closeReservationModal(); ScreenAD05.closeDrawer(); if (window.ScreenAD04 && typeof window.ScreenAD04.selectShop === 'function') window.ScreenAD04.selectShop('${resv.shopId}');" style="color:var(--color-primary); text-decoration:none;" title="${lang === 'mm' ? 'AD-04 ဆိုင်အသေးစိတ်သို့ သွားမည်' : 'Go to AD-04 Shop Detail'}">
                          ${lang === 'mm' ? (resv.shopName_mm || resv.shopName) : resv.shopName}
                        </a>
                      </div>
                    </div>
                    <a href="#/admin/shop-management" onclick="ScreenAD05.closeReservationModal(); ScreenAD05.closeDrawer(); if (window.ScreenAD04 && typeof window.ScreenAD04.selectShop === 'function') window.ScreenAD04.selectShop('${resv.shopId}');" style="font-size:12px; font-weight:600; color:var(--color-primary); display:inline-flex; align-items:center; gap:4px; text-decoration:underline;">
                      ${getIcon('externalLink', 13)} ${lang === 'mm' ? 'ဆိုင်အသေးစိတ် ကြည့်ရန်' : 'View Shop Details'}
                    </a>
                  </div>
                  <div style="margin-top:6px; display:flex; flex-direction:column; gap:4px; font-size:12.5px;">
                    <div style="color:var(--color-outline); line-height:1.4;">
                      ${resv.shopAddress}
                    </div>
                    <div style="display:inline-flex; align-items:center; gap:6px; margin-top:2px;">
                      <span style="color:var(--color-outline); display:flex; align-items:center;">${getIcon('phone', 13)}</span>
                      <span style="color:var(--color-outline);">${lang === 'mm' ? 'ဖုန်း' : 'Phone'}:</span>
                      <a href="tel:${resv.shopPhone ? resv.shopPhone.replace(/[\s\(\)\-]/g, '') : ''}" style="color:var(--color-primary); font-weight:600; text-decoration:none; white-space:nowrap; font-family:'Inter',sans-serif;" title="${lang === 'mm' ? 'ဖုန်းခေါ်ဆိုရန် နှိပ်ပါ' : 'Click to call'}">
                        ${resv.shopPhone}
                      </a>
                    </div>
                  </div>
                </div>

                <div style="height:1px; background:var(--color-outline-variant);"></div>

                <!-- 2. Schedule & Seating (Responsive Grid) -->
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:18px;">
                  <div>
                    <div style="font-size:11px; font-weight:700; color:var(--color-outline); letter-spacing:0.05em; text-transform:uppercase;">
                      ${lang === 'mm' ? 'ရက်စွဲ၊ အချိန်နှင့် ဧည့်သည်ဦးရေ' : 'Visit Schedule & Guests'}
                    </div>
                    <div style="font-size:14px; font-weight:700; color:var(--color-on-surface); margin-top:3px;">
                      ${resv.date} ${resv.time} <span style="font-size:12px; font-weight:500; color:var(--color-outline);">(${resv.durationMinutes} mins)</span>
                    </div>
                    <div style="font-size:12.5px; color:var(--color-outline); margin-top:2px;">
                      <strong style="color:var(--color-on-surface);">${resv.guests}</strong> Guests · <span style="font-size:12px;">Tag: ${resv.seatTag}</span>
                    </div>
                  </div>

                  <div>
                    <div style="font-size:11px; font-weight:700; color:var(--color-outline); letter-spacing:0.05em; text-transform:uppercase;">
                      ${lang === 'mm' ? 'သတ်မှတ် စားပွဲ' : 'Assigned Table'}
                    </div>
                    <div style="font-size:14px; font-weight:700; color:var(--color-on-surface); margin-top:3px;">
                      ${resv.table || (lang === 'mm' ? 'သတ်မှတ်ထားခြင်း မရှိသေးပါ' : 'Not Assigned')}
                    </div>
                    <div style="font-size:12px; color:var(--color-outline); margin-top:2px;">
                      ${resv.table ? (lang === 'mm' ? 'စားပွဲနေရာ ချထားပြီး' : 'Table confirmed by shop') : (lang === 'mm' ? 'ဆိုင်မှ နေရာမချရသေးပါ' : 'Pending table assignment')}
                    </div>
                  </div>
                </div>

                <!-- 3. Course & Price removed per r262 AD-05 design alignment -->

                <!-- 4. Notes / Cancellation Reason -->
                ${resv.cancelReason ? `
                  <div style="padding:12px 14px; background:var(--color-error-container); border-radius:8px; border-left:3px solid var(--color-error);">
                    <div style="font-size:11.5px; font-weight:700; color:var(--color-error); text-transform:uppercase;">
                      ${lang === 'mm' ? 'ပယ်ဖျက်မှု အကြောင်းရင်း' : 'Cancellation Details'}
                    </div>
                    <div style="color:var(--color-error); font-weight:600; margin-top:2px; font-size:13px;">
                      ${resv.cancelReason}
                    </div>
                  </div>
                ` : `
                  <div style="height:1px; background:var(--color-outline-variant);"></div>
                  <div>
                    <div style="font-size:11px; font-weight:700; color:var(--color-outline); letter-spacing:0.05em; text-transform:uppercase;">
                      ${lang === 'mm' ? 'အထူးတောင်းဆိုချက် / မှတ်ချက်' : 'Special Requests & Notes'}
                    </div>
                    <div style="margin-top:4px; color:var(--color-on-surface); line-height:1.5;">
                      ${resv.notes || (lang === 'mm' ? 'မရှိပါ' : 'None')}
                    </div>
                  </div>
                `}
              </div>
            ` : `
              <!-- TAB 2: ACTIVITY & HISTORY (Stacked Clean Sections) -->
              <div style="display:flex; flex-direction:column; gap:20px;">
                
                <!-- Status Change Timeline -->
                <div>
                  <div style="font-size:11px; font-weight:700; color:var(--color-outline); letter-spacing:0.05em; text-transform:uppercase; margin-bottom:10px;">
                    ${lang === 'mm' ? 'အခြေအနေ ပြောင်းလဲမှု မှတ်တမ်း' : 'Status Change Timeline'}
                  </div>
                  <div style="display:flex; flex-direction:column;">
                    ${resv.timeline.map((t, idx) => `
                      <div style="display:flex; align-items:center; justify-content:space-between; padding:9px 0; ${idx < resv.timeline.length - 1 ? 'border-bottom:1px solid var(--color-surface-container);' : ''}">
                        <div style="display:flex; align-items:center; gap:10px;">
                          ${renderResvStatusBadge(t.status, lang)}
                          <span style="font-weight:600; color:var(--color-on-surface); font-size:13px;">${t.actor}</span>
                        </div>
                        <span style="color:var(--color-outline); font-size:12px; font-family:'Inter',sans-serif;">${t.time}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>

                <div style="height:1px; background:var(--color-outline-variant);"></div>

                <!-- Sent Notifications Log -->
                <div>
                  <div style="font-size:11px; font-weight:700; color:var(--color-outline); letter-spacing:0.05em; text-transform:uppercase; margin-bottom:10px;">
                    ${lang === 'mm' ? 'ပေးပို့ခဲ့သည့် အသိပေးချက် မှတ်တမ်း' : 'Sent Notifications Log'}
                  </div>
                  <div style="display:flex; flex-direction:column;">
                    ${resv.notifications.map((n, idx) => `
                      <div style="display:flex; align-items:center; justify-content:space-between; padding:9px 0; ${idx < resv.notifications.length - 1 ? 'border-bottom:1px solid var(--color-surface-container);' : ''}">
                        <div style="display:flex; align-items:center; gap:10px;">
                          <span style="font-size:11px; font-weight:700; padding:2px 7px; border-radius:6px; background:var(--color-surface-container-high); color:var(--color-on-surface); text-transform:uppercase;">
                            ${n.channel}
                          </span>
                          <span style="font-weight:600; color:var(--color-on-surface); font-size:13px;">${n.template}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:12px;">
                          <span style="color:var(--color-outline); font-size:12px;">${n.sentAt}</span>
                          <span style="font-size:11px; font-weight:700; color:var(--color-secondary); text-transform:uppercase;">${n.status}</span>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>
            `}
          </div>

          <!-- Modal Footer -->
          <div style="padding:12px 24px; border-top:1px solid var(--color-outline-variant); background:var(--color-surface); display:flex; align-items:center; justify-content:flex-end;">
            <button class="ad05-action-btn" onclick="ScreenAD05.closeReservationModal()" style="padding:8px 20px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface); font-size:13px; font-weight:600; cursor:pointer;">
              ${lang === 'mm' ? 'ပိတ်မည်' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ── Action Dialog Handlers ────────────────────────────────────

  // 1. Account Suspension Dialog (Invariant: Bookings KEPT)
  function promptSuspend(id) {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === id);
    if (!user) return;

    actionTargetUserId = id;
    suspendReasonInput = '';

    const existing = document.getElementById('ad05-action-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad05-action-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ad05-suspend-modal-title');
    overlay.style.cssText = 'position:fixed; inset:0; z-index:9600; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); padding:16px;';
    overlay.innerHTML = `
      <div style="background:var(--color-surface); border-radius:12px; border:1px solid var(--color-outline-variant); box-shadow:0 12px 32px rgba(19,21,70,0.12); width:100%; max-width:480px; overflow:hidden; font-family:'Inter',sans-serif;">
        <div style="padding:20px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:12px;">
          <div style="width:40px; height:40px; border-radius:9999px; background:var(--color-warning-container); color:var(--color-warning); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${getIcon('alertCircle', 20)}
          </div>
          <div>
            <div id="ad05-suspend-modal-title" style="font-size:18px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface);">
              ${lang === 'mm' ? 'အသုံးပြုသူအကောင့် ရပ်ဆိုင်းရန်' : 'Suspend User Account'}
            </div>
            <div style="font-size:12px; color:var(--color-outline);">
              ${lang === 'mm' ? 'စနစ်ထဲသို့ ဝင်ရောက်ခွင့်ကို ချက်ချင်း ရပ်ဆိုင်းပါမည်' : 'User will be immediately logged out and blocked'}
            </div>
          </div>
        </div>

        <div style="padding:20px 24px;">
          <!-- Invariant Warning Banner per BD §3.32.1(2) -->
          <div style="padding:14px; background:var(--color-warning-container); border:1px solid var(--color-warning-container); border-radius:8px; margin-bottom:16px; display:flex; align-items:flex-start; gap:10px;">
            <span style="color:var(--color-warning); display:flex; margin-top:2px;">${getIcon('alertCircle', 18)}</span>
            <div>
              <div style="font-size:13px; font-weight:700; color:var(--color-warning); font-family:'Outfit',sans-serif;">
                ${lang === 'mm' ? 'လက်ရှိဘွတ်ကင်များ ထိန်းသိမ်းခြင်း' : 'Active Bookings Policy'}
              </div>
              <div style="font-size:12px; color:var(--color-on-surface-variant); line-height:1.5; margin-top:2px;">
                ${lang === 'mm'
                  ? `လက်ရှိဘွတ်ကင် <strong>${user.active_bookings}</strong> ခုကို ဆက်လက်ထိန်းသိမ်းမည်။ Login ဝင်ရောက်ခွင့်ကိုသာ ပိတ်ပါမည်။`
                  : `Active bookings (<strong>${user.active_bookings}</strong>) will be kept and honored. Login access is blocked.`}
              </div>
            </div>
          </div>

          <div style="margin-bottom:16px;">
            <label for="ad05-suspend-note" style="display:block; font-size:12px; font-weight:600; letter-spacing:0.05em; color:var(--color-on-surface-variant); text-transform:uppercase; margin-bottom:6px;">
              ${lang === 'mm' ? 'ရပ်ဆိုင်းရသည့် အကြောင်းရင်း (အနည်းဆုံး ၅ လုံး)' : 'Reason for Suspension (Min 5 chars)'} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="ad05-suspend-note" class="form-textarea" placeholder="${lang === 'mm' ? 'အကြောင်းရင်း ထည့်သွင်းပါ...' : 'Enter suspension reason (e.g., Repeated no-shows without notification)...'}" style="width:100%; box-sizing:border-box; height:80px; font-size:13.5px; font-family:'Inter',sans-serif; border-radius:8px; border:1px solid var(--color-outline-variant); padding:10px; background:var(--color-bg); outline:none;" oninput="ScreenAD05.updateSuspendReason(this.value)"></textarea>
          </div>
        </div>

        <div style="padding:16px 24px; border-top:1px solid var(--color-outline-variant); display:flex; gap:10px; justify-content:flex-end; background:var(--color-surface);">
          <button type="button" class="ad05-action-btn" onclick="document.getElementById('ad05-action-modal').remove()" style="font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer;">
            ${lang === 'mm' ? 'ပယ်ဖျက်ရန်' : 'Cancel'}
          </button>
          <button type="button" class="ad05-action-btn" onclick="ScreenAD05.executeSuspend()" style="font-size:13px; font-weight:700; padding:9px 20px; border-radius:8px; background:var(--color-warning); color:var(--color-surface); border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('alertCircle', 15)} ${lang === 'mm' ? 'အကောင့် ရပ်ဆိုင်းမည်' : 'Confirm Suspend'}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => document.getElementById('ad05-suspend-note')?.focus(), 50);
  }

  function updateSuspendReason(val) { suspendReasonInput = val; }

  function executeSuspend() {
    const lang = I18n.getLang();
    if (!suspendReasonInput || suspendReasonInput.trim().length < 5) {
      showToast('error', lang === 'mm' ? 'အကြောင်းရင်း လိုအပ်ပါသည်' : 'Reason Required', lang === 'mm' ? 'အနည်းဆုံး စာလုံး ၅ လုံး ဖြည့်စွက်ပါ' : 'Please provide a valid suspension reason (at least 5 characters).');
      return;
    }
    const user = userList.find(u => u.id === actionTargetUserId);
    if (!user) return;

    user.status = 'suspended';
    user.suspendedAt = new Date().toISOString();
    user.suspendReason = suspendReasonInput.trim();

    // Log operation
    logAudit('suspend_user', 'moderation', user.email, `Account suspended: ${suspendReasonInput.trim()} (Active bookings kept per platform policy)`, user.id, 'critical');

    // Transactional notification dispatch
    showToast('info', lang === 'mm' ? 'အသိပေးချက် ပို့ပြီးပါပြီ' : 'Notification Sent', lang === 'mm' ? 'အကောင့်ရပ်ဆိုင်းကြောင်း အသိပေးချက် ပေးပို့ပြီးပါပြီ' : `Notification dispatched to ${user.email}`);

    document.getElementById('ad05-action-modal')?.remove();
    showToast('success', lang === 'mm' ? 'ရပ်ဆိုင်းပြီးပါပြီ' : 'Account Suspended', lang === 'mm' ? 'အသုံးပြုသူအကောင့်ကို ရပ်ဆိုင်းလိုက်ပါသည်' : 'User account suspended successfully');
    render();
  }

  // 2. Account Reactivation Dialog (Mandatory Reason per BD §3.32.1(4))
  function promptReactivate(id) {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === id);
    if (!user) return;

    actionTargetUserId = id;
    reactivateReasonInput = '';

    const existing = document.getElementById('ad05-action-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad05-action-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText = 'position:fixed; inset:0; z-index:9600; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); padding:16px;';
    overlay.innerHTML = `
      <div style="background:var(--color-surface); border-radius:12px; border:1px solid var(--color-outline-variant); box-shadow:0 12px 32px rgba(19,21,70,0.12); width:100%; max-width:480px; overflow:hidden; font-family:'Inter',sans-serif;">
        <div style="padding:20px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:12px;">
          <div style="width:40px; height:40px; border-radius:9999px; background:var(--color-secondary-container); color:var(--color-secondary); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${getIcon('check', 20)}
          </div>
          <div>
            <div id="ad05-reactivate-note-title" style="font-size:18px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface);">
              ${lang === 'mm' ? 'အကောင့် ပြန်လည်ဖွင့်လှစ်ရန်' : 'Reactivate User Account'}
            </div>
            <div style="font-size:12px; color:var(--color-outline);">
              ${lang === 'mm' ? 'အသုံးပြုသူ စကားဝှက် ပြောင်းလဲခြင်း မရှိဘဲ ပုံမှန်အတိုင်း ပြန်လည်အသုံးပြုနိုင်ပါမည်' : 'Account will be restored. Password remains unchanged.'}
            </div>
          </div>
        </div>

        <div style="padding:20px 24px;">
          <div style="margin-bottom:16px;">
            <label for="ad05-reactivate-note" style="display:block; font-size:12px; font-weight:600; letter-spacing:0.05em; color:var(--color-on-surface-variant); text-transform:uppercase; margin-bottom:6px;">
              ${lang === 'mm' ? 'ပြန်ဖွင့်ရသည့် အကြောင်းရင်း (အနည်းဆုံး ၅ လုံး)' : 'Reason for Reactivation (Min 5 chars)'} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="ad05-reactivate-note" class="form-textarea" placeholder="${lang === 'mm' ? 'ပြန်ဖွင့်ရသည့် အကြောင်းရင်း ရေးပါ...' : 'Enter reason for reactivating account (e.g., Identity verified, misunderstanding resolved)...'}" style="width:100%; box-sizing:border-box; height:80px; font-size:13.5px; font-family:'Inter',sans-serif; border-radius:8px; border:1px solid var(--color-outline-variant); padding:10px; background:var(--color-bg); outline:none;" oninput="ScreenAD05.updateReactivateReason(this.value)"></textarea>
          </div>
        </div>

        <div style="padding:16px 24px; border-top:1px solid var(--color-outline-variant); display:flex; gap:10px; justify-content:flex-end; background:var(--color-surface);">
          <button type="button" class="ad05-action-btn" onclick="document.getElementById('ad05-action-modal').remove()" style="font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer;">
            ${lang === 'mm' ? 'ပယ်ဖျက်ရန်' : 'Cancel'}
          </button>
          <button type="button" class="ad05-action-btn" onclick="ScreenAD05.executeReactivate()" style="font-size:13px; font-weight:700; padding:9px 20px; border-radius:8px; background:var(--color-secondary); color:var(--color-surface); border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('check', 15)} ${lang === 'mm' ? 'ပြန်လည်ဖွင့်လှစ်မည်' : 'Confirm Reactivation'}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => document.getElementById('ad05-reactivate-note')?.focus(), 50);
  }

  function updateReactivateReason(val) { reactivateReasonInput = val; }

  function executeReactivate() {
    const lang = I18n.getLang();
    if (!reactivateReasonInput || reactivateReasonInput.trim().length < 5) {
      showToast('error', lang === 'mm' ? 'အကြောင်းရင်း လိုအပ်ပါသည်' : 'Reason Required', lang === 'mm' ? 'အနည်းဆုံး စာလုံး ၅ လုံး ဖြည့်စွက်ပါ' : 'Please provide a valid reason (at least 5 characters).');
      return;
    }
    const user = userList.find(u => u.id === actionTargetUserId);
    if (!user) return;

    user.status = 'active';
    user.reactivatedAt = new Date().toISOString();
    user.reactivateReason = reactivateReasonInput.trim();

    // Log operation
    logAudit('unsuspend_user', 'moderation', user.email, `Account reactivated: ${reactivateReasonInput.trim()} (Password unchanged)`, user.id, 'warning');

    // Transactional notification dispatch
    showToast('info', lang === 'mm' ? 'အသိပေးချက် ပို့ပြီးပါပြီ' : 'Notification Sent', lang === 'mm' ? 'အကောင့်ပြန်လည်ဖွင့်လှစ်ကြောင်း အသိပေးချက် ပေးပို့ပြီးပါပြီ' : `Notification dispatched to ${user.email}`);

    document.getElementById('ad05-action-modal')?.remove();
    showToast('success', lang === 'mm' ? 'ပြန်ဖွင့်ပြီးပါပြီ' : 'Account Reactivated', lang === 'mm' ? 'အသုံးပြုသူအကောင့်ကို ပြန်လည်ဖွင့်လှစ်လိုက်ပါသည်' : 'User account is now active.');
    render();
  }

  // 3. Password Reset Email Dispatch (SSO Guarded, BD §3.32 L1627, Unified Styled Modal)
  function promptPasswordReset(id) {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === id);
    if (!user) return;

    if (user.auth_provider === 'google' || user.auth_provider === 'facebook') {
      showToast('error', 'SSO Account Guard', lang === 'mm' ? 'Google/Facebook အကောင့်များကို စကားဝှက် ပြန်သတ်မှတ်၍မရပါ' : 'SSO users must recover access via their Identity Provider.');
      return;
    }

    actionTargetUserId = id;

    const existing = document.getElementById('ad05-action-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad05-action-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ad05-pwreset-modal-title');
    overlay.style.cssText = 'position:fixed; inset:0; z-index:9600; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); padding:16px;';
    overlay.innerHTML = `
      <div style="background:var(--color-surface); border-radius:12px; border:1px solid var(--color-outline-variant); box-shadow:0 12px 32px rgba(19,21,70,0.12); width:100%; max-width:480px; overflow:hidden; font-family:'Inter',sans-serif;">
        <div style="padding:20px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:12px;">
          <div style="width:40px; height:40px; border-radius:9999px; background:var(--color-surface-container); color:var(--color-primary); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${getIcon('lock', 20)}
          </div>
          <div>
            <div id="ad05-pwreset-modal-title" style="font-size:18px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface);">
              ${lang === 'mm' ? 'စကားဝှက် ပြန်လည်သတ်မှတ်လင့်ခ် ပို့ရန်' : 'Send Password Reset Email'}
            </div>
            <div style="font-size:12px; color:var(--color-outline);">
              ${lang === 'mm' ? 'အသုံးပြုသူထံ စကားဝှက် ပြန်လည်သတ်မှတ်လင့်ခ် ပေးပို့ခြင်း' : 'Send password reset link to user'}
            </div>
          </div>
        </div>

        <div style="padding:20px 24px;">
          <div style="padding:14px; background:var(--color-bg); border:1px solid var(--color-outline-variant); border-radius:8px; font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.5;">
            ${lang === 'mm'
              ? `စကားဝှက် ပြန်လည်သတ်မှတ်လင့်ခ်ကို <strong>${user.email}</strong> သို့ ပေးပို့ပါမည် (အော်ပရေတာများ တိုက်ရိုက်ပြင်ခွင့်မရှိပါ)။`
              : `Reset link will be sent to <strong>${user.email}</strong>. (Operators cannot view or set passwords directly).`}
          </div>
        </div>

        <div style="padding:16px 24px; border-top:1px solid var(--color-outline-variant); display:flex; gap:10px; justify-content:flex-end; background:var(--color-surface);">
          <button type="button" class="ad05-action-btn" onclick="document.getElementById('ad05-action-modal').remove()" style="font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer;">
            ${lang === 'mm' ? 'ပယ်ဖျက်ရန်' : 'Cancel'}
          </button>
          <button type="button" class="ad05-action-btn" onclick="ScreenAD05.executePasswordReset()" style="font-size:13px; font-weight:700; padding:9px 20px; border-radius:8px; background:var(--color-primary); color:var(--color-surface); border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('mail', 15)} ${lang === 'mm' ? 'လင့်ခ် ပေးပို့မည်' : 'Send Reset Link'}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  function executePasswordReset() {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === actionTargetUserId);
    if (!user) return;

    logAudit('send_password_reset_link', 'auth', user.email, `Dispatched password reset email link MAIL-02 to ${user.email}`, user.id, 'warning');
    document.getElementById('ad05-action-modal')?.remove();
    showToast('success', lang === 'mm' ? 'လင့်ခ် ပေးပို့ပြီးပါပြီ' : 'Reset Link Sent', lang === 'mm' ? 'စကားဝှက် ပြန်လည်သတ်မှတ်လင့်ခ် ပေးပို့ပြီးပါပြီ' : `Password reset link sent to ${user.email}`);
  }

  // 4. Force Logout All Sessions (BD §3.32 L1628)
  function promptForceLogout(id) {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === id);
    if (!user) return;

    actionTargetUserId = id;
    forceLogoutReasonInput = '';

    const existing = document.getElementById('ad05-action-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad05-action-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ad05-logout-modal-title');
    overlay.style.cssText = 'position:fixed; inset:0; z-index:9600; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); padding:16px;';
    overlay.innerHTML = `
      <div style="background:var(--color-surface); border-radius:12px; border:1px solid var(--color-outline-variant); box-shadow:0 12px 32px rgba(19,21,70,0.12); width:100%; max-width:480px; overflow:hidden; font-family:'Inter',sans-serif;">
        <div style="padding:20px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:12px;">
          <div style="width:40px; height:40px; border-radius:9999px; background:var(--color-error-container); color:var(--color-error); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${getIcon('logOut', 20)}
          </div>
          <div>
            <div id="ad05-logout-modal-title" style="font-size:18px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface);">
              ${lang === 'mm' ? 'စက်အားလုံးမှ ချက်ချင်းထွက်ခွာစေရန်' : 'Force Logout All Sessions'}
            </div>
            <div style="font-size:12px; color:var(--color-outline);">
              ${lang === 'mm' ? 'လက်ရှိ Auth Session များကို ချက်ချင်း ပိတ်ပါမည် (အကောင့် ဆက်လက်အသက်ဝင်နေမည်)' : 'Closes all active auth sessions immediately (account remains active)'}
            </div>
          </div>
        </div>

        <div style="padding:20px 24px;">
          <div style="padding:12px; background:var(--color-bg); border:1px solid var(--color-outline-variant); border-radius:8px; font-size:12.5px; color:var(--color-on-surface-variant); margin-bottom:14px; line-height:1.5;">
            ${lang === 'mm'
              ? 'စက်အားလုံးမှ ချက်ချင်း ထွက်သွားစေပါမည် (အကောင့် ပုံမှန်အတိုင်း ဆက်ရှိနေမည်)။'
              : 'All active sessions will be terminated immediately. Account remains active.'}
          </div>

          <div style="margin-bottom:16px;">
            <label for="ad05-logout-note" style="display:block; font-size:12px; font-weight:600; letter-spacing:0.05em; color:var(--color-on-surface-variant); text-transform:uppercase; margin-bottom:6px;">
              ${lang === 'mm' ? 'လုပ်ဆောင်ရသည့် အကြောင်းရင်း (အနည်းဆုံး ၅ လုံး)' : 'Reason for Force Logout (Min 5 chars)'} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="ad05-logout-note" class="form-textarea" placeholder="${lang === 'mm' ? 'အကြောင်းရင်း ထည့်သွင်းပါ...' : 'Enter reason for force logout (e.g., Device reported lost by user)...'}" style="width:100%; box-sizing:border-box; height:80px; font-size:13.5px; font-family:'Inter',sans-serif; border-radius:8px; border:1px solid var(--color-outline-variant); padding:10px; background:var(--color-bg); outline:none;" oninput="ScreenAD05.updateForceLogoutReason(this.value)"></textarea>
          </div>
        </div>

        <div style="padding:16px 24px; border-top:1px solid var(--color-outline-variant); display:flex; gap:10px; justify-content:flex-end; background:var(--color-surface);">
          <button type="button" class="ad05-action-btn" onclick="document.getElementById('ad05-action-modal').remove()" style="font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer;">
            ${lang === 'mm' ? 'ပယ်ဖျက်ရန်' : 'Cancel'}
          </button>
          <button type="button" class="ad05-action-btn" onclick="ScreenAD05.executeForceLogout()" style="font-size:13px; font-weight:700; padding:9px 20px; border-radius:8px; background:var(--color-error); color:var(--color-surface); border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('logOut', 15)} ${lang === 'mm' ? 'ထွက်ခွာစေမည်' : 'Confirm Force Logout'}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => document.getElementById('ad05-logout-note')?.focus(), 50);
  }

  function updateForceLogoutReason(val) { forceLogoutReasonInput = val; }

  function executeForceLogout() {
    const lang = I18n.getLang();
    if (!forceLogoutReasonInput || forceLogoutReasonInput.trim().length < 5) {
      showToast('error', lang === 'mm' ? 'အကြောင်းရင်း လိုအပ်ပါသည်' : 'Reason Required', lang === 'mm' ? 'အနည်းဆုံး စာလုံး ၅ လုံး ဖြည့်စွက်ပါ' : 'Please provide a reason of at least 5 characters.');
      return;
    }
    const user = userList.find(u => u.id === actionTargetUserId);
    if (!user) return;

    logAudit('force_logout_user', 'auth', user.email, `Force logged out all sessions: ${forceLogoutReasonInput.trim()} (Account remains active)`, user.id, 'warning');
    document.getElementById('ad05-action-modal')?.remove();
    showToast('success', lang === 'mm' ? 'Session အားလုံး ပယ်ဖျက်ပြီးပါပြီ' : 'Sessions Revoked', lang === 'mm' ? `${user.email} ၏ စက်အားလုံးမှ ထွက်ခွာစေပြီးပါပြီ` : `All active sessions revoked for ${user.email}. User must re-login.`);
  }

  // 5. Account Deletion (Administrative Withdrawal, BD §3.32.1(3))
  function promptDelete(id) {
    const lang = I18n.getLang();
    const user = userList.find(u => u.id === id);
    if (!user) return;

    actionTargetUserId = id;
    deleteReasonInput = '';

    const userResvs = getUserReservations(user.id);
    const upcomingResvs = userResvs.filter(r => r.status === 'confirmed' || r.status === 'pending');

    const existing = document.getElementById('ad05-action-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad05-action-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-labelledby', 'ad05-delete-modal-title');
    overlay.style.cssText = 'position:fixed; inset:0; z-index:9600; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); padding:16px;';
    overlay.innerHTML = `
      <div style="background:var(--color-surface); border-radius:12px; border:1px solid var(--color-outline-variant); box-shadow:0 12px 32px rgba(19,21,70,0.12); width:100%; max-width:520px; overflow:hidden; font-family:'Inter',sans-serif;">
        <div style="padding:20px 24px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:12px;">
          <div style="width:40px; height:40px; border-radius:9999px; background:var(--color-error-container); color:var(--color-error); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            ${getIcon('x', 20)}
          </div>
          <div>
            <div id="ad05-delete-modal-title" style="font-size:18px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-error);">
              ${lang === 'mm' ? 'အကောင့် ဖျက်သိမ်းခြင်း' : 'Delete Account'}
            </div>
            <div style="font-size:12px; color:var(--color-outline);">
              ${lang === 'mm' ? 'နောင်လာမည့် ဘွတ်ကင်များ ပယ်ဖျက်ခြင်း · ၃၀ ရက်အတွင်း ကိုယ်ရေးအချက်အလက် အပြီးတိုင် ဖျက်သိမ်းခြင်း' : 'Future bookings cancelled · Personal data permanently erased within 30 days'}
            </div>
          </div>
        </div>

        <div style="padding:20px 24px;">
          <!-- Pre-Warning per BD §3.32.1(3) & r262 30-day erasure -->
          <div style="padding:14px; background:var(--color-error-container); border:1px solid var(--color-error-container); border-radius:8px; font-size:12.5px; color:var(--color-error); margin-bottom:14px; line-height:1.5;">
            <div style="font-weight:700; font-family:'Outfit',sans-serif; font-size:13px; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
              ${getIcon('alertTriangle', 15)} ${lang === 'mm' ? 'ကြိုတင်သတိပေးချက်' : 'Account Deletion Notice'}
            </div>
            <div>
              ${lang === 'mm'
                ? `နောင်လာမည့် ဘွတ်ကင် <strong>${upcomingResvs.length}</strong> ခု ပယ်ဖျက်မည် (ဖျက်သိမ်းခမရှိ)။ ဆိုင်များနှင့် အသုံးပြုသူထံ အသိပေးပြီး ကိုယ်ရေးအချက်အလက်များကို <strong>၃၀ ရက်အတွင်း အပြီးတိုင် ဖျက်သိမ်း</strong>ပါမည်။ မှတ်တမ်းဟောင်းများကို အမည်ဖျက် သိမ်းဆည်းပါမည်။`
                : `Upcoming <strong>${upcomingResvs.length}</strong> booking(s) will be cancelled (no fee). Shops &amp; user will be notified. Personal data will be <strong>permanently erased within 30 days</strong>, and past records will be anonymized.`}
            </div>

            ${upcomingResvs.length > 0 ? `
              <!-- Upcoming Bookings Breakdown Table (件数・店舗・日時) per BD §3.32.1(3) -->
              <div style="margin-top:10px; border:1px solid var(--color-error); border-radius:6px; overflow:hidden; background:var(--color-surface); max-height:140px; overflow-y:auto;">
                <table style="width:100%; border-collapse:collapse; font-size:11.5px; text-align:left;">
                  <thead>
                    <tr style="background:rgba(186,26,26,0.12); color:var(--color-error); font-weight:700;">
                      <th style="padding:6px 10px;">ID</th>
                      <th style="padding:6px 10px;">${lang === 'mm' ? 'ဆိုင်' : 'Shop'}</th>
                      <th style="padding:6px 10px;">${lang === 'mm' ? 'ရက်စွဲနှင့် အချိန်' : 'Date & Time'}</th>
                      <th style="padding:6px 10px; text-align:center;">${lang === 'mm' ? 'ဧည့်သည်' : 'Guests'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${upcomingResvs.map(r => `
                      <tr style="border-bottom:1px solid var(--color-surface-container); color:var(--color-on-surface);">
                        <td style="padding:6px 10px; font-weight:700; color:var(--color-primary);">${r.id}</td>
                        <td style="padding:6px 10px; font-weight:600;">${lang === 'mm' ? (r.shopName_mm || r.shopName) : r.shopName}</td>
                        <td style="padding:6px 10px; color:var(--color-outline);">${r.date} ${r.time}</td>
                        <td style="padding:6px 10px; text-align:center;">${r.guests}p</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div style="margin-top:8px; font-size:11.5px; opacity:0.85; font-style:italic;">
                ${lang === 'mm' ? 'ဤအသုံးပြုသူတွင် နောင်လာမည့် ဘွတ်ကင်များ မရှိပါ။' : 'No upcoming bookings found for this user.'}
              </div>
            `}
          </div>

          <div style="margin-bottom:16px;">
            <label for="ad05-delete-note" style="display:block; font-size:12px; font-weight:600; letter-spacing:0.05em; color:var(--color-on-surface-variant); text-transform:uppercase; margin-bottom:6px;">
              ${lang === 'mm' ? 'ဖျက်ဆီးရသည့် အကြောင်းရင်း (အနည်းဆုံး ၅ လုံး)' : 'Deletion Reason (Min 5 chars)'} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="ad05-delete-note" class="form-textarea" placeholder="${lang === 'mm' ? 'အကြောင်းရင်း ထည့်သွင်းပါ...' : 'Enter reason for deletion (e.g., User requested PDPA erasure)...'}" style="width:100%; box-sizing:border-box; height:80px; font-size:13.5px; font-family:'Inter',sans-serif; border-radius:8px; border:1px solid var(--color-outline-variant); padding:10px; background:var(--color-bg); outline:none;" oninput="ScreenAD05.updateDeleteReason(this.value)"></textarea>
          </div>
        </div>

        <div style="padding:16px 24px; border-top:1px solid var(--color-outline-variant); display:flex; gap:10px; justify-content:flex-end; background:var(--color-surface);">
          <button type="button" class="ad05-action-btn" onclick="document.getElementById('ad05-action-modal').remove()" style="font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface); color:var(--color-on-surface-variant); cursor:pointer;">
            ${lang === 'mm' ? 'ပယ်ဖျက်ရန်' : 'Cancel'}
          </button>
          <button type="button" class="ad05-action-btn" onclick="ScreenAD05.executeDelete()" style="font-size:13px; font-weight:700; padding:9px 20px; border-radius:8px; background:var(--color-error); color:var(--color-surface); border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            ${getIcon('x', 15)} ${lang === 'mm' ? 'အပြီးတိုင် ဖျက်သိမ်းမည်' : 'Confirm Permanent Deletion'}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => document.getElementById('ad05-delete-note')?.focus(), 50);
  }

  function updateDeleteReason(val) { deleteReasonInput = val; }

  function executeDelete() {
    const lang = I18n.getLang();
    if (!deleteReasonInput || deleteReasonInput.trim().length < 5) {
      showToast('error', lang === 'mm' ? 'အကြောင်းရင်း လိုအပ်ပါသည်' : 'Reason Required', lang === 'mm' ? 'အနည်းဆုံး စာလုံး ၅ လုံး ဖြည့်စွက်ပါ' : 'Please provide a deletion reason (at least 5 characters).');
      return;
    }
    const user = userList.find(u => u.id === actionTargetUserId);
    if (!user) return;

    // Upcoming bookings cancellation per BD §3.32.1(3)
    const userResvs = getUserReservations(user.id);
    const upcoming = userResvs.filter(r => r.status === 'confirmed' || r.status === 'pending');
    upcoming.forEach(r => {
      r.status = 'cancelled';
      r.cancelReason = '退会 (Administrative Withdrawal)';
      r.timeline.push({
        status: 'cancelled',
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        actor: 'Admin Withdrawal (AD-05)'
      });
    });

    const cancelledCount = upcoming.length;
    user.status = 'deleted';
    user.deletedAt = new Date().toISOString();
    user.active_bookings = 0;

    // Synchronously write operation_logs per Code Design §1.3 (withdraw_user_by_admin)
    logAudit('withdraw_user_by_admin', 'moderation', user.email, `Administrative withdrawal: ${deleteReasonInput.trim()} (${cancelledCount} upcoming booking(s) cancelled, S-53 and MAIL-13 dispatched)`, user.id, 'critical');

    // Set persistent non-dismissible deletion banner per Message Design msg.success.account_deleted
    deletedAccountNotice = {
      userId: user.id,
      userName: user.name,
      userName_mm: user.name_mm || '',
      userEmail: user.email,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      cancelledCount: cancelledCount,
      reason: deleteReasonInput.trim()
    };

    if (deletedNoticeTimer) clearTimeout(deletedNoticeTimer);
    deletedNoticeTimer = setTimeout(() => {
      dismissDeletedBanner();
    }, 6000);

    showToast('info', lang === 'mm' ? 'အသိပေးချက် ပို့ပြီးပါပြီ' : 'Notification Sent', lang === 'mm' ? `အကောင့်ဖျက်သိမ်းကြောင်း အတည်ပြုချက် အီးမေးလ် ပေးပို့ပြီးပါပြီ` : `Confirmation email dispatched to ${user.email}`);

    document.getElementById('ad05-action-modal')?.remove();
    showToast('warning', lang === 'mm' ? 'အကောင့် ဖျက်သိမ်းပြီးပါပြီ' : 'Account Scheduled for Erasure', lang === 'mm' ? 'နောင်လာမည့် ဘွတ်ကင်များ ပယ်ဖျက်ပြီး ၃၀ ရက်အတွင်း ကိုယ်ရေးအချက်အလက်များကို အပြီးတိုင် ဖျက်သိမ်းပါမည်။' : 'Future bookings cancelled. Personal data will be permanently erased within 30 days.');
    render();
  }

  function dismissDeletedBanner() {
    if (deletedNoticeTimer) {
      clearTimeout(deletedNoticeTimer);
      deletedNoticeTimer = null;
    }
    deletedAccountNotice = null;
    const banner = document.getElementById('ad05-deleted-alert-banner');
    if (banner) {
      banner.style.transition = 'opacity 0.25s, transform 0.25s';
      banner.style.opacity = '0';
      banner.style.transform = 'translateY(-6px)';
      setTimeout(() => render(), 250);
    } else {
      render();
    }
  }

  // ── Event Handlers & Filter Mutators ─────────────────────────
  function setSearch(val) {
    searchQuery = val;
    currentPage = 1;
    render();
  }

  function setStatusFilter(val) {
    statusFilter = val;
    currentPage = 1;
    render();
  }

  function setProviderFilter(val) {
    providerFilter = val;
    currentPage = 1;
    render();
  }

  function setDateRange(from, to) {
    dateFrom = from || '';
    dateTo = to || '';
    currentPage = 1;
    render();
  }

  function onRegDateFromChange(val) {
    dateFrom = val || '';
    if (dateFrom && dateTo && dateFrom > dateTo) {
      dateTo = dateFrom;
      if (typeof Components !== 'undefined' && typeof Components.setDatePickerValue === 'function') {
        Components.setDatePickerValue('ad05-reg-date-to', dateTo);
      }
    }
    if (typeof Components !== 'undefined') {
      if (typeof Components.setDatePickerMin === 'function') Components.setDatePickerMin('ad05-reg-date-to', dateFrom || '');
      if (typeof Components.setDatePickerMax === 'function') Components.setDatePickerMax('ad05-reg-date-from', dateTo || '');
    }
    currentPage = 1;
    render();
  }

  function onRegDateToChange(val) {
    dateTo = val || '';
    if (dateFrom && dateTo && dateFrom > dateTo) {
      dateFrom = dateTo;
      if (typeof Components !== 'undefined' && typeof Components.setDatePickerValue === 'function') {
        Components.setDatePickerValue('ad05-reg-date-from', dateFrom);
      }
    }
    if (typeof Components !== 'undefined') {
      if (typeof Components.setDatePickerMax === 'function') Components.setDatePickerMax('ad05-reg-date-from', dateTo || '');
      if (typeof Components.setDatePickerMin === 'function') Components.setDatePickerMin('ad05-reg-date-to', dateFrom || '');
    }
    currentPage = 1;
    render();
  }

  function onDrawerDateFromChange(val) {
    drawerHistoryFilters.from = val || '';
    if (drawerHistoryFilters.from && drawerHistoryFilters.to && drawerHistoryFilters.from > drawerHistoryFilters.to) {
      drawerHistoryFilters.to = drawerHistoryFilters.from;
      if (typeof Components !== 'undefined' && typeof Components.setDatePickerValue === 'function') {
        Components.setDatePickerValue('ad05-drawer-date-to', drawerHistoryFilters.to);
      }
    }
    if (typeof Components !== 'undefined') {
      if (typeof Components.setDatePickerMin === 'function') Components.setDatePickerMin('ad05-drawer-date-to', drawerHistoryFilters.from || '');
      if (typeof Components.setDatePickerMax === 'function') Components.setDatePickerMax('ad05-drawer-date-from', drawerHistoryFilters.to || '');
    }
    drawerHistoryPage = 1;
    updateDrawerBody();
  }

  function onDrawerDateToChange(val) {
    drawerHistoryFilters.to = val || '';
    if (drawerHistoryFilters.from && drawerHistoryFilters.to && drawerHistoryFilters.from > drawerHistoryFilters.to) {
      drawerHistoryFilters.from = drawerHistoryFilters.to;
      if (typeof Components !== 'undefined' && typeof Components.setDatePickerValue === 'function') {
        Components.setDatePickerValue('ad05-drawer-date-from', drawerHistoryFilters.from);
      }
    }
    if (typeof Components !== 'undefined') {
      if (typeof Components.setDatePickerMax === 'function') Components.setDatePickerMax('ad05-drawer-date-from', drawerHistoryFilters.to || '');
      if (typeof Components.setDatePickerMin === 'function') Components.setDatePickerMin('ad05-drawer-date-to', drawerHistoryFilters.from || '');
    }
    drawerHistoryPage = 1;
    updateDrawerBody();
  }

  function getDateFrom() { return dateFrom; }
  function getDateTo() { return dateTo; }

  function resetFilters() {
    searchQuery = '';
    statusFilter = 'ALL';
    providerFilter = 'ALL';
    dateFrom = '';
    dateTo = '';
    drawerHistoryPage = 1;
    if (deletedNoticeTimer) {
      clearTimeout(deletedNoticeTimer);
      deletedNoticeTimer = null;
    }
    deletedAccountNotice = null;
    render();
  }

  function setDrawerHistoryPage(page) {
    drawerHistoryPage = page;
    updateDrawerBody();
  }

  function openDrawer(userId) {
    selectedDrawerUserId = userId;
    drawerActiveTab = 'reservations';
    drawerHistoryPage = 1;
    const container = document.getElementById('ad05-drawer-container');
    if (container) {
      container.innerHTML = renderUserDrawer(userId);
    } else {
      render();
    }
  }

  function closeDrawer(event) {
    if (event) event.stopPropagation();
    selectedDrawerUserId = null;
    drawerActiveTab = 'reservations';
    drawerHistoryPage = 1;
    const container = document.getElementById('ad05-drawer-container');
    if (container) {
      container.innerHTML = '';
    } else {
      const overlay = document.getElementById('ad05-user-drawer-overlay');
      if (overlay) overlay.remove();
    }
  }

  function setDrawerActiveTab(tab) {
    drawerActiveTab = tab;
    updateDrawerBody();
  }

  function setDrawerHistoryFilter(key, val) {
    drawerHistoryFilters[key] = val;
    drawerHistoryPage = 1;
    updateDrawerBody();
  }

  function resetDrawerHistoryFilters() {
    drawerHistoryFilters = {
      status: 'ALL',
      shop: 'ALL',
      from: '',
      to: ''
    };
    drawerHistoryPage = 1;
    updateDrawerBody();
  }

  function openReservationModal(resvId) {
    selectedReservationId = resvId;
    resvModalTab = 'details';
    const container = document.getElementById('ad05-resv-modal-container');
    if (container) {
      container.innerHTML = renderSingleReservationModal(resvId);
    } else {
      render();
    }
  }

  function switchResvModalTab(tab) {
    resvModalTab = tab;
    const container = document.getElementById('ad05-resv-modal-container');
    if (container && selectedReservationId) {
      container.innerHTML = renderSingleReservationModal(selectedReservationId);
    }
  }

  function closeReservationModal(event) {
    if (event) event.stopPropagation();
    selectedReservationId = null;
    const container = document.getElementById('ad05-resv-modal-container');
    if (container) {
      container.innerHTML = '';
    } else {
      const modal = document.getElementById('ad05-resv-modal-overlay');
      if (modal) modal.remove();
    }
  }

  // ── Guest Inquiry Tab (r262 AD-05) ────────────────────────────
  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGuestChannelBadge(channel, lang) {
    if (channel === 'online') {
      return renderBadge('info', 'globe', lang === 'mm' ? 'အွန်လိုင်းဧည့်သည်' : 'Online Guest');
    }
    if (channel === 'phone') {
      return renderBadge('warning', 'phone', lang === 'mm' ? 'ဖုန်းဘွတ်ကင်' : 'Phone Booking');
    }
    return renderBadge('neutral', 'store', lang === 'mm' ? 'လမ်းလျှောက်ဝင်' : 'Walk-in');
  }

  function getGuestVerificationBadge(status, lang) {
    if (status === 'verified') {
      return renderBadge('success', 'checkCircle', lang === 'mm' ? 'အတည်ပြုပြီး' : 'Verified');
    }
    return renderBadge('warning', 'clock', lang === 'mm' ? 'စစ်ဆေးဆဲ' : 'Verifying');
  }

  function getGuestDeletionStatusBadge(status, lang) {
    if (status === 'pending_approval') {
      return renderBadge('warning', 'clock', lang === 'mm' ? '၂ ဦးမြောက် အတည်ပြုရန် စောင့်ဆိုင်းဆဲ' : 'Pending 2nd Approval');
    }
    if (status === 'approved') {
      return renderBadge('error', 'shield', lang === 'mm' ? 'ဖျက်သိမ်းရန် အတည်ပြုပြီး' : 'Approved for Erasure');
    }
    if (status === 'returned') {
      return renderBadge('info', 'refresh', lang === 'mm' ? 'ပြန်လည်ပေးပို့ပြီး' : 'Returned');
    }
    return renderBadge('neutral', 'info', lang === 'mm' ? 'တောင်းဆိုမှု မရှိသေးပါ' : 'No Deletion Request');
  }

  function getStorageStatusBadge(status, lang) {
    if (status === 'completed') {
      return renderBadge('success', 'checkCircle', lang === 'mm' ? 'ပြီးစီးပြီး' : 'Completed');
    }
    if (status === 'in_progress') {
      return renderBadge('info', 'clock', lang === 'mm' ? 'လုပ်ဆောင်ဆဲ' : 'In Progress');
    }
    if (status === 'failed') {
      return renderBadge('error', 'alertTriangle', lang === 'mm' ? 'မအောင်မြင်ပါ' : 'Failed');
    }
    return renderBadge('neutral', 'clock', lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending');
  }

  function getFilteredGuestInquiries() {
    const q = guestSearchBookingNo.trim().toLowerCase();
    return guestInquiries.filter(item => {
      if (guestChannelFilter !== 'ALL' && item.channel !== guestChannelFilter) return false;
      if (q) {
        const hay = `${item.bookingNo} ${item.shopName} ${item.shopName_mm || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderGuestInquiriesPanel(lang) {
    const filtered = getFilteredGuestInquiries();
    const activeCase = filtered.find(g => g.id === selectedGuestCaseId) || filtered[0] || null;
    if (activeCase && activeCase.id !== selectedGuestCaseId) {
      selectedGuestCaseId = activeCase.id;
    }

    const filterBar = `
      <div class="ad05-filter-container" style="margin-bottom:16px;">
        <div class="ad05-filter-row" style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <div style="position:relative; width:250px;">
              <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-outline); display:flex; pointer-events:none;">${getIcon('search', 15)}</span>
              <input type="text" id="ad05-guest-search" class="form-input" value="${escHtml(guestSearchBookingNo)}" oninput="ScreenAD05.setGuestSearchBookingNo(this.value)" placeholder="${lang === 'mm' ? 'ဘွတ်ကင်နံပါတ်ဖြင့် ရှာရန် (BKG-...)' : 'Lookup Booking No. (BKG-...)'}" style="width:100%; box-sizing:border-box; padding-left:36px; height:36px; font-size:13px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface);">
            </div>
            <select id="ad05-guest-channel" class="form-select" onchange="ScreenAD05.setGuestChannelFilter(this.value)" style="height:36px; font-size:13px; padding:0 12px; border-radius:8px; border:1px solid var(--color-outline-variant); background:var(--color-surface);">
              <option value="ALL" ${guestChannelFilter === 'ALL' ? 'selected' : ''}>${lang === 'mm' ? 'ချန်နယ်အားလုံး' : 'All Channels'}</option>
              <option value="online" ${guestChannelFilter === 'online' ? 'selected' : ''}>${lang === 'mm' ? 'အွန်လိုင်းဧည့်သည်' : 'Online Guest'}</option>
              <option value="phone" ${guestChannelFilter === 'phone' ? 'selected' : ''}>${lang === 'mm' ? 'ဖုန်းဘွတ်ကင်' : 'Phone Booking'}</option>
              <option value="walk_in" ${guestChannelFilter === 'walk_in' ? 'selected' : ''}>${lang === 'mm' ? 'လမ်းလျှောက်ဝင်' : 'Walk-in'}</option>
            </select>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; color:var(--color-on-surface-variant); background:var(--color-surface-container-low); padding:4px 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
              ${getIcon('users', 13)}
              <span>${lang === 'mm' ? 'ဒီမို လုပ်ဆောင်သူ' : 'Demo Operator'}:</span>
              <select class="form-select" onchange="ScreenAD05.setCurrentOperatorId(this.value)" style="height:26px; font-size:12px; padding:0 8px; border-radius:6px; border:1px solid var(--color-outline-variant); background:var(--color-surface);">
                ${demoOperators.map(op => `<option value="${op.id}" ${currentOperatorId === op.id ? 'selected' : ''}>${op.name}</option>`).join('')}
              </select>
            </label>
            <button type="button" class="btn btn-primary btn-sm" onclick="ScreenAD05.openNewGuestInquiryModal()" style="height:36px; padding:0 14px; border-radius:8px; font-size:12.5px; font-weight:700; display:inline-flex; align-items:center; gap:6px;">
              ${getIcon('plus', 14)} ${lang === 'mm' ? 'စုံစမ်းမှုအသစ်' : 'New Inquiry'}
            </button>
          </div>
        </div>
      </div>
    `;

    const listHtml = filtered.length === 0
      ? `<div style="padding:32px 16px; text-align:center; color:var(--color-outline); font-size:13px;">
          ${lang === 'mm' ? 'ကိုက်ညီသော ဘွတ်ကင်နံပါတ် မတွေ့ပါ။' : 'No guest inquiry cases match your booking lookup.'}
        </div>`
      : filtered.map(item => {
          const isSelected = activeCase && activeCase.id === item.id;
          const req = item.deletion_request;
          return `
            <button type="button" onclick="ScreenAD05.selectGuestCase('${item.id}')" style="width:100%; text-align:left; padding:12px 14px; border:none; border-bottom:1px solid var(--color-outline-variant); background:${isSelected ? 'var(--color-primary-container, rgba(37,99,235,0.08))' : 'var(--color-surface)'}; cursor:pointer; display:flex; flex-direction:column; gap:6px; border-left:3px solid ${isSelected ? 'var(--color-primary)' : 'transparent'};">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span style="font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:700; color:var(--color-primary);">${escHtml(item.bookingNo)}</span>
                ${getGuestVerificationBadge(item.verification_status, lang)}
              </div>
              <div style="font-size:12.5px; font-weight:600; color:var(--color-on-surface);">
                ${lang === 'mm' ? escHtml(item.shopName_mm || item.shopName) : escHtml(item.shopName)}
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
                ${getGuestChannelBadge(item.channel, lang)}
                ${req.status === 'pending_approval'
                  ? `<span style="font-size:11px; font-weight:700; color:#92400e;">${lang === 'mm' ? 'အတည်ပြုရန်ကျန်' : 'Needs 2nd Approval'}</span>`
                  : req.status === 'approved' && req.storage_tasks.some(t => t.status === 'failed')
                  ? `<span style="font-size:11px; font-weight:700; color:var(--color-error);">${lang === 'mm' ? 'Retry လိုအပ်' : 'Storage Failed'}</span>`
                  : req.status === 'approved' && req.completed_at
                  ? `<span style="font-size:11px; font-weight:700; color:var(--color-secondary);">${lang === 'mm' ? 'ဖျက်ပြီး' : 'Erased'}</span>`
                  : `<span style="font-size:11px; color:var(--color-outline);">${escHtml(item.createdAt.slice(0, 10))}</span>`}
              </div>
            </button>
          `;
        }).join('');

    const detailHtml = !activeCase
      ? `<div style="padding:48px 24px; text-align:center; color:var(--color-outline); font-size:13.5px;">
          ${lang === 'mm' ? 'အသေးစိတ်ကြည့်ရန် ဘယ်ဘက်မှ ဧည့်သည်စုံစမ်းမှုတစ်ခုကို ရွေးချယ်ပါ။' : 'Select a guest inquiry case from the list to view masked data and deletion status.'}
        </div>`
      : renderGuestCaseDetail(activeCase, lang);

    return `
      ${filterBar}
      <div style="display:grid; grid-template-columns:minmax(290px, 340px) minmax(0, 1fr); gap:16px; align-items:start;">
        <div class="card" style="overflow:hidden; border:1px solid var(--color-outline-variant); border-radius:12px; background:var(--color-surface);">
          <div style="padding:12px 14px; border-bottom:1px solid var(--color-outline-variant); background:var(--color-surface-container-low); display:flex; align-items:center; justify-content:space-between;">
            <span style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-on-surface-variant);">
              ${lang === 'mm' ? 'စုံစမ်းမှု စာရင်း' : 'Inquiry Cases'}
            </span>
            <span style="font-size:12px; font-weight:700; color:var(--color-primary);">${filtered.length}</span>
          </div>
          <div>${listHtml}</div>
        </div>

        <div class="card" style="overflow:hidden; border:1px solid var(--color-outline-variant); border-radius:12px; background:var(--color-surface);">
          ${detailHtml}
        </div>
      </div>
    `;
  }

  function renderGuestCaseDetail(item, lang) {
    const req = item.deletion_request;
    const isNameRevealed = revealedGuestFields.has(`${item.id}:name`);
    const isPhoneRevealed = revealedGuestFields.has(`${item.id}:phone`);
    const isEmailRevealed = revealedGuestFields.has(`${item.id}:email`);
    const isSameOperator = req.requested_by && req.requested_by === currentOperatorId;

    const piiRow = (label, field, rawVal, maskedVal, isRevealed) => `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 12px; border-radius:8px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant);">
        <span style="font-size:12px; font-weight:600; color:var(--color-outline); min-width:90px;">${label}</span>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
          ${Components.maskedField({
            value: isRevealed ? escHtml(rawVal) : escHtml(maskedVal),
            revealed: isRevealed,
            label: lang === 'mm' ? 'ဖွင့်ကြည့်ရန်' : 'Reveal',
            onReveal: isRevealed ? '' : `ScreenAD05.openRevealGuestPiiModal('${item.id}', '${field}')`
          })}
          ${isRevealed ? `<button type="button" class="btn btn-ghost btn-sm" style="height:24px; padding:0 8px; font-size:11px; border:1px solid var(--color-outline-variant);" onclick="ScreenAD05.remaskGuestField('${item.id}', '${field}')">${lang === 'mm' ? 'ပြန်ဖုံးမည်' : 'Re-mask'}</button>` : ''}
        </div>
      </div>
    `;

    // 2-person approval section
    let approvalHtml = '';
    if (req.status === 'none') {
      approvalHtml = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:14px; border-radius:10px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant);">
          <div style="font-size:13px; color:var(--color-on-surface-variant);">
            ${lang === 'mm' ? 'ဧည့်သည်အချက်အလက် ဖျက်သိမ်းရန် တောင်းဆိုမှု မရှိသေးပါ။ (၂ ဦး အတည်ပြုမှု လိုအပ်သည်)' : 'No erasure request submitted yet. Deletion requires 2-person approval before processing.'}
          </div>
          <button type="button" class="btn btn-danger btn-sm" onclick="ScreenAD05.openGuestDeletionRequestModal('${item.id}')" style="height:34px; padding:0 14px; border-radius:8px; font-weight:700; display:inline-flex; align-items:center; gap:6px;">
            ${getIcon('trash', 14)} ${lang === 'mm' ? 'ဖျက်သိမ်းရန် တောင်းဆိုမည်' : 'Request Deletion'}
          </button>
        </div>
      `;
    } else if (req.status === 'pending_approval') {
      approvalHtml = `
        <div style="display:flex; flex-direction:column; gap:12px; padding:14px; border-radius:10px; background:var(--color-warning-container, #fef3c7); border:1px solid #f59e0b;">
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap;">
            <div>
              <div style="font-size:13.5px; font-weight:700; color:#92400e;">
                ${lang === 'mm' ? '၂ ဦးမြောက် အတည်ပြုရန် စောင့်ဆိုင်းနေပါသည်' : 'Awaiting 2nd Approver Review'}
              </div>
              <div style="font-size:12px; color:#78350f; margin-top:4px; line-height:1.5;">
                <strong>${lang === 'mm' ? 'တောင်းဆိုသူ' : 'Requested By'}:</strong> ${escHtml(getOperatorName(req.requested_by))} · ${escHtml(req.requested_at)}<br>
                <strong>${lang === 'mm' ? 'အကြောင်းရင်း' : 'Reason'}:</strong> ${escHtml(req.request_reason)}<br>
                <strong>${lang === 'mm' ? '၃၀ ရက် နောက်ဆုံးရက်' : '30-Day Deadline'}:</strong> <span style="font-family:'JetBrains Mono',monospace;">${escHtml(req.deadline || '—')}</span>
              </div>
            </div>
          </div>
          ${isSameOperator ? Components.errorBanner({
            code: 'SELF_APPROVAL_BLOCKED',
            requestId: 'demo-2p-guard',
            message: 'You submitted this deletion request. Switch Demo Operator to a different approver (adm-002) to approve or return.',
            messageMm: 'ဤတောင်းဆိုမှုကို သင်ကိုယ်တိုင် တင်သွင်းထားပါသည်။ အတည်ပြုရန်/ပြန်ပို့ရန် ဒီမို လုပ်ဆောင်သူကို အခြားအတည်ပြုသူ (adm-002) သို့ ပြောင်းပါ။'
          }) : ''}
          <div style="display:flex; align-items:center; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenAD05.openReturnGuestDeletionModal('${item.id}')" style="height:34px; padding:0 14px; border-radius:8px; border:1px solid #d97706; background:var(--color-surface); color:#92400e; font-weight:700;">
              ${getIcon('refresh', 13)} ${lang === 'mm' ? 'ပြန်လည်ပေးပို့မည်' : 'Return'}
            </button>
            <button type="button" class="btn btn-danger btn-sm" onclick="ScreenAD05.approveGuestDeletionRequest('${item.id}')" style="height:34px; padding:0 16px; border-radius:8px; font-weight:700; display:inline-flex; align-items:center; gap:6px; opacity:${isSameOperator ? '0.6' : '1'};">
              ${getIcon('checkCircle', 14)} ${lang === 'mm' ? 'အတည်ပြုပြီး ဖျက်မည်' : 'Approve'}
            </button>
          </div>
        </div>
      `;
    } else if (req.status === 'returned') {
      approvalHtml = `
        <div style="display:flex; flex-direction:column; gap:10px; padding:14px; border-radius:10px; background:var(--color-surface-container-low); border:1px solid var(--color-primary);">
          <div style="font-size:13px; font-weight:700; color:var(--color-primary);">
            ${lang === 'mm' ? 'တောင်းဆိုမှုအား ပြန်လည်ပေးပို့ထားပါသည်' : 'Deletion Request Returned'}
          </div>
          <div style="font-size:12.5px; color:var(--color-on-surface-variant); line-height:1.5;">
            <strong>${lang === 'mm' ? 'ပြန်ပို့သူ' : 'Returned By'}:</strong> ${escHtml(getOperatorName(req.returned_by))}<br>
            <strong>${lang === 'mm' ? 'ပြန်ပို့ရသည့် အကြောင်းရင်း' : 'Return Reason'}:</strong> ${escHtml(req.return_reason)}
          </div>
          <div>
            <button type="button" class="btn btn-danger btn-sm" onclick="ScreenAD05.openGuestDeletionRequestModal('${item.id}')" style="height:32px; padding:0 12px; border-radius:8px; font-weight:700;">
              ${lang === 'mm' ? 'ပြန်လည် တောင်းဆိုမည်' : 'Resubmit Request'}
            </button>
          </div>
        </div>
      `;
    } else if (req.status === 'approved') {
      approvalHtml = `
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; padding:12px 14px; border-radius:10px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); font-size:12px;">
            <div>
              <div style="color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'တောင်းဆိုသူ' : 'Requested By'}</div>
              <div style="font-weight:700; color:var(--color-on-surface); margin-top:2px;">${escHtml(getOperatorName(req.requested_by))}</div>
            </div>
            <div>
              <div style="color:var(--color-outline); font-weight:600;">${lang === 'mm' ? '၂ ဦးမြောက် အတည်ပြုသူ' : 'Approved By'}</div>
              <div style="font-weight:700; color:var(--color-on-surface); margin-top:2px;">${escHtml(getOperatorName(req.approved_by))}</div>
            </div>
            <div>
              <div style="color:var(--color-outline); font-weight:600;">${lang === 'mm' ? '၃၀ ရက် နောက်ဆုံးရက်' : 'Deadline (+30d)'}</div>
              <div style="font-family:'JetBrains Mono',monospace; font-weight:700; color:var(--color-error); margin-top:2px;">${escHtml(req.deadline || '—')}</div>
            </div>
            <div>
              <div style="color:var(--color-outline); font-weight:600;">${lang === 'mm' ? 'ပြီးစီးသည့်အချိန်' : 'Completed At'}</div>
              <div style="font-family:'JetBrains Mono',monospace; font-weight:700; color:${req.completed_at ? 'var(--color-secondary)' : 'var(--color-outline)'}; margin-top:2px;">${escHtml(req.completed_at || (lang === 'mm' ? 'လုပ်ဆောင်ဆဲ' : 'In Progress'))}</div>
            </div>
          </div>

          <!-- Per-Storage Deletion Tracker -->
          <div style="border:1px solid var(--color-outline-variant); border-radius:10px; overflow:hidden;">
            <div style="padding:10px 14px; background:var(--color-surface-container-low); border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:center; gap:6px; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-on-surface-variant);">
              ${getIcon('database', 14)}
              <span>${lang === 'mm' ? 'သိုလှောင်မှုနေရာအလိုက် ဖျက်သိမ်းမှု ခြေရာခံဇယား' : 'Per-Storage Deletion Tracker'}</span>
            </div>
            <div style="overflow-x:auto;">
              <table style="width:100%; border-collapse:collapse; font-size:12.5px;">
                <thead>
                  <tr style="background:var(--color-surface); border-bottom:1px solid var(--color-outline-variant); text-align:left; color:var(--color-outline); font-size:11.5px; text-transform:uppercase;">
                    <th style="padding:9px 14px;">${lang === 'mm' ? 'သိုလှောင်မှုနေရာ' : 'Storage Target'}</th>
                    <th style="padding:9px 14px;">${lang === 'mm' ? 'အခြေအနေ' : 'Status'}</th>
                    <th style="padding:9px 14px;">${lang === 'mm' ? 'နောက်ဆုံး အပ်ဒိတ်' : 'Updated At'}</th>
                    <th style="padding:9px 14px; text-align:right;">${lang === 'mm' ? 'လုပ်ဆောင်ချက်' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${req.storage_tasks.map((task, idx) => `
                    <tr style="border-bottom:1px solid var(--color-outline-variant);">
                      <td style="padding:10px 14px; font-weight:600; color:var(--color-on-surface);">${escHtml(task.target)}</td>
                      <td style="padding:10px 14px;">${getStorageStatusBadge(task.status, lang)}</td>
                      <td style="padding:10px 14px; font-family:'JetBrains Mono',monospace; font-size:11.5px; color:var(--color-outline);">${escHtml(task.updated_at)}</td>
                      <td style="padding:10px 14px; text-align:right;">
                        ${task.status === 'failed'
                          ? `<button type="button" class="btn btn-danger btn-sm" onclick="ScreenAD05.retryGuestStorageTask('${item.id}', ${idx})" style="height:26px; padding:0 10px; font-size:11.5px; font-weight:700; border-radius:6px; display:inline-flex; align-items:center; gap:4px;">${getIcon('refresh', 12)} ${lang === 'mm' ? 'ပြန်လည်ကြိုးစားမည်' : 'Retry'}</button>`
                          : `<span style="color:var(--color-outline); font-size:11.5px;">—</span>`}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div style="padding:18px 20px; border-bottom:1px solid var(--color-outline-variant); display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-family:'JetBrains Mono',monospace; font-size:18px; font-weight:700; color:var(--color-primary);">${escHtml(item.bookingNo)}</span>
            ${getGuestChannelBadge(item.channel, lang)}
            ${getGuestVerificationBadge(item.verification_status, lang)}
            ${getGuestDeletionStatusBadge(req.status, lang)}
          </div>
          <div style="font-size:13px; color:var(--color-on-surface-variant); margin-top:6px;">
            <strong>${lang === 'mm' ? escHtml(item.shopName_mm || item.shopName) : escHtml(item.shopName)}</strong>
            · ${escHtml(item.visitDate)} · ${item.guests} ${lang === 'mm' ? 'ဦး' : 'guests'}
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" onclick="ScreenAD05.toggleGuestVerification('${item.id}')" style="height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--color-outline-variant); font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px;">
          ${getIcon(item.verification_status === 'verified' ? 'clock' : 'checkCircle', 13)}
          ${item.verification_status === 'verified'
            ? (lang === 'mm' ? 'စစ်ဆေးဆဲသို့ ပြောင်းမည်' : 'Mark as Verifying')
            : (lang === 'mm' ? 'အတည်ပြုပြီးသတ်မှတ်မည်' : 'Mark as Verified')}
        </button>
      </div>

      <div style="padding:18px 20px; display:flex; flex-direction:column; gap:20px;">
        <!-- Masked Personal Data -->
        <div>
          <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-outline); margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            ${getIcon('lock', 13)}
            <span>${lang === 'mm' ? 'ဖုံးကွယ်ထားသော ကိုယ်ရေးအချက်အလက်များ (ဖွင့်ကြည့်လိုပါက အကြောင်းရင်း မှတ်တမ်းတင်ရမည်)' : 'Masked Personal Data (Reason Logged on Reveal)'}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${piiRow(lang === 'mm' ? 'အမည်' : 'Guest Name', 'name', item.customerName, maskName(item.customerName), isNameRevealed)}
            ${piiRow(lang === 'mm' ? 'ဖုန်းနံပါတ်' : 'Phone', 'phone', item.phone, maskPhone(item.phone), isPhoneRevealed)}
            ${piiRow(lang === 'mm' ? 'အီးမေးလ်' : 'Email', 'email', item.email, maskEmail(item.email), isEmailRevealed)}
          </div>
          ${item.notes ? `<div style="margin-top:8px; font-size:12px; color:var(--color-outline);"><strong>${lang === 'mm' ? 'မှတ်ချက်' : 'Notes'}:</strong> ${escHtml(item.notes)}</div>` : ''}
        </div>

        <!-- 2-Person Deletion Approval & Storage Tracker -->
        <div>
          <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-outline); margin-bottom:10px; display:flex; align-items:center; gap:6px;">
            ${getIcon('shield', 13)}
            <span>${lang === 'mm' ? 'ဧည့်သည်အချက်အလက် ဖျက်သိမ်းခြင်း (၂ ဦး အတည်ပြုမှု)' : 'Guest Deletion Approval & Erasure Progress'}</span>
          </div>
          ${approvalHtml}
        </div>

        <!-- Reveal Audit Log -->
        <div>
          <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--color-outline); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
            ${getIcon('clipboard', 13)}
            <span>${lang === 'mm' ? 'ဖွင့်ကြည့်မှု မှတ်တမ်း' : 'PII Reveal Log'} (${item.reveal_log.length})</span>
          </div>
          ${item.reveal_log.length === 0
            ? `<div style="font-size:12px; color:var(--color-outline); font-style:italic;">${lang === 'mm' ? 'ကိုယ်ရေးအချက်အလက် ဖွင့်ကြည့်မှု မှတ်တမ်း မရှိသေးပါ။' : 'No PII reveal events logged yet.'}</div>`
            : `<div style="display:flex; flex-direction:column; gap:6px;">
                ${item.reveal_log.slice().reverse().map(entry => `
                  <div style="padding:8px 12px; border-radius:8px; background:var(--color-surface-container-low); border:1px solid var(--color-outline-variant); font-size:12px; display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                    <div><strong>${escHtml(entry.field.toUpperCase())}</strong> · ${escHtml(getOperatorName(entry.by))} — <span style="color:var(--color-on-surface-variant);">${escHtml(entry.reason)}</span></div>
                    <span style="font-family:'JetBrains Mono',monospace; font-size:11px; color:var(--color-outline);">${escHtml(entry.at)}</span>
                  </div>
                `).join('')}
              </div>`}
        </div>
      </div>
    `;
  }

  function setActiveTopTab(tab) {
    activeTopTab = tab === 'guest_inquiries' ? 'guest_inquiries' : 'members';
    if (activeTopTab === 'guest_inquiries') {
      selectedDrawerUserId = null;
      selectedReservationId = null;
    }
    render();
  }

  function setGuestSearchBookingNo(val) {
    guestSearchBookingNo = String(val || '');
    render();
    const el = document.getElementById('ad05-guest-search');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }

  function setGuestChannelFilter(val) {
    guestChannelFilter = val || 'ALL';
    render();
  }

  function selectGuestCase(caseId) {
    selectedGuestCaseId = caseId;
    render();
  }

  function setCurrentOperatorId(opId) {
    currentOperatorId = opId || 'adm-001';
    render();
  }

  function toggleGuestVerification(caseId) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item) return;
    item.verification_status = item.verification_status === 'verified' ? 'verifying' : 'verified';
    logAudit('guest_verification_update', 'privacy', item.bookingNo, `Verification status set to ${item.verification_status}`, item.id, 'info');
    Components.toast({
      type: 'success',
      title: I18n.getLang() === 'mm' ? 'စစ်ဆေးမှု အခြေအနေ ပြောင်းပြီးပါပြီ' : 'Verification Updated',
      message: `${item.bookingNo} → ${item.verification_status === 'verified' ? 'Verified' : 'Verifying'}`
    });
    render();
  }

  function openRevealGuestPiiModal(caseId, field) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item) return;
    const isMm = I18n.getLang() === 'mm';
    const labelMap = { name: isMm ? 'အမည်' : 'Guest Name', phone: isMm ? 'ဖုန်းနံပါတ်' : 'Phone', email: isMm ? 'အီးမေးလ်' : 'Email' };
    Components.revealPiiModal({
      title: isMm ? 'ဧည့်သည် ကိုယ်ရေးအချက်အလက် ဖွင့်ကြည့်ရန်' : 'Reveal Guest Personal Data',
      targetLabel: `${item.bookingNo} · ${labelMap[field] || field}`,
      onConfirm: `ScreenAD05.confirmRevealGuestPii('${caseId}', '${field}', r)`
    });
  }

  function confirmRevealGuestPii(caseId, field, reason) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item) return;
    revealedGuestFields.add(`${caseId}:${field}`);
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    item.reveal_log.push({ field, by: currentOperatorId, reason: String(reason || '').trim(), at: now });
    logAudit('guest_pii_reveal', 'privacy', item.bookingNo, `Revealed ${field}: ${reason}`, item.id, 'warning');
    Components.toast({
      type: 'info',
      title: I18n.getLang() === 'mm' ? 'မှတ်တမ်းတင်ပြီး ဖွင့်ပြပြီးပါပြီ' : 'Access Logged & Revealed',
      message: `${item.bookingNo} (${field}) revealed by ${getOperatorName(currentOperatorId)}`
    });
    render();
  }

  function remaskGuestField(caseId, field) {
    revealedGuestFields.delete(`${caseId}:${field}`);
    render();
  }

  function openNewGuestInquiryModal() {
    const lang = I18n.getLang();
    const existing = document.getElementById('ad05-guest-modal');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div id="ad05-guest-modal" style="position:fixed; inset:0; z-index:9600; background:rgba(15,23,42,0.5); display:flex; align-items:center; justify-content:center; padding:16px;" onclick="if(event.target===this)this.remove();">
      <div style="background:var(--color-surface); border-radius:14px; border:1px solid var(--color-outline-variant); width:100%; max-width:460px; padding:22px; box-shadow:0 20px 50px rgba(0,0,0,0.2);">
        <h3 style="margin:0 0 14px; font-size:17px; font-weight:700; color:var(--color-on-surface);">${lang === 'mm' ? 'ဧည့်သည်စုံစမ်းမှု အသစ်ထည့်ရန်' : 'New Guest Inquiry Case'}</h3>
        <div style="display:flex; flex-direction:column; gap:10px; font-size:13px;">
          <label>${lang === 'mm' ? 'ဘွတ်ကင်နံပါတ် *' : 'Booking Number *'}
            <input id="gq-new-no" class="form-input" placeholder="BKG-2026-8950" style="width:100%; box-sizing:border-box; margin-top:4px; height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
          </label>
          <label>${lang === 'mm' ? 'ချန်နယ်' : 'Channel'}
            <select id="gq-new-channel" class="form-select" style="width:100%; margin-top:4px; height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
              <option value="online">${lang === 'mm' ? 'အွန်လိုင်းဧည့်သည်' : 'Online Guest'}</option>
              <option value="phone">${lang === 'mm' ? 'ဖုန်းဘွတ်ကင်' : 'Phone Booking'}</option>
              <option value="walk_in">${lang === 'mm' ? 'လမ်းလျှောက်ဝင်' : 'Walk-in'}</option>
            </select>
          </label>
          <label>${lang === 'mm' ? 'ဆိုင်အမည် *' : 'Shop Name *'}
            <input id="gq-new-shop" class="form-input" placeholder="Golden Duck Restaurant" style="width:100%; box-sizing:border-box; margin-top:4px; height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
          </label>
          <label>${lang === 'mm' ? 'ဧည့်သည်အမည်' : 'Guest Name'}
            <input id="gq-new-name" class="form-input" placeholder="Zaw Min" style="width:100%; box-sizing:border-box; margin-top:4px; height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
          </label>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <label>${lang === 'mm' ? 'ဖုန်း' : 'Phone'}
              <input id="gq-new-phone" class="form-input" placeholder="+95 9 ..." style="width:100%; box-sizing:border-box; margin-top:4px; height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
            </label>
            <label>${lang === 'mm' ? 'အီးမေးလ်' : 'Email'}
              <input id="gq-new-email" class="form-input" placeholder="guest@example.com" style="width:100%; box-sizing:border-box; margin-top:4px; height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--color-outline-variant);">
            </label>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('ad05-guest-modal').remove();">${lang === 'mm' ? 'ပယ်ဖျက်မည်' : 'Cancel'}</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="ScreenAD05.submitNewGuestInquiry()">${lang === 'mm' ? 'သိမ်းဆည်းမည်' : 'Create Case'}</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(wrap.firstElementChild);
  }

  function submitNewGuestInquiry() {
    const bookingNo = (document.getElementById('gq-new-no')?.value || '').trim();
    const channel = document.getElementById('gq-new-channel')?.value || 'online';
    const shopName = (document.getElementById('gq-new-shop')?.value || '').trim();
    if (!bookingNo || !shopName) {
      Components.toast({ type: 'error', code: 'VALIDATION_REQUIRED', requestId: Components.makeRequestId(), title: 'Missing Fields', message: 'Booking Number and Shop Name are required.' });
      return;
    }
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const id = 'gq-' + Date.now().toString(36);
    guestInquiries.unshift({
      id,
      bookingNo,
      channel,
      shopName,
      shopName_mm: shopName,
      visitDate: now,
      guests: 2,
      customerName: (document.getElementById('gq-new-name')?.value || 'Guest').trim(),
      phone: (document.getElementById('gq-new-phone')?.value || '+95 9 000 000 000').trim(),
      email: (document.getElementById('gq-new-email')?.value || 'guest@example.com').trim(),
      verification_status: 'verifying',
      createdAt: now,
      notes: 'Created from AD-05 Guest Inquiry intake.',
      reveal_log: [],
      deletion_request: {
        status: 'none', requested_by: null, requested_at: null, request_reason: '',
        approved_by: null, approved_at: null, returned_by: null, return_reason: '',
        deadline: null, completed_at: null, storage_tasks: []
      }
    });
    selectedGuestCaseId = id;
    document.getElementById('ad05-guest-modal')?.remove();
    Components.toast({ type: 'success', title: 'Inquiry Created', message: `${bookingNo} added for verification.` });
    render();
  }

  function openGuestDeletionRequestModal(caseId) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item) return;
    const lang = I18n.getLang();
    const existing = document.getElementById('ad05-guest-modal');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div id="ad05-guest-modal" style="position:fixed; inset:0; z-index:9600; background:rgba(15,23,42,0.5); display:flex; align-items:center; justify-content:center; padding:16px;" onclick="if(event.target===this)this.remove();">
      <div style="background:var(--color-surface); border-radius:14px; border:1px solid var(--color-outline-variant); width:100%; max-width:460px; padding:22px; box-shadow:0 20px 50px rgba(0,0,0,0.2);">
        <h3 style="margin:0 0 8px; font-size:17px; font-weight:700; color:var(--color-error);">${lang === 'mm' ? 'ဧည့်သည်အချက်အလက် ဖျက်သိမ်းရန် တောင်းဆိုမှု' : 'Request Guest Data Deletion'}</h3>
        <div style="font-size:12.5px; color:var(--color-on-surface-variant); margin-bottom:12px;">
          ${lang === 'mm' ? `${escHtml(item.bookingNo)} အတွက် ၂ ဦးမြောက် အတည်ပြုသူ၏ ခွင့်ပြုချက် လိုအပ်ပါမည်။ (နောက်ဆုံးရက်: +၃၀ ရက်)` : `Requires 2nd approver sign-off before erasing ${escHtml(item.bookingNo)} (deadline: +30 days).`}
        </div>
        <textarea id="gq-del-reason" class="form-textarea" rows="3" placeholder="${lang === 'mm' ? 'ဖျက်သိမ်းရသည့် အကြောင်းရင်း...' : 'Reason for guest erasure request...'}" style="width:100%; box-sizing:border-box; padding:10px; border-radius:8px; border:1px solid var(--color-outline-variant);"></textarea>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('ad05-guest-modal').remove();">${lang === 'mm' ? 'ပယ်ဖျက်မည်' : 'Cancel'}</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="ScreenAD05.submitGuestDeletionRequest('${caseId}')">${lang === 'mm' ? 'တောင်းဆိုမည်' : 'Submit Request'}</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(wrap.firstElementChild);
  }

  function submitGuestDeletionRequest(caseId) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item) return;
    const reason = (document.getElementById('gq-del-reason')?.value || '').trim();
    if (!reason) {
      Components.toast({ type: 'error', code: 'REASON_REQUIRED', requestId: Components.makeRequestId(), title: 'Reason Required', message: 'Please enter a reason for the deletion request.' });
      return;
    }
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    item.deletion_request = {
      status: 'pending_approval',
      requested_by: currentOperatorId,
      requested_at: now,
      request_reason: reason,
      approved_by: null,
      approved_at: null,
      returned_by: null,
      return_reason: '',
      deadline: addDaysIso(null, 30),
      completed_at: null,
      storage_tasks: [
        { target: 'Primary DB', status: 'pending', updated_at: '—' },
        { target: 'Analytics & Logs', status: 'pending', updated_at: '—' },
        { target: 'Spaces Parquet Backup', status: 'pending', updated_at: '—' },
        { target: 'Email Provider', status: 'pending', updated_at: '—' }
      ]
    };
    document.getElementById('ad05-guest-modal')?.remove();
    Components.toast({ type: 'info', title: 'Pending 2nd Approval', message: `${item.bookingNo} deletion request sent to another approver.` });
    render();
  }

  function approveGuestDeletionRequest(caseId) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item || item.deletion_request.status !== 'pending_approval') return;
    if (item.deletion_request.requested_by === currentOperatorId) {
      Components.toast({
        type: 'error',
        code: 'SELF_APPROVAL_BLOCKED',
        requestId: Components.makeRequestId(),
        title: I18n.getLang() === 'mm' ? 'ကိုယ်တိုင် အတည်ပြုခွင့်မရှိပါ' : 'Self-Approval Blocked',
        message: I18n.getLang() === 'mm' ? 'တောင်းဆိုသူနှင့် မတူညီသော ၂ ဦးမြောက် အတည်ပြုသူ (adm-002) သို့ ပြောင်းပါ။' : 'A different operator must approve this deletion request.'
      });
      return;
    }
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    item.deletion_request.status = 'approved';
    item.deletion_request.approved_by = currentOperatorId;
    item.deletion_request.approved_at = now;
    item.deletion_request.storage_tasks = [
      { target: 'Primary DB', status: 'completed', updated_at: now },
      { target: 'Analytics & Logs', status: 'in_progress', updated_at: now },
      { target: 'Spaces Parquet Backup', status: 'pending', updated_at: '—' },
      { target: 'Email Provider', status: 'pending', updated_at: '—' }
    ];
    logAudit('guest_deletion_approved', 'privacy', item.bookingNo, `Approved by ${currentOperatorId} (2-person rule)`, item.id, 'critical');
    Components.toast({ type: 'success', title: I18n.getLang() === 'mm' ? 'အတည်ပြုပြီးပါပြီ' : 'Deletion Approved', message: `Per-storage erasure tracking started (deadline: ${item.deletion_request.deadline}).` });
    render();
  }

  function openReturnGuestDeletionModal(caseId) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item || item.deletion_request.status !== 'pending_approval') return;
    if (item.deletion_request.requested_by === currentOperatorId) {
      Components.toast({
        type: 'error',
        code: 'SELF_APPROVAL_BLOCKED',
        requestId: Components.makeRequestId(),
        title: I18n.getLang() === 'mm' ? 'ကိုယ်တိုင် ပြန်ပို့ခွင့်မရှိပါ' : '2nd Approver Required',
        message: I18n.getLang() === 'mm' ? 'ပြန်လည်ပေးပို့ရန် အခြားအတည်ပြုသူ (adm-002) သို့ ပြောင်းပါ။' : 'Switch to a different operator to review or return this request.'
      });
      return;
    }
    const lang = I18n.getLang();
    const existing = document.getElementById('ad05-guest-modal');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div id="ad05-guest-modal" style="position:fixed; inset:0; z-index:9600; background:rgba(15,23,42,0.5); display:flex; align-items:center; justify-content:center; padding:16px;" onclick="if(event.target===this)this.remove();">
      <div style="background:var(--color-surface); border-radius:14px; border:1px solid var(--color-outline-variant); width:100%; max-width:460px; padding:22px; box-shadow:0 20px 50px rgba(0,0,0,0.2);">
        <h3 style="margin:0 0 8px; font-size:17px; font-weight:700; color:var(--color-on-surface);">${lang === 'mm' ? 'တောင်းဆိုမှု ပြန်လည်ပေးပို့ရန်' : 'Return Deletion Request'}</h3>
        <textarea id="gq-ret-reason" class="form-textarea" rows="3" placeholder="${lang === 'mm' ? 'ပြန်ပို့ရသည့် အကြောင်းရင်း (မဖြစ်မနေ) *' : 'Reason for returning this request (required) *'}" style="width:100%; box-sizing:border-box; padding:10px; border-radius:8px; border:1px solid var(--color-outline-variant);"></textarea>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('ad05-guest-modal').remove();">${lang === 'mm' ? 'ပယ်ဖျက်မည်' : 'Cancel'}</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="ScreenAD05.submitReturnGuestDeletionRequest('${caseId}')">${lang === 'mm' ? 'ပြန်ပို့မည်' : 'Confirm Return'}</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(wrap.firstElementChild);
  }

  function submitReturnGuestDeletionRequest(caseId) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item) return;
    const reason = (document.getElementById('gq-ret-reason')?.value || '').trim();
    if (!reason) {
      Components.toast({ type: 'error', code: 'REASON_REQUIRED', requestId: Components.makeRequestId(), title: 'Reason Required', message: 'Please enter a reason before returning this request.' });
      return;
    }
    item.deletion_request.status = 'returned';
    item.deletion_request.returned_by = currentOperatorId;
    item.deletion_request.return_reason = reason;
    document.getElementById('ad05-guest-modal')?.remove();
    Components.toast({ type: 'info', title: 'Request Returned', message: `${item.bookingNo} returned with reason.` });
    render();
  }

  function retryGuestStorageTask(caseId, taskIdx) {
    const item = guestInquiries.find(g => g.id === caseId);
    if (!item || !item.deletion_request.storage_tasks[taskIdx]) return;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const task = item.deletion_request.storage_tasks[taskIdx];
    task.status = 'completed';
    task.updated_at = now;
    if (item.deletion_request.storage_tasks.every(t => t.status === 'completed')) {
      item.deletion_request.completed_at = now;
    }
    logAudit('guest_storage_retry', 'privacy', item.bookingNo, `Retried ${task.target} → completed`, item.id, 'info');
    Components.toast({ type: 'success', title: I18n.getLang() === 'mm' ? 'ပြန်လည်ကြိုးစားမှု အောင်မြင်ပါသည်' : 'Retry Succeeded', message: `${task.target} marked Completed.` });
    render();
  }

  // ── StateDock Configuration (8 authentic states) ──────────────
  const demoStates = {
    title: 'AD-05 User Management',
    currentState: () => {
      if (selectedReservationId) return 'resv_detail_modal';
      if (selectedDrawerUserId === 'usr-3') return 'no_show_risk';
      if (selectedDrawerUserId) return 'user_detail_drawer';
      if (searchQuery === '__empty_match__') return 'empty_results';
      if (statusFilter === 'suspended') return 'suspended_queue';
      if (statusFilter === 'deleted') return 'pdpa_deleted_queue';
      if (providerFilter === 'google' || providerFilter === 'facebook') return 'sso_user_view';
      return 'all_users';
    },
    actions: [
      {
        label: 'Open User Detail Drawer (Alex / ဦးကျော်ဇေယျ)',
        icon: 'user',
        primary: true,
        closeDrawer: true,
        helpMm: 'အသုံးပြုသူ ကိုယ်ရေးအချက်အလက်၊ သဘောတူညီချက်များနှင့် ဘွတ်ကင်မှတ်တမ်း အံဆွဲဖွင့်ခြင်း',
        action: () => openDrawer('usr-1')
      },
      {
        label: 'Open Reservation Detail Modal (RES-2026-001)',
        icon: 'fileText',
        primary: true,
        closeDrawer: true,
        helpMm: 'ဘွတ်ကင်အသေးစိတ် အချက်အလက် ၁၀ ချက် မိုဒယ်ဖွင့်ခြင်း',
        action: () => {
          openDrawer('usr-1');
          openReservationModal('RES-2026-001');
        }
      },
      {
        label: 'Open Suspend Modal (May Thet Hnin - Invariant Kept)',
        icon: 'alertTriangle',
        closeDrawer: true,
        helpMm: 'ဘွတ်ကင်များ ဆက်လက်ထိန်းသိမ်းမည့် အကောင့်ယာယီရပ်ဆိုင်းခြင်း မိုဒယ်ဖွင့်ခြင်း',
        action: () => promptSuspend('usr-2')
      },
      {
        label: 'Open Reactivate Modal (Ko Zaw - Mandatory Reason)',
        icon: 'checkCircle',
        closeDrawer: true,
        helpMm: 'အကြောင်းရင်း ထည့်သွင်းရန်လိုအပ်သော အကောင့်ပြန်ဖွင့်ခြင်း မိုဒယ်ဖွင့်ခြင်း',
        action: () => promptReactivate('usr-3')
      },
      {
        label: 'Open Delete Modal with Future Bookings (Alex - 2 Bookings)',
        icon: 'trash',
        closeDrawer: true,
        helpMm: 'ဖျက်သိမ်းမည့် နောင်လာမည့် ဘွတ်ကင်များ စာရင်းပါသော အကောင့်ဖျက်သိမ်းခြင်း မိုဒယ်ဖွင့်ခြင်း',
        action: () => promptDelete('usr-1')
      },
      {
        label: 'Reset All Filters & Close Overlays',
        icon: 'refresh',
        helpMm: 'စစ်ထုတ်မှုများနှင့် အံဆွဲများအားလုံးကို မူလအတိုင်း ပြန်ထားခြင်း',
        action: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          resetFilters();
        }
      }
    ],
    states: [
      {
        id: 'all_users',
        label: '[Baseline] All Registered Users Directory',
        icon: 'checkCircle',
        helpMm: 'မှတ်ပုံတင်ထားသော အသုံးပြုသူ အားလုံး စာရင်း',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          resetFilters();
        }
      },
      {
        id: 'user_detail_drawer',
        label: '[Drawer] User Profile, Consents & 4-Metric Summary',
        icon: 'user',
        helpMm: 'အသုံးပြုသူ ကိုယ်ရေးအကျဉ်းနှင့် ဥပဒေရေးရာ သဘောတူညီချက်များ',
        apply: () => {
          resetFilters();
          openDrawer('usr-1');
        }
      },
      {
        id: 'user_audit_logs_tab',
        label: '[Drawer Tab] User Operation Logs (90 Days / 10 Items)',
        icon: 'clipboard',
        helpMm: 'အသုံးပြုသူဆိုင်ရာ စနစ်မှတ်တမ်း (Operation Logs Tab)',
        apply: () => {
          resetFilters();
          openDrawer('usr-3');
          setDrawerActiveTab('operation_logs');
        }
      },
      {
        id: 'resv_detail_modal',
        label: '[Modal] 10-Item Single Reservation Snapshot',
        icon: 'fileText',
        helpMm: 'ဘွတ်ကင်တစ်ခုချင်းစီ၏ အသေးစိတ် မိုဒယ်',
        apply: () => {
          openDrawer('usr-1');
          openReservationModal('RES-2026-001');
        }
      },
      {
        id: 'no_show_risk',
        label: '[Risk] High No-Show Offender (Ko Zaw - 5 No-shows)',
        icon: 'clock',
        helpMm: 'မလာရောက်မှုများပြားသော အသုံးပြုသူ အန္တရာယ်စစ်ဆေးခြင်း',
        apply: () => {
          resetFilters();
          openDrawer('usr-3');
        }
      },
      {
        id: 'sso_user_view',
        label: '[SSO] Google/Facebook SSO Provider Filter',
        icon: 'shield',
        helpMm: 'Google / Facebook SSO အကောင့်များ စစ်ထုတ်ခြင်း',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          setProviderFilter('google');
        }
      },
      {
        id: 'suspended_queue',
        label: '[Governance] Suspended Accounts Queue',
        icon: 'alertTriangle',
        helpMm: 'ယာယီ ရပ်ဆိုင်းထားသော အကောင့်များ',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          setStatusFilter('suspended');
        }
      },
      {
        id: 'pdpa_deleted_queue',
        label: '[PDPA] 30-Day Erasure Queue',
        icon: 'x',
        helpMm: 'PDPA မူဝါဒအရ ဖျက်ဆီးထားသော အကောင့်များ',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          setStatusFilter('deleted');
        }
      },
      {
        id: 'account_deleted_banner',
        label: '[Notice] Persistent Deletion Banner (msg.success.account_deleted)',
        icon: 'alertCircle',
        helpMm: 'အကောင့်ဖျက်သိမ်းမှု ပြီးမြောက်ကြောင်း မပျောက်ပျက်မည့် သတိပေးဘန်နာ',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          resetFilters();
          deletedAccountNotice = {
            userId: 'usr-7',
            userName: 'Kyaw Swar',
            userName_mm: 'ကိုကျော်စွာ',
            userEmail: 'kyawswar@gmail.com',
            timestamp: '2026-06-15 09:00:00',
            cancelledCount: 1,
            reason: 'User requested PDPA Section 24 erasure'
          };
          if (deletedNoticeTimer) clearTimeout(deletedNoticeTimer);
          deletedNoticeTimer = setTimeout(() => {
            dismissDeletedBanner();
          }, 6000);
        }
      },
      {
        id: 'empty_results',
        label: '[Empty] Zero Match Search Filter',
        icon: 'search',
        helpMm: 'ကိုက်ညီမှုမရှိသော ကွက်လပ် အခြေအနေ',
        apply: () => {
          activeTopTab = 'members';
          selectedDrawerUserId = null;
          selectedReservationId = null;
          setSearch('__empty_match__');
        }
      },
      {
        id: 'guest_inquiry_tab',
        label: '[Guest] Inquiry Tab (2-Person Approval & Masked PII)',
        icon: 'shield',
        helpMm: 'ဧည့်သည်စုံစမ်းမှု၊ PII ဖုံးကွယ်မှုနှင့် ၂ ဦး အတည်ပြုမှု',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          activeTopTab = 'guest_inquiries';
          selectedGuestCaseId = 'gq-001';
          currentOperatorId = 'adm-001';
          render();
        }
      },
      {
        id: 'guest_storage_tracker',
        label: '[Guest] Per-Storage Deletion Tracker (Retry Demo)',
        icon: 'database',
        helpMm: 'သိုလှောင်မှုနေရာအလိုက် ဖျက်သိမ်းမှု အခြေအနေနှင့် Retry',
        apply: () => {
          selectedDrawerUserId = null;
          selectedReservationId = null;
          activeTopTab = 'guest_inquiries';
          selectedGuestCaseId = 'gq-003';
          currentOperatorId = 'adm-002';
          render();
        }
      }
    ],
    renderDiagnostics: () => {
      const stats = getStats();
      const highNoShows = userList.filter(u => u.no_show_count >= 3).length;
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-05 User Management</strong></div>
          <div>Total Users: <strong>${stats.total}</strong></div>
          <div>Status: <strong style="color:var(--color-secondary);">${stats.active} Active</strong> | <strong style="color:var(--color-warning);">${stats.suspended} Suspended</strong> | <strong style="color:var(--color-error);">${stats.deleted} Deleted</strong></div>
          <div>High No-show Risk (≥3): <strong style="${highNoShows > 0 ? 'color:var(--color-error);' : 'color:var(--color-secondary);'}">${highNoShows} Users</strong></div>
          <div>PDPA Unmasked Count: <strong>${unmaskedUserIds.size}</strong></div>
          <div>Invariant: <strong>Active Bookings Kept on Suspension</strong></div>
        </div>
      `;
    }
  };

  return {
    render,
    setSearch,
    setStatusFilter,
    setProviderFilter,
    setDateRange,
    onRegDateFromChange,
    onRegDateToChange,
    onDrawerDateFromChange,
    onDrawerDateToChange,
    getDateFrom,
    getDateTo,
    resetFilters,
    openDrawer,
    closeDrawer,
    updateDrawerBody,
    setDrawerActiveTab,
    getDrawerActiveTab: () => drawerActiveTab,
    setDrawerHistoryFilter,
    resetDrawerHistoryFilters,
    setDrawerHistoryPage,
    openReservationModal,
    closeReservationModal,
    switchResvModalTab,
    toggleEmailUnmask,
    promptSuspend,
    updateSuspendReason,
    executeSuspend,
    promptReactivate,
    updateReactivateReason,
    executeReactivate,
    promptPasswordReset,
    executePasswordReset,
    promptForceLogout,
    updateForceLogoutReason,
    executeForceLogout,
    promptDelete,
    updateDeleteReason,
    executeDelete,
    dismissDeletedBanner,
    setActiveTopTab,
    setGuestSearchBookingNo,
    setGuestChannelFilter,
    selectGuestCase,
    setCurrentOperatorId,
    toggleGuestVerification,
    openRevealGuestPiiModal,
    confirmRevealGuestPii,
    remaskGuestField,
    openNewGuestInquiryModal,
    submitNewGuestInquiry,
    openGuestDeletionRequestModal,
    submitGuestDeletionRequest,
    approveGuestDeletionRequest,
    openReturnGuestDeletionModal,
    submitReturnGuestDeletionRequest,
    retryGuestStorageTask,
    demoStates
  };
})();

window.ScreenAD05 = ScreenAD05;
window.ScreenAD05DemoStates = ScreenAD05.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-05', ScreenAD05.demoStates);
  StateDock.register('/admin/users', ScreenAD05.demoStates);
}
