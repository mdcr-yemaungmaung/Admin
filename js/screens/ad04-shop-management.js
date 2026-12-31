/* ============================================================
   EzBookNow Screen AD-04 — Shop Registration & Management
   Fully aligned with Basic Design §3.36, variant DESIGN.md & Components.icon() system
   - Colors: Deep Navy (var(--color-primary))), Vibrant Lime (var(--color-secondary-container))) CTAs, Crisp Off-white (var(--color-bg)))
   - Typography: Outfit (Headlines & Numbers), Inter (Body & Controls)
   - Layout Pattern: Full-width List View -> Full-width Detail View
   ============================================================ */

const ScreenAD04 = (() => {

  // ── Subscription Plan Specs (BD §3.3 & DB §3.3) ───────────────
  const planSpecs = {
    trial:    { name: 'Trial',    quota: null, base: 0,     overage: 0,   extraShop: 0,     shopLimit: null, maxStaff: null, days: 60 },
    starter:  { name: 'Starter',  quota: 75,   base: 30000, overage: 350, extraShop: null,  shopLimit: 1,    maxStaff: null, days: null },
    standard: { name: 'Standard', quota: null, base: 70000, overage: 0,   extraShop: 50000, shopLimit: null, maxStaff: null, days: null }
  };

  // ── Module State ───────────────────────────────────────────────
  let currentAdminRole = 'system_admin'; // 'system_admin' (Full Access) | 'operator' (Read-only on Privileged Actions)
  let topLevelView     = 'shops';        // 'shops' | 'owners' (Owners & Contracts)
  let selectedShopId   = '';
  let activeTab        = 'info';
  let filterStatus     = 'all';
  let filterPlan       = 'all';
  let filterArea       = 'all';
  let searchQuery      = '';
  let ownerSearchQuery = '';
  let ownerFilterStatus= 'all';          // 'all', 'trial_ended', 'upgrade_suggested', 'trial', 'active', 'suspended', 'cancelled'
  const PAGE_SIZE      = 5;              // 5 items per page for immediate visibility & testing
  let currentShopPage  = 1;
  let currentOwnerPage = 1;

  // Dynamic ISO timestamp helper: returns an ISO string n days ago at specified hour/min
  function daysAgo(n, hour = 10, min = 0) {
    const d = new Date(Date.now() - n * 24 * 60 * 60 * 1000);
    d.setHours(hour, min, 0, 0);
    return d.toISOString();
  }

  // ── Localization Helpers ───────────────────────────────────────
  function getLang() {
    return (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
  }

  function t(en, mm) {
    return getLang() === 'mm' ? (mm || en) : en;
  }

  function getAreaLabel(area) {
    if (getLang() !== 'mm' || !area) return area || '';
    const map = {
      'Bahan': 'ဗဟန်း',
      'Kamayut': 'ကမာရွတ်',
      'Sanchaung': 'စမ်းချောင်း',
      'Dagon': 'ဒဂုံ',
      'Mayangone': 'မရမ်းကုန်း',
      'Kyauktada': 'ကျောက်တံတား',
      'Yankin': 'ရန်ကင်း',
      'Botataung': 'ဗိုလ်တထောင်',
      'Lanmadaw': 'လမ်းမတော်',
      'Latha': 'လသာ'
    };
    return map[area] || area;
  }

  function planLabel(plan) {
    const key = String(plan || '').toLowerCase();
    const map = {
      trial: t('Trial', 'စမ်းသပ်ကာလ'),
      starter: t('Starter', 'အခြေခံအစီအစဉ်'),
      standard: t('Standard', 'စံအစီအစဉ်')
    };
    return map[key] || plan;
  }

  function getOperatorDisplay(op) {
    if (!op || getLang() !== 'mm') return op || '';
    return op
      .replace('(System Admin)', '(စနစ်စီမံခန့်ခွဲသူ)')
      .replace('(Operator)', '(အော်ပရေတာ)')
      .replace('Staff Session', 'ဝန်ထမ်းအသုံးပြုမှု')
      .replace('Owner Session', 'ပိုင်ရှင်အသုံးပြုမှု')
      .replace('Subscription Batch', 'စာချုပ်စနစ် Batch');
  }

  // Locale-aware Shop Name and Address helpers (BD §3.36 ⓪ & DB §3.6: name is unified, address_mm is optional)
  function getShopName(shop) {
    if (!shop) return '';
    return shop.name;
  }

  function getShopAddress(shop) {
    if (!shop) return '';
    const lang = getLang();
    if (lang === 'mm' && shop.address_mm) return shop.address_mm;
    return shop.address;
  }

  // ── Mock Data (Aligned with DB schema: shops, owners, subscriptions, subscription_usages) ──
  const deletedSlugs = ['old-bistro-yangon', 'sunset-cafe-archive'];
  const shopContactCases = [
    { id: 'CASE-401', shop_id: 'shop-004', shop_name: 'Spice Route', booking_ref: 'RES-88102', channel: 'Phone', source: 'Escalated from Shop (S-09)', reason: 'Email missing', status: 'pending', updated_at: '2026-07-20' },
    { id: 'CASE-402', shop_id: 'shop-004', shop_name: 'Spice Route', booking_ref: 'RES-88119', channel: 'Phone', source: 'Escalated from Shop (S-09)', reason: 'Email bounced (550)', status: 'pending', updated_at: '2026-07-20' },
    { id: 'CASE-403', shop_id: 'shop-003', shop_name: 'Sakura Garden', booking_ref: 'RES-88205', channel: 'Phone', source: 'Shop Handled (S-09)', reason: 'Email missing', status: 'resolved', updated_at: '2026-07-18' },
    { id: 'CASE-404', shop_id: 'shop-001', shop_name: 'The Glass Pavilion', booking_ref: 'RES-88341', channel: 'Phone', source: 'Escalated from Shop (S-09)', reason: 'Email delivery failed', status: 'pending', updated_at: '2026-07-21' }
  ];
  const pendingBillingReviews = [
    { id: 'REV-101', owner_id: 'own-002', shop_name: 'Golden Mandalay', month: '2026-07', type: 'late_synced_visit', visits: 3, estimated_mmk: 1050, reason: 'Arrived after 2026-07-08 BAT-12 finalization', status: 'pending_review' },
    { id: 'REV-102', owner_id: 'own-001', shop_name: 'The Glass Pavilion', month: '2026-06', type: 'deferred_start_month', visits: 12, estimated_mmk: 4200, reason: 'Paid start-month quota/overage allocation pending decision', status: 'pending_review' }
  ];

  let shops = [
    {
      id: 'shop-001', name: 'The Glass Pavilion',
      application_no: 'A20260115-9K2F', slug: 'the-glass-pavilion',
      area: 'Bahan',
      phone: '+95 9 123 456 789', email: 'info@glasspavilion.com',
      address: '123 Inya Road, Bahan, Yangon', address_mm: 'အမှတ် ၁၂၃၊ အင်းယားလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8152', longitude: '96.1561',
      registered_at: '2026-01-15',
      total_bookings: 1240, recent_30d_bookings: 142,
      status: 'active', plan: 'standard',
      subscription_status: 'active',
      owner_id: 'own-001',
      owner_name: 'Ko Aung Myat',
      owner_email: 'aung@glasspavilion.com',
      quota: null, used_quota: 184, overage_unit_mmk: 0, monthly_base_mmk: 70000, next_billing: '2026-08-01',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-001', name: 'Ko Aung Myat',  email: 'aung@glasspavilion.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(1, 18, 30) },
        { id: 'acc-002', name: 'Ma Thida',       email: 'thida@glasspavilion.com', role: 'shop_staff', status: 'active', other_shops: ['The Glass Lounge & Bar'], last_login_at: daysAgo(2, 14, 0) },
        { id: 'acc-003', name: 'Ko Zaw Lin',     email: 'zaw@glasspavilion.com',   role: 'shop_staff', status: 'suspended', other_shops: [], last_login_at: daysAgo(40, 9, 0) }
      ],
      subscription_usages: [
        { id:'su-101', usage_month:'2026-07', plan:'Standard', shop_count: 2, completed_visits: 184, quota_visits: null, excess_visits: 0, base_amount: 70000, extra_shop_fee: 50000, excess_amount: 0, total_amount: 120000, is_finalized: true },
        { id:'su-102', usage_month:'2026-06', plan:'Standard', shop_count: 2, completed_visits: 165, quota_visits: null, excess_visits: 0, base_amount: 70000, extra_shop_fee: 50000, excess_amount: 0, total_amount: 120000, is_finalized: true },
        { id:'su-103', usage_month:'2026-08', plan:'Standard', shop_count: 2, completed_visits: 92,  quota_visits: null, excess_visits: 0, base_amount: 70000, extra_shop_fee: 50000, excess_amount: 0, total_amount: 120000, is_finalized: false }
      ],
      audit_log: [
        { id:'al-001', action:'plan_changed', severity:'warning', desc:'Plan changed Starter → Standard (Effective 1st of next month)', desc_mm:'အစီအစဉ်ကို အခြေခံအစီအစဉ် မှ စံအစီအစဉ် သို့ ပြောင်းလဲခဲ့သည် (နောက်လ ၁ ရက်နေ့တွင် စတင်အသက်ဝင်မည်)', operator:'Ko Aung (System Admin)', target_user:'aung@glasspavilion.com', ts: daysAgo(3, 10, 0) },
        { id:'al-002', action:'staff_login', severity:'info', desc:'Staff login success from corporate IP 103.25.11.88', desc_mm:'လုပ်ငန်း IP 103.25.11.88 မှ ဝန်ထမ်းအကောင့် ဝင်ရောက်မှု အောင်မြင်သည်', operator:'Staff Session', target_user:'thida@glasspavilion.com', ts: daysAgo(2, 14, 0) },
        { id:'al-003', action:'account_suspended', severity:'critical', desc:'zaw@glasspavilion.com suspended — Unauthorized access attempt', desc_mm:'zaw@glasspavilion.com ကို ဆိုင်းငံ့ခဲ့သည် — ခွင့်ပြုချက်မဲ့ ဝင်ရောက်ရန် ကြိုးပမ်းမှု', operator:'Ko Aung (System Admin)', target_user:'zaw@glasspavilion.com', ts: daysAgo(14, 15, 20) },
        { id:'al-004', action:'password_reset', severity:'warning', desc:'Password reset email dispatched to owner (MAIL-18)', desc_mm:'ဆိုင်ပိုင်ရှင်ထံ စကားဝှက်ပြန်လည်သတ်မှတ်ရန် အီးမေးလ် ပေးပို့ခဲ့သည် (MAIL-18)', operator:'Ko Aung (System Admin)', target_user:'aung@glasspavilion.com', ts: daysAgo(19, 11, 30) },
        { id:'al-005', action:'status_changed', severity:'info', desc:'Status: approved → active (Public booking reception started)', desc_mm:'အခြေအနေ- အတည်ပြုပြီး → ဖွင့်လှစ်ထားသည် (အများပြည်သူ ဘွတ်ကင်လက်ခံမှု စတင်သည်)', operator:'Ko Aung (System Admin)', target_user:null, ts: daysAgo(60, 9, 0) }
      ]
    },
    {
      id: 'shop-002', name: 'Golden Mandalay',
      application_no: 'A20260210-4H1L', slug: 'golden-mandalay',
      area: 'Kamayut',
      phone: '+95 9 234 567 890', email: 'info@goldenmandalay.com',
      address: '45 University Avenue, Kamayut, Yangon', address_mm: 'အမှတ် ၄၅၊ တက္ကသိုလ်ရိပ်သာလမ်း၊ ကမာရွတ်မြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8280', longitude: '96.1384',
      registered_at: '2026-02-10',
      total_bookings: 874, recent_30d_bookings: 84,
      status: 'active', plan: 'starter',
      subscription_status: 'active',
      owner_id: 'own-002',
      owner_name: 'Daw Khin Mya',
      owner_email: 'khin@goldenmandalay.com',
      quota: 75, used_quota: 195, overage_unit_mmk: 350, monthly_base_mmk: 30000, next_billing: '2026-08-01',
      upgrade_suggested: true, // BD §3.36 ③: Starter contract averaging >=190 visits (192 avg)
      upgrade_suggested_reason: 'Starter plan averaging 192 visits/month (>=190 threshold). Upgrade to Standard recommended to eliminate overage costs.',
      upgrade_suggested_reason_mm: 'အခြေခံအစီအစဉ်တွင် တစ်လပျမ်းမျှ လာရောက်မှု ၁၉၂ ကြိမ် (သတ်မှတ်ချက် >= ၁၉၀ ကြိမ်) ရှိနေပါသည်။ အပိုကြေးကုန်ကျမှုများကို လျှော့ချရန် စံအစီအစဉ်သို့ အဆင့်မြှင့်တင်ရန် အကြံပြုပါသည်။',
      accounts: [
        { id: 'acc-004', name: 'Daw Khin Mya', email: 'khin@goldenmandalay.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(2, 20, 0) }
      ],
      subscription_usages: [
        { id:'su-201', usage_month:'2026-07', plan:'Starter', shop_count: 1, completed_visits: 182, quota_visits: 75, excess_visits: 107, base_amount: 30000, extra_shop_fee: 0, excess_amount: 37450, total_amount: 67450, is_finalized: true },
        { id:'su-202', usage_month:'2026-06', plan:'Starter', shop_count: 1, completed_visits: 178, quota_visits: 75, excess_visits: 103, base_amount: 30000, extra_shop_fee: 0, excess_amount: 36050, total_amount: 66050, is_finalized: true },
        { id:'su-203', usage_month:'2026-08', plan:'Starter', shop_count: 1, completed_visits: 84,  quota_visits: 75, excess_visits: 9,   base_amount: 30000, extra_shop_fee: 0, excess_amount: 3150,  total_amount: 33150, is_finalized: false }
      ],
      audit_log: [
        { id:'al-004', action:'upgrade_proposal_logged', severity:'info', desc:'Operator outreach recorded: Recommended Standard plan (182 visits/mo)', desc_mm:'အော်ပရေတာ ဆက်သွယ်အကြံပြုမှု မှတ်တမ်းတင်ပြီး- စံအစီအစဉ်ကို အကြံပြုခဲ့သည် (၁ လ ၁၈၂ ကြိမ်)', operator:'Ko Aung (System Admin)', target_user:'khin@goldenmandalay.com', ts: daysAgo(2, 16, 0) },
        { id:'al-004b', action:'staff_login', severity:'info', desc:'Owner login success from mobile device IP 101.50.22.11', desc_mm:'မိုဘိုင်းစက်ပစ္စည်း IP 101.50.22.11 မှ ပိုင်ရှင်အကောင့် ဝင်ရောက်မှု အောင်မြင်သည်', operator:'Owner Session', target_user:'khin@goldenmandalay.com', ts: daysAgo(2, 20, 0) },
        { id:'al-004c', action:'status_changed', severity:'info', desc:'Status: approved → active (Reception started by operator)', desc_mm:'အခြေအနေ- အတည်ပြုပြီး → ဖွင့်လှစ်ထားသည် (အော်ပရေတာမှ ဘွတ်ကင်လက်ခံမှု စတင်ခဲ့သည်)', operator:'Ko Aung (System Admin)', target_user:null, ts: daysAgo(45, 9, 0) }
      ]
    },
    {
      id: 'shop-003', name: 'Sakura Garden',
      application_no: 'A20260305-7R9W', slug: 'sakura-garden',
      area: 'Sanchaung',
      phone: '+95 9 345 678 901', email: 'hello@sakuragarden.com',
      address: '78 Bargayar Road, Sanchaung, Yangon', address_mm: 'အမှတ် ၇၈၊ ဗားဂရာလမ်း၊ စမ်းချောင်းမြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8021', longitude: '96.1332',
      registered_at: '2026-03-05',
      total_bookings: 512, recent_30d_bookings: 38,
      status: 'suspended', plan: 'starter',
      subscription_status: 'active',
      publishing_requirements: {
        business_hours: true,
        valid_tables: true,
        published_menus: false // Missing 1+ published menus! Triggers revert to approved (Prep) per BD §3.36 ① & §3.27.1
      },
      owner_id: 'own-003',
      owner_name: 'Ko Kyaw Zin',
      owner_email: 'kyaw@sakura.com',
      quota: 75, used_quota: 38, overage_unit_mmk: 350, monthly_base_mmk: 30000, next_billing: '2026-08-01',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-005', name: 'Ko Kyaw Zin', email: 'kyaw@sakura.com', role: 'shop_owner', status: 'suspended', last_login_at: daysAgo(10, 8, 0) },
        { id: 'acc-006', name: 'Ma Aye Aye',  email: 'aye@sakura.com',  role: 'shop_staff', status: 'active', other_shops: [], last_login_at: daysAgo(2, 12, 30) }
      ],
      subscription_usages: [
        { id:'su-301', usage_month:'2026-07', plan:'Starter', shop_count: 1, completed_visits: 38, quota_visits: 75, excess_visits: 0, base_amount: 30000, extra_shop_fee: 0, excess_amount: 0, total_amount: 30000, is_finalized: true }
      ],
      audit_log: [
        { id:'al-005', action:'status_changed', severity:'critical', desc:'Shop suspended — Repeated no-show incidents below SLA threshold', desc_mm:'ဆိုင်ယာယီဆိုင်းငံ့ခဲ့သည် — SLA သတ်မှတ်ချက်အောက် လျော့နည်းသည့် မလာရောက်မှုအကြိမ်ကြိမ် ဖြစ်ပွားခြင်း', operator:'Ko Aung (System Admin)', target_user:null, ts: daysAgo(4, 10, 0) },
        { id:'al-006', action:'account_suspended', severity:'critical', desc:'kyaw@sakura.com suspended — Multiple failed logins and compliance alert', desc_mm:'kyaw@sakura.com ကို ဆိုင်းငံ့ခဲ့သည် — ဝင်ရောက်မှု အကြိမ်ကြိမ်မအောင်မြင်ခြင်းနှင့် စည်းကမ်းသတိပေးချက်', operator:'Ko Aung (System Admin)', target_user:'kyaw@sakura.com', ts: daysAgo(4, 10, 5) },
        { id:'al-006b', action:'staff_login', severity:'info', desc:'Staff login success from desktop terminal IP 202.11.44.100', desc_mm:'Desktop terminal IP 202.11.44.100 မှ ဝန်ထမ်းအကောင့် ဝင်ရောက်မှု အောင်မြင်သည်', operator:'Staff Session', target_user:'aye@sakura.com', ts: daysAgo(2, 12, 30) }
      ]
    },
    {
      id: 'shop-004', name: 'Spice Route',
      application_no: 'A20260420-2M8P', slug: 'spice-route',
      area: 'Dagon',
      phone: '+95 9 456 789 012', email: 'spice@spiceroute.com',
      address: '22 Anawrahta Road, Dagon, Yangon', address_mm: 'အမှတ် ၂၂၊ အနော်ရထာလမ်း၊ ဒဂုံမြို့နယ်၊ ရန်ကုန်',
      latitude: '16.7820', longitude: '96.1554',
      registered_at: '2026-04-20',
      total_bookings: 230, recent_30d_bookings: 0,
      status: 'closed', plan: 'starter',
      subscription_status: 'cancelled',
      ended_on: '2026-04-30',
      owner_id: 'own-004',
      owner_name: 'U Raj Kumar',
      owner_email: 'raj@spiceroute.com',
      quota: 75, used_quota: 0, overage_unit_mmk: 350, monthly_base_mmk: 30000, next_billing: '2026-05-01',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-007', name: 'U Raj Kumar', email: 'raj@spiceroute.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(15, 10, 0) }
      ],
      subscription_usages: [
        { id:'su-401', usage_month:'2026-04', plan:'Starter', shop_count: 1, completed_visits: 18, quota_visits: 75, excess_visits: 0, base_amount: 30000, extra_shop_fee: 0, excess_amount: 0, total_amount: 30000, is_finalized: true }
      ],
      audit_log: [
        { id:'al-007', action:'status_changed', severity:'critical', desc:'Shop closed — Owner voluntary closure with booking retention', desc_mm:'ဆိုင်ပိတ်သိမ်းခဲ့သည် — ပိုင်ရှင်ဆန္ဒအလျောက် ပိတ်သိမ်းခြင်း (ဘွတ်ကင်များ ဆက်လက်ထားရှိ)', operator:'Ko Aung (System Admin)', target_user:null, ts: daysAgo(10, 9, 0) },
        { id:'al-007b', action:'subscription_cancelled', severity:'critical', desc:'Subscription cancelled effective 2026-04-30 (ended_on)', desc_mm:'စာချုပ်ကို 2026-04-30 မှစ၍ ပယ်ဖျက်ခဲ့သည် (ပြီးဆုံးရက်)', operator:'Ko Aung (System Admin)', target_user:'raj@spiceroute.com', ts: daysAgo(25, 18, 0) }
      ]
    },
    {
      id: 'shop-005', name: 'Lakeview Terrace',
      application_no: 'A20260102-5X3K', slug: 'lakeview-terrace',
      area: 'Mayangone',
      phone: '+95 9 567 890 123', email: 'contact@lakeview.com',
      address: '56 Inya Road, Mayangone, Yangon', address_mm: 'အမှတ် ၅၆၊ အင်းယားလမ်း၊ မရမ်းကုန်းမြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8410', longitude: '96.1450',
      registered_at: '2026-01-02',
      total_bookings: 2100, recent_30d_bookings: 12,
      status: 'approved', plan: 'trial', trial_ends_on: '2026-09-02',
      subscription_status: 'trial',
      owner_id: 'own-005',
      owner_name: 'Ma Nilar Win',
      owner_email: 'nilar@lakeview.com',
      quota: null, used_quota: 12, overage_unit_mmk: 0, monthly_base_mmk: 0, next_billing: '2026-09-02',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-008', name: 'Ma Nilar Win', email: 'nilar@lakeview.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(1, 8, 0) },
        { id: 'acc-009', name: 'Ko Min Thu',   email: 'min@lakeview.com',   role: 'shop_staff', status: 'active', other_shops: [], last_login_at: daysAgo(2, 22, 0) }
      ],
      subscription_usages: [
        { id:'su-501', usage_month:'2026-07', plan:'Trial', shop_count: 1, completed_visits: 12, quota_visits: null, excess_visits: 0, base_amount: 0, extra_shop_fee: 0, excess_amount: 0, total_amount: 0, is_finalized: true }
      ],
      audit_log: [
        { id:'al-008', action:'plan_changed', severity:'info', desc:'Initial Plan: Trial (60 days) registered with application A20260102-5X3K', desc_mm:'ကနဦးအစီအစဉ်- လျှောက်လွှာ A20260102-5X3K ဖြင့် စမ်းသပ်ကာလ (၆၀ ရက်) မှတ်ပုံတင်ခဲ့သည်', operator:'Ko Aung (System Admin)', target_user:'nilar@lakeview.com', ts: daysAgo(50, 9, 0) },
        { id:'al-009', action:'password_reset', severity:'warning', desc:'Password reset link sent to nilar@lakeview.com (MAIL-18)', desc_mm:'nilar@lakeview.com ထံ စကားဝှက်ပြန်လည်သတ်မှတ်ရန် လင့်ခ် ပေးပို့ခဲ့သည် (MAIL-18)', operator:'Ko Aung (System Admin)', target_user:'nilar@lakeview.com', ts: daysAgo(20, 11, 30) },
        { id:'al-009b', action:'staff_login', severity:'info', desc:'Staff login from POS terminal IP 103.10.80.5', desc_mm:'POS terminal IP 103.10.80.5 မှ ဝန်ထမ်းအကောင့် ဝင်ရောက်ခဲ့သည်', operator:'Staff Session', target_user:'min@lakeview.com', ts: daysAgo(2, 22, 0) }
      ]
    },
    {
      id: 'shop-006', name: 'The Glass Lounge & Bar',
      application_no: 'A20260320-1M4Z', slug: 'the-glass-lounge',
      area: 'Bahan',
      phone: '+95 9 123 456 788', email: 'lounge@glasspavilion.com',
      address: '125 Inya Road, Bahan, Yangon', address_mm: 'အမှတ် ၁၂၅၊ အင်းယားလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8155', longitude: '96.1565',
      registered_at: '2026-03-20',
      total_bookings: 430, recent_30d_bookings: 65,
      status: 'active', plan: 'standard',
      subscription_status: 'active',
      owner_id: 'own-001', // Owned by same owner as shop-001 (Multi-shop test case)
      owner_name: 'Ko Aung Myat',
      owner_email: 'aung@glasspavilion.com',
      quota: null, used_quota: 65, overage_unit_mmk: 0, monthly_base_mmk: 70000, next_billing: '2026-08-01',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-010', name: 'Ko Aung Myat', email: 'aung@glasspavilion.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(1, 18, 30) },
        { id: 'acc-011', name: 'Ma Ei Phyu',   email: 'eiphyu@glasslounge.com', role: 'shop_staff', status: 'active', other_shops: ['The Glass Pavilion'], last_login_at: daysAgo(3, 17, 0) }
      ],
      subscription_usages: [
        { id:'su-601', usage_month:'2026-07', plan:'Standard', shop_count: 2, completed_visits: 65, quota_visits: null, excess_visits: 0, base_amount: 70000, extra_shop_fee: 50000, excess_amount: 0, total_amount: 120000, is_finalized: true }
      ],
      audit_log: [
        { id:'al-010', action:'status_changed', severity:'info', desc:'Status: approved → active (Reception started)', desc_mm:'အခြေအနေ- အတည်ပြုပြီး → ဖွင့်လှစ်ထားသည် (ဘွတ်ကင်လက်ခံမှု စတင်သည်)', operator:'Ko Aung (System Admin)', target_user:null, ts: daysAgo(35, 10, 0) },
        { id:'al-010b', action:'staff_login', severity:'info', desc:'Staff login from IP 103.25.11.90', desc_mm:'IP 103.25.11.90 မှ ဝန်ထမ်းအကောင့် ဝင်ရောက်ခဲ့သည်', operator:'Staff Session', target_user:'eiphyu@glasslounge.com', ts: daysAgo(3, 17, 0) }
      ]
    },
    {
      id: 'shop-007', name: 'Bagan Heritage Cafe',
      application_no: 'A20260401-8K3N', slug: 'bagan-heritage-cafe',
      area: 'Bahan',
      phone: '+95 9 789 012 345', email: 'moemoe@baganheritage.com',
      address: '88 Golden Valley Road, Bahan, Yangon', address_mm: 'အမှတ် ၈၈၊ ရွှေတောင်ကြားလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8120', longitude: '96.1510',
      registered_at: '2026-04-01',
      total_bookings: 340, recent_30d_bookings: 28,
      status: 'approved', plan: 'trial', trial_ends_on: '2026-06-01',
      subscription_status: 'trial_ended', // BD §3.36 ③: Prioritized at top of owner list
      owner_id: 'own-007',
      owner_name: 'Daw Moe Moe',
      owner_email: 'moemoe@baganheritage.com',
      quota: null, used_quota: 28, overage_unit_mmk: 0, monthly_base_mmk: 0, next_billing: '2026-06-01',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-012', name: 'Daw Moe Moe', email: 'moemoe@baganheritage.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(2, 8, 0) }
      ],
      subscription_usages: [
        { id:'su-701', usage_month:'2026-06', plan:'Trial', shop_count: 1, completed_visits: 28, quota_visits: null, excess_visits: 0, base_amount: 0, extra_shop_fee: 0, excess_amount: 0, total_amount: 0, is_finalized: true }
      ],
      audit_log: [
        { id:'al-011', action:'subscription_trial_ended', severity:'warning', desc:'60-day trial ended. Auto-reception paused pending owner agreement.', desc_mm:'၆၀ ရက် စမ်းသပ်ကာလ ကုန်ဆုံးပါပြီ။ ပိုင်ရှင်သဘောတူညီချက် စောင့်ဆိုင်းနေစဉ် အလိုအလျောက် ဘွတ်ကင်လက်ခံမှု ရပ်ဆိုင်းထားပါသည်။', operator:'BAT-12 (Subscription Batch)', target_user:'moemoe@baganheritage.com', ts: daysAgo(12, 0, 0) }
      ]
    },
    {
      id: 'shop-008', name: 'Inle Lotus Bistro',
      application_no: 'A20260215-6P9Q', slug: 'inle-lotus-bistro',
      area: 'Kamayut',
      phone: '+95 9 890 123 456', email: 'kyawmyint@inlelotus.com',
      address: '12 University Avenue, Kamayut, Yangon', address_mm: 'အမှတ် ၁၂၊ တက္ကသိုလ်ရိပ်သာလမ်း၊ ကမာရွတ်မြို့နယ်၊ ရန်ကုန်',
      latitude: '16.8250', longitude: '96.1350',
      registered_at: '2026-02-15',
      total_bookings: 410, recent_30d_bookings: 18,
      status: 'active', plan: 'starter',
      subscription_status: 'active',
      ended_on: '2026-07-25', // Past scheduled cancellation date -> Awaiting Cancellation processing badge per BD §3.36 ③
      owner_id: 'own-008',
      owner_name: 'U Kyaw Myint',
      owner_email: 'kyawmyint@inlelotus.com',
      quota: 75, used_quota: 18, overage_unit_mmk: 350, monthly_base_mmk: 30000, next_billing: '2026-08-01',
      upgrade_suggested: false,
      accounts: [
        { id: 'acc-013', name: 'U Kyaw Myint', email: 'kyawmyint@inlelotus.com', role: 'shop_owner', status: 'active', last_login_at: daysAgo(3, 11, 0) }
      ],
      subscription_usages: [
        { id:'su-801', usage_month:'2026-07', plan:'Starter', shop_count: 1, completed_visits: 18, quota_visits: 75, excess_visits: 0, base_amount: 30000, extra_shop_fee: 0, excess_amount: 0, total_amount: 30000, is_finalized: true }
      ],
      audit_log: [
        { id:'al-012', action:'cancellation_scheduled', severity:'warning', desc:'Cancellation requested: ended_on set to 2026-07-25.', desc_mm:'စာချုပ်ပယ်ဖျက်ရန် တောင်းဆိုထားသည်- ပြီးဆုံးရက်ကို 2026-07-25 ဟု သတ်မှတ်ထားပါသည်။', operator:'Ko Aung (System Admin)', target_user:'kyawmyint@inlelotus.com', ts: daysAgo(5, 10, 0) }
      ]
    }
  ];

  // ── Vector Icon Helper ─────────────────────────────────────────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size);
    }
    return '';
  }

  // ── Design System Formatters & Badges ──────────────────────────
  function fmtMMK(v) {
    return Number(v).toLocaleString() + (getLang() === 'mm' ? ' ကျပ်' : ' MMK');
  }

  function renderBadge(variant, iconName, label, extraAttrs = '') {
    const attrStr = extraAttrs ? ' ' + extraAttrs : '';
    return `<span class="badge badge--${variant}"${attrStr}>${getIcon(iconName, 12)} ${label}</span>`;
  }

  function planBadge(plan) {
    const map = {
      trial:    renderBadge('warning', 'clock', t('Trial (60d)', 'စမ်းသပ် (၆၀ ရက်)')),
      starter:  renderBadge('info', 'tag', t('Starter', 'အခြေခံအစီအစဉ်')),
      standard: renderBadge('success', 'trending', t('Standard', 'စံအစီအစဉ်'))
    };
    return map[plan] || renderBadge('neutral', 'tag', plan);
  }

  function statusBadge(status) {
    const map = {
      pending:   renderBadge('warning', 'clock', t('Pending', 'စိစစ်ဆဲ')),
      approved:  renderBadge('info', 'clock', t('Approved (Prep)', 'အတည်ပြုပြီး (ပြင်ဆင်ဆဲ)')),
      active:    renderBadge('success', 'check', t('Active', 'ဖွင့်လှစ်ထားသည်')),
      suspended: renderBadge('warning', 'alertCircle', t('Suspended', 'ဆိုင်းငံ့ထားသည်')),
      closed:    renderBadge('neutral', 'x', t('Closed', 'ပိတ်သိမ်းပြီး')),
      rejected:  renderBadge('error', 'x', t('Rejected', 'ပယ်ချပြီး')),
      revision:  renderBadge('warning', 'edit', t('Revision', 'ပြန်လည်ပြင်ဆင်ရန်'))
    };
    return map[status] || renderBadge('neutral', 'info', status);
  }

  function subStatusBadge(status, isAwaitingCancel = false) {
    if (isAwaitingCancel && status !== 'cancelled') {
      return renderBadge('error', 'clock', t('Pending Cancellation', 'ပယ်ဖျက်ရန် စောင့်ဆိုင်းနေသည်'));
    }
    const map = {
      trial:       renderBadge('warning', 'clock', t('trial', 'စမ်းသပ်ကာလ')),
      trial_ended: renderBadge('error', 'alertTriangle', t('trial_ended (Consent Pending)', 'စမ်းသပ်ကာလကုန်ဆုံး (သဘောတူညီချက်စောင့်ဆိုင်း)')),
      active:      renderBadge('success', 'check', t('active', 'အသက်ဝင်နေသည်')),
      suspended:   renderBadge('warning', 'alertCircle', t('suspended', 'ဆိုင်းငံ့ထားသည်')),
      cancelled:   renderBadge('neutral', 'x', t('cancelled', 'ပယ်ဖျက်ပြီး'))
    };
    return map[status] || renderBadge('neutral', 'info', status);
  }

  function accBadge(status) {
    return status === 'active'
      ? renderBadge('success', 'check', t('Active', 'အသက်ဝင်'))
      : renderBadge('warning', 'alertCircle', t('Suspended', 'ဆိုင်းငံ့'));
  }

  function auditIconSVG(action) {
    const map = {
      status_changed:        'refresh',
      account_suspended:     'alertCircle',
      account_activated:     'shield',
      plan_changed:          'tag',
      password_reset:        'settings',
      force_logout:          'logout',
      account_added:         'userPlus',
      owner_transferred:     'users',
      slug_changed:          'edit',
      subscription_cancelled:'alertTriangle',
      upgrade_proposal_logged:'trending',
      staff_login:           'user'
    };
    return getIcon(map[action] || 'clipboard', 16);
  }

  function timeAgo(iso) {
    if (!iso) return t('Never', 'တစ်ခါမျှ မဝင်ရောက်ဖူးပါ');
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return t('Just now', 'ယခုလေးတင်');
    if (s < 3600) {
      const m = Math.floor(s / 60);
      return getLang() === 'mm' ? `လွန်ခဲ့သော ${m} မိနစ်` : `${m}m ago`;
    }
    if (s < 86400) {
      const h = Math.floor(s / 3600);
      return getLang() === 'mm' ? `လွန်ခဲ့သော ${h} နာရီ` : `${h}h ago`;
    }
    const d = Math.floor(s / 86400);
    return getLang() === 'mm' ? `လွန်ခဲ့သော ${d} ရက်` : `${d}d ago`;
  }

  function logAudit(shopId, action, desc, severity = 'info', targetUser = null) {
    const shop = shops.find(s => s.id === shopId);
    if (shop) {
      const actor = (currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? 'Ko Aung (System Admin)' : 'Kyaw Kyaw (Operator)';
      shop.audit_log.unshift({
        id: 'al-' + Date.now(),
        action,
        desc,
        severity,
        target_user: targetUser,
        operator: actor,
        ts: new Date().toISOString()
      });
      if (shop.audit_log.length > 20) shop.audit_log.pop();

      // Write to platform-wide operation_logs (BD §3.36 ⓪, 3-year audit retention)
      if (typeof MockData !== 'undefined' && Array.isArray(MockData.operation_logs)) {
        MockData.operation_logs.unshift({
          id: 'OPLOG-' + Date.now(),
          created_at: new Date().toISOString(),
          partition_name: 'operation_logs_y' + new Date().toISOString().slice(0, 4) + 'm' + new Date().toISOString().slice(5, 7),
          actor_type: (currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? 'system_admin' : 'operator',
          actor_id: (currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? 'op-1' : 'op-2',
          actor_name: actor,
          action: action,
          category: 'shop',
          severity: severity,
          target_type: 'shop',
          target_id: shopId,
          target_name: shop ? (shop.name || shopId) : shopId,
          description: desc,
          status: 'completed',
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  function showToast(type, title, msg) {
    if (typeof Components !== 'undefined' && Components.toast) {
      Components.toast({ type, title, message: msg });
    }
  }

  function showRoleRestrictionToast(actionName) {
    showToast(
      'error',
      t('Permission Denied', 'လုပ်ပိုင်ခွင့် မရှိပါ'),
      getLang() === 'mm'
        ? `“${actionName}” လုပ်ဆောင်ချက်အတွက် စနစ်စီမံခန့်ခွဲသူ (system_admin) လုပ်ပိုင်ခွင့် လိုအပ်ပါသည်။ လက်ရှိအခန်းကဏ္ဍမှာ အော်ပရေတာ (ဖတ်ရှုခွင့်သာ) ဖြစ်ပါသည်။`
        : `Action "${actionName}" requires system_admin privilege. Current role is operator (read-only).`
    );
  }

  function setAdminRole(role) {
    if (typeof Router !== 'undefined' && typeof Router.switchAdminRole === 'function') {
      Router.switchAdminRole(role);
      currentAdminRole = (role === 'system_admin' || role === 'super_admin') ? 'system_admin' : 'operator';
      return;
    }
    currentAdminRole = (role === 'system_admin' || role === 'super_admin') ? 'system_admin' : 'operator';
    if (typeof Router !== 'undefined' && Router.authState && Router.authState.admin) {
      Router.authState.admin.role = currentAdminRole;
      Router.authState.admin.name = currentAdminRole === 'operator' ? 'Kyaw Kyaw (Operator)' : 'Ko Aung (System Admin)';
    }
    try {
      sessionStorage.setItem('ez_admin_role', currentAdminRole);
      if (typeof localStorage !== 'undefined') localStorage.removeItem('ez_admin_role');
    } catch (e) {}
    showToast(
      'info',
      t('Admin Role Toggled', 'စီမံခန့်ခွဲသူ အခန်းကဏ္ဍ ပြောင်းလဲပြီး'),
      getLang() === 'mm'
        ? `${currentAdminRole === 'system_admin' ? 'စနစ်စီမံခန့်ခွဲသူ (လုပ်ပိုင်ခွင့်အပြည့်)' : 'အော်ပရေတာ (အထူးလုပ်ဆောင်ချက်များတွင် ဖတ်ရှုခွင့်သာ)'} အဖြစ် လုပ်ဆောင်နေပါသည်။`
        : `Operating as ${currentAdminRole === 'system_admin' ? 'System Admin (Full Privileges)' : 'Operator (Read-only on Privileged Operations)'}.`
    );
    render();
  }

  // ── Filter & Search Logic (BD §3.36 ①: shops_status, areas, shop_plans) ──
  function getFiltered() {
    return shops.filter(s => {
      if (filterStatus !== 'all' && s.status !== filterStatus) return false;
      if (filterPlan !== 'all' && s.plan !== filterPlan) return false;
      if (filterArea !== 'all' && s.area.toLowerCase() !== filterArea) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const m1 = s.name.toLowerCase().includes(q);
        const m2 = s.email.toLowerCase().includes(q);
        const m3 = s.area.toLowerCase().includes(q);
        const m4 = (s.slug || '').toLowerCase().includes(q);
        const m5 = (s.owner_name || '').toLowerCase().includes(q);
        if (!m1 && !m2 && !m3 && !m4 && !m5) return false;
      }
      return true;
    });
  }

  // ── Owner-Centric Data Aggregator ──
  function getUniqueOwners() {
    const ownerIds = [...new Set(shops.map(s => s.owner_id))];
    const todayStr = new Date().toISOString().split('T')[0];
    return ownerIds.map(oId => {
      const ownedShops = shops.filter(s => s.owner_id === oId);
      const rep = ownedShops[0];
      const plan = rep.plan;
      const spec = planSpecs[plan] || planSpecs.trial;
      const curSubStatus = rep.subscription_status || 'active';
      const isPastEndedOn = curSubStatus !== 'cancelled' && Boolean(rep.ended_on && rep.ended_on < todayStr);
      const upgradeSuggested = ownedShops.some(s => s.upgrade_suggested);
      const completedVisits = ownedShops.reduce((sum, s) => sum + (s.used_quota || 0), 0);
      const quota = spec.quota;
      const extraShopsCount = Math.max(0, ownedShops.length - 1);
      const extraShopFee = (spec.extraShop || 0) * extraShopsCount;
      const baseFee = spec.base || 0;
      const estimatedBill = baseFee + extraShopFee;

      const defaultPeriods = (() => {
        if (Array.isArray(rep.subscription_plan_periods) && rep.subscription_plan_periods.length) {
          return rep.subscription_plan_periods;
        }
        const rows = [];
        if (plan === 'standard') {
          rows.push({ period_start: rep.registered_at || '2026-01-15', period_end: '2026-03-15', plan: 'trial', status: 'past', note: '60-day trial period' });
          rows.push({ period_start: '2026-03-16', period_end: '2026-06-30', plan: 'starter', status: 'past', note: 'Initial paid tier' });
          rows.push({ period_start: '2026-07-01', period_end: rep.ended_on || null, plan: 'standard', status: 'current', note: 'Active tier' });
        } else if (plan === 'starter') {
          rows.push({ period_start: rep.registered_at || '2026-02-10', period_end: '2026-04-10', plan: 'trial', status: 'past', note: '60-day trial period' });
          rows.push({ period_start: '2026-04-11', period_end: rep.ended_on || null, plan: 'starter', status: curSubStatus === 'cancelled' ? 'past' : 'current', note: curSubStatus === 'cancelled' ? 'Ended upon cancellation' : 'Active tier' });
        } else {
          rows.push({ period_start: rep.registered_at || '2026-07-01', period_end: rep.trial_ends_on || '2026-09-02', plan: 'trial', status: curSubStatus === 'trial_ended' ? 'past' : 'current', note: '60-day trial evaluation' });
        }
        return rows;
      })();

      return {
        owner_id: oId,
        owner_name: rep.owner_name,
        owner_email: rep.owner_email,
        plan: plan,
        plan_name: spec.name,
        held_shops: ownedShops,
        held_count: ownedShops.length,
        shop_limit: spec.shopLimit !== null ? spec.shopLimit : '∞',
        subscription_status: curSubStatus,
        is_awaiting_cancellation: isPastEndedOn,
        ended_on: rep.ended_on || null,
        trial_ends_on: rep.trial_ends_on || (plan === 'trial' ? '2026-09-02' : null),
        paid_started_on: rep.paid_started_on || (plan !== 'trial' ? '2026-05-01' : null),
        completed_visits: completedVisits,
        quota_visits: quota,
        estimated_bill_mmk: estimatedBill,
        upgrade_suggested: upgradeSuggested,
        upgrade_reason: getLang() === 'mm' ? (rep.upgrade_suggested_reason_mm || rep.upgrade_suggested_reason || '') : (rep.upgrade_suggested_reason || ''),
        registered_at: rep.registered_at,
        subscription_usages: rep.subscription_usages || [],
        subscription_plan_periods: defaultPeriods,
        accounts: rep.accounts || []
      };
    });
  }

  function getFilteredOwners() {
    let owners = getUniqueOwners();

    // BD §3.36 ③ Priority Sorting: trial_ended (contracts awaiting consent) and ending trials prioritized first
    owners.sort((a, b) => {
      if (a.subscription_status === 'trial_ended' && b.subscription_status !== 'trial_ended') return -1;
      if (b.subscription_status === 'trial_ended' && a.subscription_status !== 'trial_ended') return 1;
      if (a.is_awaiting_cancellation && !b.is_awaiting_cancellation) return -1;
      if (b.is_awaiting_cancellation && !a.is_awaiting_cancellation) return 1;
      if (a.upgrade_suggested && !b.upgrade_suggested) return -1;
      if (b.upgrade_suggested && !a.upgrade_suggested) return 1;
      return (b.registered_at || '').localeCompare(a.registered_at || '');
    });

    return owners.filter(o => {
      if (ownerFilterStatus === 'trial_ended' && o.subscription_status !== 'trial_ended') return false;
      if (ownerFilterStatus === 'upgrade_suggested' && !o.upgrade_suggested) return false;
      if (ownerFilterStatus !== 'all' && ownerFilterStatus !== 'trial_ended' && ownerFilterStatus !== 'upgrade_suggested' && o.subscription_status !== ownerFilterStatus) return false;
      if (ownerSearchQuery) {
        const q = ownerSearchQuery.toLowerCase();
        const m1 = o.owner_name.toLowerCase().includes(q);
        const m2 = o.owner_email.toLowerCase().includes(q);
        const m3 = o.held_shops.some(s => s.name.toLowerCase().includes(q) || (s.slug || '').toLowerCase().includes(q));
        if (!m1 && !m2 && !m3) return false;
      }
      return true;
    });
  }

  // ── Modals & Dialogs ───────────────────────────────────────────
  function showReasonModal(title, ph, cb) {
    document.getElementById('ad04-modal')?.remove();
    const el = document.createElement('div');
    el.id = 'ad04-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.45);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:12px;padding:32px;width:100%;max-width:480px;box-shadow:0 24px 64px rgba(19,21,70,0.18);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:20px;">
          <span style="color:var(--color-error);">${getIcon('alertCircle', 28)}</span>
          <div>
            <div style="font-size:18px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${title}</div>
            <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">${t('This action will be logged in operation_logs with your admin credentials.', 'ဤလုပ်ဆောင်ချက်ကို သင်၏ စီမံခန့်ခွဲသူအထောက်အထားဖြင့် စနစ်မှတ်တမ်းတွင် သိမ်းဆည်းပါမည်။')}</div>
          </div>
        </div>
        <label style="font-size:12px;font-weight:600;font-family:'Inter',sans-serif;letter-spacing:0.05em;color:var(--color-on-surface-variant);display:block;margin-bottom:8px;">${t('REASON', 'အကြောင်းပြချက်')} <span style="color:var(--color-error);">*</span></label>
        <textarea id="ad04-reason" rows="3" placeholder="${ph}" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;font-family:'Inter',sans-serif;resize:vertical;outline:none;margin-bottom:20px;background:var(--color-bg);" onfocus="this.style.borderColor='var(--color-primary)';this.style.background='var(--color-surface)';" onblur="this.style.borderColor='var(--color-outline-variant)';"></textarea>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button onclick="document.getElementById('ad04-modal').remove()" style="padding:10px 20px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:14px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
          <button id="ad04-modal-ok" style="padding:10px 22px;border-radius:8px;border:none;background:var(--color-error);color:var(--color-surface);font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(186,26,26,0.35);">${t('Confirm Action', 'လုပ်ဆောင်မှု အတည်ပြုမည်')}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    document.getElementById('ad04-modal-ok').onclick = () => {
      const r = (document.getElementById('ad04-reason')?.value || '').trim();
      if (!r) {
        document.getElementById('ad04-reason').style.borderColor = 'var(--color-error)';
        showToast('error', t('Reason Required', 'အကြောင်းပြချက် လိုအပ်သည်'), t('Please enter an operational reason before confirming.', 'အတည်ပြုခြင်းမပြုမီ လုပ်ဆောင်ချက်အကြောင်းပြချက်ကို ထည့်သွင်းပါ။'));
        return;
      }
      el.remove();
      cb(r);
    };
  }

  function showConfirmDialog({ title, message, note = '', confirmLabel, confirmIcon = 'check', isDanger = false, onConfirm }) {
    document.getElementById('ad04-confirm-modal')?.remove();
    const el = document.createElement('div');
    el.id = 'ad04-confirm-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.45);backdrop-filter:blur(16px);z-index:9100;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:14px;padding:28px;width:100%;max-width:480px;box-shadow:0 24px 64px rgba(19,21,70,0.2);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--color-surface-container);">
          <span style="color:${isDanger ? 'var(--color-error)' : 'var(--color-warning)'};">${getIcon(isDanger ? 'alertTriangle' : 'alertCircle', 24)}</span>
          <div style="font-size:17px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${title}</div>
        </div>
        <div style="font-size:13.5px;color:var(--color-on-surface-variant);line-height:1.6;margin-bottom:16px;">
          ${message}
        </div>
        ${note ? `
          <div style="background:${isDanger ? 'var(--color-error-container)' : 'rgba(234, 155, 33, 0.1)'};border-radius:8px;padding:10px 12px;margin-bottom:18px;font-size:12px;color:${isDanger ? 'var(--color-error)' : 'var(--color-on-surface)'};line-height:1.45;display:flex;gap:8px;align-items:flex-start;">
            <span style="flex-shrink:0;margin-top:1px;color:${isDanger ? 'var(--color-error)' : 'var(--color-warning)'};">${getIcon(isDanger ? 'alertTriangle' : 'alertCircle', 14)}</span>
            <span>${note}</span>
          </div>
        ` : ''}
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button onclick="document.getElementById('ad04-confirm-modal')?.remove()" style="padding:9px 16px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
          <button id="ad04-confirm-btn" style="padding:9px 18px;border-radius:8px;border:none;background:${isDanger ? 'var(--color-error)' : 'var(--color-primary)'};color:var(--color-surface);font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:${isDanger ? '0 4px 14px rgba(186,26,26,0.3)' : 'var(--shadow-sm)'};">
            ${getIcon(confirmIcon, 14)} ${confirmLabel || t('Confirm', 'အတည်ပြုမည်')}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      if (e.target === el) el.remove();
    });
    document.getElementById('ad04-confirm-btn').onclick = () => {
      el.remove();
      if (typeof onConfirm === 'function') onConfirm();
    };
  }

  // ── Actions: Account Operations (BD §3.36 ② & ③) ───────────────
  function suspendAccount(shopId, accId, email) {
    showReasonModal(
      t(`Suspend Account: ${email}`, `အကောင့်ဆိုင်းငံ့ရန်: ${email}`),
      t('e.g. Unauthorized access, Security policy violation...', 'ဥပမာ- ခွင့်ပြုချက်မဲ့ ဝင်ရောက်ခြင်း၊ လုံခြုံရေးမူဝါဒ ချိုးဖောက်ခြင်း...'),
      reason => {
        const shop = shops.find(s => s.id === shopId);
        const acc = shop?.accounts.find(a => a.id === accId || a.email === email);
        if (acc) {
          acc.status = 'suspended';
          // BD §3.36 ③: Suspending an owner suspends login across all held shops
          if (acc.role === 'shop_owner' || shop?.owner_email === email) {
            shops.filter(s => s.owner_id === shop?.owner_id).forEach(os => {
              const oAcc = os.accounts?.find(a => a.role === 'shop_owner' || a.email === email);
              if (oAcc) oAcc.status = 'suspended';
            });
          }
          logAudit(shopId, 'account_suspended', `${email} suspended — ${reason}`, 'critical', email);
          showToast('warning', t('Account Suspended', 'အကောင့်ဆိုင်းငံ့ပြီး'), getLang() === 'mm' ? `${email} အကောင့်ကို ဆိုင်းငံ့လိုက်ပါပြီ။` : `${email} has been suspended.`);
          refreshViews(shop.owner_id);
        }
      }
    );
  }

  function activateAccount(shopId, accId, email) {
    const shop = shops.find(s => s.id === shopId);
    const acc = shop?.accounts.find(a => a.id === accId || a.email === email);
    if (acc) {
      acc.status = 'active';
      // BD §3.36 ③: Activating an owner reactivates login across all held shops
      if (acc.role === 'shop_owner' || shop?.owner_email === email) {
        shops.filter(s => s.owner_id === shop?.owner_id).forEach(os => {
          const oAcc = os.accounts?.find(a => a.role === 'shop_owner' || a.email === email);
          if (oAcc) oAcc.status = 'active';
        });
      }
      logAudit(shopId, 'account_activated', `${email} reactivated and active`, 'info', email);
      showToast('success', t('Account Activated', 'အကောင့်ပြန်ဖွင့်ပြီး'), getLang() === 'mm' ? `${email} အကောင့် ယခု အသက်ဝင်နေပါပြီ။` : `${email} is now active.`);
      refreshViews(shop.owner_id);
    }
  }

  function resetPassword(shopId, email) {
    showConfirmDialog({
      title: t('Send Password Reset Link', 'စကားဝှက်ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ပေးပို့ခြင်း'),
      message: getLang() === 'mm'
        ? `<strong>${email}</strong> ထံသို့ စကားဝှက်ပြန်လည်သတ်မှတ်ရန် လင့်ခ် (MAIL-18) ပေးပို့ရန် သေချာပါသလား?`
        : `Are you sure you want to send a password reset email link (MAIL-18) to <strong>${email}</strong>?`,
      note: t('A secure single-use reset token will be dispatched to the recipient email address.', 'လုံခြုံစိတ်ချရသော တစ်ကြိမ်သုံး စကားဝှက်သတ်မှတ်လင့်ခ်ကို အီးမေးလ်သို့ ပေးပို့ပါမည်။'),
      confirmLabel: t('Send Email', 'လင့်ခ် ပေးပို့မည်'),
      confirmIcon: 'mail',
      isDanger: false,
      onConfirm: () => {
        logAudit(shopId, 'password_reset', `Password reset email sent to ${email} (MAIL-18)`, 'warning', email);
        showToast('info', t('Reset Email Sent', 'စကားဝှက်ပြန်လည်သတ်မှတ်ရန် အီးမေးလ်ပို့ပြီး'), getLang() === 'mm' ? `စကားဝှက်ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ကို ${email} ထံ ပို့လိုက်ပါပြီ (MAIL-18)` : `Password reset link sent to ${email}`);
      }
    });
  }

  function sendStaff2FAReset(shopId, accId, email) {
    const targetId = shopId || selectedShopId || 'shop-001';
    const shop = shops.find(s => s.id === targetId);
    if (!shop) return;
    showConfirmDialog({
      title: t('Reset Staff 2FA', 'ဝန်ထမ်း 2FA ပြန်လည်သတ်မှတ်ခြင်း'),
      message: getLang() === 'mm'
        ? `ဝန်ထမ်း <strong>${email}</strong> ထံသို့ တစ်ကြိမ်သုံး 2FA ပြန်လည်သတ်မှတ်လင့်ခ် (၁ နာရီသက်တမ်းရှိ MAIL-19) ပေးပို့ရန် သေချာပါသလား?`
        : `Send 1-time 2FA reset link (valid 1 hour, MAIL-19) to staff <strong>${email}</strong>?`,
      note: t('The current two-factor authentication configuration will be reset upon link usage.', 'လင့်ခ်ကို အသုံးပြုလိုက်သည်နှင့် လက်ရှိ 2FA ချိတ်ဆက်မှုကို ပြန်လည်သတ်မှတ်ပေးမည် ဖြစ်ပါသည်။'),
      confirmLabel: t('Send 2FA Reset Link', '2FA လင့်ခ် ပေးပို့မည်'),
      confirmIcon: 'shield',
      isDanger: false,
      onConfirm: () => {
        logAudit(targetId, 'password_reset', `1-time 2FA reset link (valid 1 hour) dispatched to staff ${email} (MAIL-19)`, 'warning', email);
        showToast('info', t('2FA Reset Link Sent', '2FA ပြန်လည်သတ်မှတ်လင့်ခ် ပို့ပြီး'), getLang() === 'mm' ? `တစ်ကြိမ်သုံး 2FA ပြန်လည်သတ်မှတ်လင့်ခ် (၁ နာရီသက်တမ်းရှိ) ကို ဝန်ထမ်း ${email} ထံ ပေးပို့လိုက်ပါပြီ (MAIL-19)` : `1-time 2FA reset link (valid 1 hour) dispatched to staff ${email}`);
        refreshViews(shop.owner_id);
      }
    });
  }

  function forceLogoutAcc(shopId, email) {
    showReasonModal(
      t(`Force Logout: ${email}`, `အတင်းအကျပ် ထွက်ခိုင်းမည်: ${email}`),
      t('e.g. Lost device, shared terminal logout, security policy violation...', 'ဥပမာ- စက်ပစ္စည်း ပျောက်ဆုံးခြင်း၊ ဘုံသုံးကွန်ပျူတာမှ မထွက်ဘဲ ထားခဲ့ခြင်း၊ လုံခြုံရေးစည်းကမ်း ချိုးဖောက်ခြင်း...'),
      reason => {
        const shop = shops.find(s => s.id === shopId);
        const acc = shop?.accounts?.find(a => a.email === email);
        if (acc) {
          acc.session_revoked = true;
          acc.session_revoked_at = new Date().toISOString();
        }
        const statusLabel = acc ? acc.status : 'active';
        logAudit(shopId, 'force_logout', `All active sessions revoked for ${email} (account status remains ${statusLabel}) — ${reason}`, 'warning', email);
        showToast(
          'warning',
          t('Sessions Revoked', 'ဝင်ရောက်မှုအားလုံး ရပ်ဆိုင်းပြီး'),
          getLang() === 'mm'
            ? `${email} အတွက် session အားလုံး ပိတ်လိုက်ပါပြီ။ အကောင့်အခြေအနေမှာ (${statusLabel}) အတိုင်း ဆက်ရှိနေပါသည်။`
            : `All sessions revoked for ${email}. Account status remains "${statusLabel}".`
        );
        refreshViews(shop?.owner_id);
      }
    );
  }

  // ── Floating Staff Row Actions Menu (Consolidated ⋮ Dropdown) ──
  let activeStaffActionAccId = null;
  let staffActionListenersAttached = false;

  function closeStaffActionMenu() {
    const existing = document.getElementById('ad04-floating-staff-action-menu');
    if (existing) existing.remove();
    activeStaffActionAccId = null;
  }

  function attachStaffActionListeners() {
    if (staffActionListenersAttached) return;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#ad04-floating-staff-action-menu') && !e.target.closest('.ad04-staff-action-trigger')) {
        closeStaffActionMenu();
      }
    });
    window.addEventListener('resize', closeStaffActionMenu);
    window.addEventListener('scroll', closeStaffActionMenu, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeStaffActionMenu();
    });
    staffActionListenersAttached = true;
  }

  function toggleStaffActionMenu(shopId, accId, email, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (activeStaffActionAccId === accId) {
      closeStaffActionMenu();
      return;
    }

    closeStaffActionMenu();
    attachStaffActionListeners();

    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    const acc = shop.accounts?.find(a => a.id === accId || a.email === email);
    if (!acc) return;

    const triggerBtn = (event && event.currentTarget)
      ? event.currentTarget
      : document.getElementById(`ad04-staff-trigger-${accId}`);
    if (!triggerBtn) return;

    activeStaffActionAccId = accId;
    const rect = triggerBtn.getBoundingClientRect();

    const menuEl = document.createElement('div');
    menuEl.id = 'ad04-floating-staff-action-menu';
    menuEl.setAttribute('role', 'menu');
    menuEl.style.cssText = `
      position: fixed;
      z-index: 10000;
      background: var(--color-surface);
      border: 1px solid var(--color-outline-variant);
      border-radius: 10px;
      box-shadow: 0 10px 25px -5px rgba(19, 21, 70, 0.12), 0 8px 10px -6px rgba(19, 21, 70, 0.08);
      min-width: 220px;
      padding: 6px;
      font-family: 'Inter', sans-serif;
      display: flex;
      flex-direction: column;
      gap: 2px;
      animation: modalFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    const menuEstimatedHeight = 190;
    const fitsBelow = (rect.bottom + menuEstimatedHeight + 10) <= window.innerHeight;
    if (fitsBelow) {
      menuEl.style.top = `${rect.bottom + 6}px`;
    } else {
      menuEl.style.top = `${Math.max(10, rect.top - menuEstimatedHeight - 6)}px`;
    }

    const rightOffset = Math.max(10, window.innerWidth - rect.right);
    menuEl.style.right = `${rightOffset}px`;

    const createMenuItem = ({ icon, label, onClick, isDestructive = false, isSuccess = false }) => {
      const hoverBg = isDestructive
        ? 'var(--color-error-container)'
        : isSuccess
          ? 'var(--color-success-container)'
          : 'var(--color-surface-container)';
      const textColor = isDestructive
        ? 'var(--color-error)'
        : isSuccess
          ? 'var(--color-success)'
          : 'var(--color-on-surface)';

      return `
        <button type="button" role="menuitem"
                style="width:100%; border:none; background:transparent; display:flex; align-items:center; gap:8px; padding:8px 12px; border-radius:6px; font-size:12.5px; font-weight:500; font-family:'Inter',sans-serif; text-align:left; cursor:pointer; color:${textColor}; transition:background 0.12s ease;"
                onmouseover="this.style.background='${hoverBg}';"
                onmouseout="this.style.background='transparent';"
                onclick="ScreenAD04.closeStaffActionMenu(); ${onClick};">
          ${getIcon(icon, 14)}
          <span style="flex:1;">${label}</span>
        </button>
      `;
    };

    let itemsHtml = '';

    // 1. Send PW Reset Link (MAIL-18)
    itemsHtml += createMenuItem({
      icon: 'settings',
      label: t('Send PW Reset Link', 'စကားဝှက်ပြန်လည်သတ်မှတ်လင့်ခ် ပို့မည်'),
      onClick: `ScreenAD04.resetPassword('${shopId}','${email}')`
    });

    // 2. Send 2FA Reset Link (MAIL-19)
    itemsHtml += createMenuItem({
      icon: 'shield',
      label: t('Send 2FA Reset Link', '2FA ပြန်လည်သတ်မှတ်လင့်ခ် ပို့မည်'),
      onClick: `ScreenAD04.sendStaff2FAReset('${shopId}','${accId}','${email}')`
    });

    // 3. Suspend / Activate Account
    if (acc.status === 'active') {
      itemsHtml += createMenuItem({
        icon: 'alertCircle',
        label: t('Suspend Staff Account', 'ဝန်ထမ်းအကောင့် ဆိုင်းငံ့မည်'),
        onClick: `ScreenAD04.suspendAccount('${shopId}','${accId}','${email}')`,
        isDestructive: true
      });
    } else {
      itemsHtml += createMenuItem({
        icon: 'shield',
        label: t('Activate Staff Account', 'ဝန်ထမ်းအကောင့် ပြန်ဖွင့်မည်'),
        onClick: `ScreenAD04.activateAccount('${shopId}','${accId}','${email}')`,
        isSuccess: true
      });
    }

    // 4. Force Logout
    itemsHtml += createMenuItem({
      icon: 'logout',
      label: t('Force Logout', 'အတင်းအကျပ် ထွက်ခိုင်းမည်'),
      onClick: `ScreenAD04.forceLogoutAcc('${shopId}','${email}')`,
      isDestructive: true
    });

    menuEl.innerHTML = itemsHtml;
    document.body.appendChild(menuEl);
  }

  // ── Actions: Shop Status Transitions ───────────────────────────
  function changeStatus(shopId, newStatus) {
    if (newStatus === 'closed') {
      if (currentAdminRole === 'operator') {
        showRoleRestrictionToast(t('Shop Closure', 'ဆိုင်ပိတ်သိမ်းခြင်း'));
        return;
      }
      showClosureModal(shopId);
      return;
    }
    const labels = {
      active: t('Activate Shop', 'ဆိုင်ဖွင့်လှစ်ရန်'),
      suspended: t('Suspend Shop', 'ဆိုင်ဆိုင်းငံ့ရန်'),
      approved: t('Set Shop to Approved', 'ဆိုင်ကို အတည်ပြုပြီးအခြေအနေသို့ ထားရန်')
    };
    const statusLabelsMm = { active: 'ဖွင့်လှစ်ထားသည်', suspended: 'ဆိုင်းငံ့ထားသည်', approved: 'အတည်ပြုပြီး' };
    showReasonModal(
      labels[newStatus] || newStatus,
      t('e.g. Compliance review, Operator discretion...', 'ဥပမာ- စည်းကမ်းစိစစ်ချက်၊ အော်ပရေတာ ဆုံးဖြတ်ချက်...'),
      reason => {
        const shop = shops.find(s => s.id === shopId);
        if (shop) {
          const old = shop.status;
          shop.status = newStatus;
          logAudit(shopId, 'status_changed', `Status: ${old} → ${newStatus} — ${reason}`, newStatus === 'suspended' ? 'critical' : 'warning');
          showToast('success', t('Status Updated', 'အခြေအနေ ပြောင်းလဲပြီး'), getLang() === 'mm' ? `ဆိုင်အခြေအနေကို “${statusLabelsMm[newStatus] || newStatus}” သို့ ပြောင်းလဲလိုက်ပါပြီ။` : `Shop is now ${newStatus}.`);
          render();
        }
      }
    );
  }

  function startReception(shopId) {
    showReasonModal(
      t('Start Online Booking Reception', 'အွန်လိုင်းဘွတ်ကင် လက်ခံမှု စတင်ရန်'),
      t('e.g. Initial store setup verified, ready for reservations...', 'ဥပမာ- ဆိုင်ကနဦးပြင်ဆင်မှု စစ်ဆေးပြီး၊ ဘွတ်ကင်လက်ခံရန် အသင့်ဖြစ်ပါပြီ...'),
      reason => {
        const shop = shops.find(s => s.id === shopId);
        if (shop) {
          const old = shop.status;
          shop.status = 'active';
          logAudit(shopId, 'status_changed', `Status: ${old} → active (Reception started) — ${reason}`, 'info');
          showToast('success', t('Reception Started', 'ဘွတ်ကင်လက်ခံမှု စတင်ပြီး'), getLang() === 'mm' ? `“${getShopName(shop)}” ဆိုင်သည် ယခု ဖွင့်လှစ်ပြီး ဧည့်သည်ဘွတ်ကင်များ လက်ခံနေပါပြီ။` : `Shop "${getShopName(shop)}" is now active and taking customer bookings.`);
          render();
        }
      }
    );
  }

  function returnToPrep(shopId) {
    showReasonModal(
      t('Return to Preparation', 'ပြင်ဆင်ဆဲအခြေအနေသို့ ပြန်ထားရန်'),
      t('e.g. Menu updates required, temporary onboarding rework...', 'ဥပမာ- မီနူးပြင်ဆင်ရန် လိုအပ်ခြင်း၊ ယာယီပြန်လည်ပြင်ဆင်ခြင်း...'),
      reason => {
        const shop = shops.find(s => s.id === shopId);
        if (shop) {
          const old = shop.status;
          shop.status = 'approved';
          logAudit(shopId, 'status_changed', `Status: ${old} → approved (Returned to prep) — ${reason}`, 'warning');
          showToast('info', t('Returned to Prep', 'ပြင်ဆင်ဆဲသို့ ပြန်ထားပြီး'), getLang() === 'mm' ? `“${getShopName(shop)}” ဆိုင်ကို အတည်ပြုပြီး (ပြင်ဆင်ဆဲ) အခြေအနေသို့ ပြန်လည်ထားရှိပါပြီ။` : `Shop "${getShopName(shop)}" returned to Approved (Preparation) status.`);
          render();
        }
      }
    );
  }

  // ── Action: Resume Reception with Publishing Requirements (§3.27.1 / §3.36 ①) ──
  function resumeReception(shopId) {
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    const reqs = shop.publishing_requirements || { business_hours: true, valid_tables: true, published_menus: true };
    const unmet = [];
    if (!reqs.business_hours) unmet.push(t('Business Hours (At least 1 active row)', 'ဆိုင်ဖွင့်ချိန် (အနည်းဆုံး ၁ ကြောင်း ရှိရမည်)'));
    if (!reqs.valid_tables) unmet.push(t('Valid Tables (At least 1 active table)', 'အသုံးပြုနိုင်သော စားပွဲ (အနည်းဆုံး ၁ လုံး ရှိရမည်)'));
    if (!reqs.published_menus) unmet.push(t('Published Menu (At least 1 active menu)', 'ထုတ်ပြန်ထားသော မီနူး (အနည်းဆုံး ၁ ခု ရှိရမည်)'));

    if (unmet.length === 0) {
      showReasonModal(
        t('Resume Online Booking Reception', 'အွန်လိုင်းဘွတ်ကင် လက်ခံမှု ပြန်လည်စတင်ရန်'),
        t('e.g. Compliance issue resolved, ready for reservations...', 'ဥပမာ- စည်းကမ်းဆိုင်ရာ ပြဿနာ ဖြေရှင်းပြီး၊ ဘွတ်ကင်လက်ခံရန် အသင့်ဖြစ်ပါပြီ...'),
        reason => {
          const old = shop.status;
          shop.status = 'active';
          logAudit(shopId, 'status_changed', `Status: ${old} → active (Reception resumed, requirements verified) — ${reason}`, 'info');
          showToast('success', t('Reception Resumed', 'ဘွတ်ကင်လက်ခံမှု ပြန်လည်စတင်ပြီး'), getLang() === 'mm' ? `ထုတ်ပြန်ခွင့် လိုအပ်ချက်အားလုံး ပြည့်စုံပါသည်။ “${getShopName(shop)}” ဆိုင်သည် ယခု ဘွတ်ကင်များ ပြန်လည်လက်ခံနေပါပြီ။` : `All public publishing requirements satisfied. Shop "${getShopName(shop)}" is now active and taking bookings.`);
          render();
        }
      );
    } else {
      // Requirements unmet -> Revert to approved (Preparation)
      showReasonModal(
        t('Revert to Preparation', 'ပြင်ဆင်ဆဲအခြေအနေသို့ ပြန်ပြောင်းရန်'),
        getLang() === 'mm' ? `မပြည့်စုံသေးသော လိုအပ်ချက်များ- ${unmet.join('၊ ')}။ ပြင်ဆင်ဆဲအခြေအနေသို့ ပြန်ထားမည်လား။` : `Missing requirements: ${unmet.join(', ')}. Return to preparation state?`,
        reason => {
          const old = shop.status;
          shop.status = 'approved';
          logAudit(shopId, 'status_changed', `Status: ${old} → approved (Public requirements unmet: ${unmet.join(', ')}) — ${reason}`, 'warning');
          showToast('warning', t('Returned to Preparation', 'ပြင်ဆင်ဆဲသို့ ပြန်ထားပြီး'), getLang() === 'mm' ? `ထုတ်ပြန်ခွင့် လိုအပ်ချက်များ မပြည့်စုံပါ (${unmet.join('၊ ')})။ အတည်ပြုပြီး (ပြင်ဆင်ဆဲ) အခြေအနေသို့ ပြန်ထားပါပြီ။` : `Public publishing requirements unmet (${unmet.join(', ')}). Returned to Approved (Prep) status.`);
          render();
        }
      );
    }
  }

  // ── Action: Shop Closure & Future Bookings Handling (BD §3.36 ①) ─
  function showClosureModal(shopId) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Shop Closure', 'ဆိုင်ပိတ်သိမ်းခြင်း'));
      return;
    }
    document.getElementById('ad04-closure-modal')?.remove();
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    const el = document.createElement('div');
    el.id = 'ad04-closure-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;padding:32px;width:100%;max-width:540px;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid var(--color-surface-container);">
          <span style="color:var(--color-error);">${getIcon('alertCircle', 28)}</span>
          <div>
            <div style="font-size:18px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${t('Shop Closure &amp; Future Booking Handling', 'ဆိုင်ပိတ်သိမ်းခြင်းနှင့် အနာဂတ်ဘွတ်ကင်များ စီမံခန့်ခွဲခြင်း')}</div>
          </div>
        </div>

        <div style="margin-bottom:16px;">
          <label style="font-size:12px;font-weight:700;letter-spacing:0.05em;color:var(--color-on-surface-variant);display:block;margin-bottom:8px;text-transform:uppercase;">${t('Future Reservations Handling', 'အနာဂတ် ကြိုတင်မှာယူမှုများ ကိုင်တွယ်ပုံ')}</label>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label style="border:1px solid var(--color-outline-variant);border-radius:8px;padding:12px;cursor:pointer;display:flex;align-items:flex-start;gap:10px;background:var(--color-bg);">
              <input type="radio" name="closure-disp" value="cancel_notify" checked style="margin-top:3px;">
              <div style="flex:1;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:13px;font-weight:600;color:var(--color-on-surface);">${t('Bulk Cancel &amp; Notify Customers', 'အစုလိုက်ပယ်ဖျက်ပြီး ဧည့်သည်များထံ အကြောင်းကြားမည်')}</span>
                  <span style="font-size:11px;font-weight:700;font-family:monospace;padding:2px 8px;border-radius:9999px;background:var(--color-error-container);color:var(--color-error);">shop_closed</span>
                </div>
                <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:3px;">
                  ${t('14 future bookings will be cancelled. Customers receive notification type: shop_closed (email / in-app).', 'အနာဂတ်ဘွတ်ကင် ၁၄ ခုကို အစုလိုက် ပယ်ဖျက်ပါမည်။ ဖောက်သည်ထံ အကြောင်းကြားအမျိုးအစား: shop_closed (email / in-app) ပို့ပါမည်။')}
                </div>
              </div>
            </label>
            <label style="border:1px solid var(--color-outline-variant);border-radius:8px;padding:12px;cursor:pointer;display:flex;align-items:flex-start;gap:10px;background:var(--color-surface);">
              <input type="radio" name="closure-disp" value="retain_shop" style="margin-top:3px;">
              <div style="flex:1;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:13px;font-weight:600;color:var(--color-on-surface);">${t('Retain for Manual Shop Handling', 'ဆိုင်မှ ကိုယ်တိုင်စီမံရန် ဆက်လက်ထားရှိမည်')}</span>
                  <span style="font-size:11px;font-weight:700;font-family:monospace;padding:2px 8px;border-radius:9999px;background:var(--color-warning-container);color:var(--color-warning);">shop_unavailable</span>
                </div>
                <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:3px;">
                  ${t('14 future bookings remain retained (no auto-cancel). Customers receive notification type: shop_unavailable.', 'အနာဂတ်ဘွတ်ကင် ၁၄ ခုကို ဆက်ထိန်းထားပါမည် (အလိုအလျောက် မပယ်ဖျက်ပါ)။ အကြောင်းကြားအမျိုးအစား: shop_unavailable ပို့ပါမည်။')}
                </div>
              </div>
            </label>
          </div>
        </div>

        <div style="background:var(--color-warning-container);border:1px solid var(--color-warning-container);border-radius:8px;padding:12px 14px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:200px;">
            <span style="color:var(--color-warning);">${getIcon('phone', 16)}</span>
            <span style="font-size:12px;color:var(--color-warning);">${t('No personal-data CSV export. Unreachable guests route to S-09 shop contact cases, then escalate to AD-04.', 'ကိုယ်ရေးအချက်အလက် CSV မထုတ်ပါ။ Email မရှိ/မရောက်ပါက S-09 ဆိုင်ဆက်သွယ်မှုအမှုမှတစ်ဆင့် AD-04 သို့ လွှဲလာပါသည်။')}</span>
          </div>
          <button type="button" onclick="ScreenAD04.showContactCasesModal('${shop.id}')" style="font-size:12px;font-weight:600;background:var(--color-surface);color:var(--color-warning);border:1px solid var(--color-warning-container);border-radius:6px;padding:6px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
            ${getIcon('phone', 12)} ${t('View Contact Cases', 'ဆက်သွယ်မှုအမှုများ ကြည့်မည်')}
          </button>
        </div>

        <div style="margin-bottom:20px;">
          <label style="font-size:12px;font-weight:600;font-family:'Inter',sans-serif;letter-spacing:0.05em;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('REASON FOR CLOSURE', 'ပိတ်သိမ်းရသည့် အကြောင်းပြချက်')} <span style="color:var(--color-error);">*</span></label>
          <textarea id="ad04-closure-reason" rows="2" placeholder="${t('e.g. Owner voluntary termination, lease ended...', 'ဥပမာ- ပိုင်ရှင်ဆန္ဒအလျောက် ပိတ်သိမ်းခြင်း၊ ဆိုင်ခန်းငှားရမ်းမှု သက်တမ်းကုန်ဆုံးခြင်း...')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;outline:none;background:var(--color-bg);"></textarea>
        </div>

        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button onclick="document.getElementById('ad04-closure-modal').remove()" style="padding:10px 18px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
          <button id="ad04-closure-confirm" style="padding:10px 20px;border-radius:8px;border:none;background:var(--color-error);color:var(--color-surface);font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(186,26,26,0.35);">
            ${t('Confirm Shop Closure', 'ဆိုင်ပိတ်သိမ်းမှု အတည်ပြုမည်')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(el);
    document.getElementById('ad04-closure-confirm').onclick = () => {
      const reason = (document.getElementById('ad04-closure-reason')?.value || '').trim();
      if (!reason) {
        document.getElementById('ad04-closure-reason').style.borderColor = 'var(--color-error)';
        showToast('error', t('Reason Required', 'အကြောင်းပြချက် လိုအပ်သည်'), t('Please provide a closure reason before proceeding.', 'ဆက်လက်မဆောင်ရွက်မီ ပိတ်သိမ်းရသည့် အကြောင်းပြချက်ကို ထည့်သွင်းပါ။'));
        return;
      }
      const disp = document.querySelector('input[name="closure-disp"]:checked')?.value || 'cancel_notify';
      const notifType = disp === 'cancel_notify' ? 'shop_closed' : 'shop_unavailable';
      const old = shop.status;
      shop.status = 'closed';
      logAudit(shopId, 'status_changed', `Status: ${old} → closed (Handling: ${disp === 'cancel_notify' ? 'Bulk Cancelled' : 'Retained for Shop'}, Notification: ${notifType}) — ${reason}`, 'critical');
      document.getElementById('ad04-closure-modal').remove();
      const dispMm = disp === 'cancel_notify' ? 'အစုလိုက်ပယ်ဖျက်ပြီး (shop_closed)' : 'ဆိုင်မှ ကိုယ်တိုင်စီမံရန် ထားရှိပြီး (shop_unavailable)';
      showToast('warning', t('Shop Closed', 'ဆိုင်ပိတ်သိမ်းပြီး'), getLang() === 'mm' ? `“${getShopName(shop)}” ဆိုင်ကို ပိတ်သိမ်းလိုက်ပါပြီ။ ဘွတ်ကင်စီမံမှု- ${dispMm}။` : `Shop "${getShopName(shop)}" is now closed. Notification: ${notifType}.`);
      render();
    };
  }

  function showContactCasesModal(shopId) {
    document.getElementById('ad04-contact-cases-modal')?.remove();
    const targetId = shopId || selectedShopId || '';
    const cases = targetId ? shopContactCases.filter(c => c.shop_id === targetId) : shopContactCases;
    const unresolved = cases.filter(c => c.status === 'pending').length;
    const el = document.createElement('div');
    el.id = 'ad04-contact-cases-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9200;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.onclick = (e) => { if (e.target === el) el.remove(); };
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;padding:24px;width:100%;max-width:680px;max-height:85vh;overflow-y:auto;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--color-outline-variant);">
          <div>
            <div style="font-size:17px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);display:flex;align-items:center;gap:8px;">
              ${getIcon('phone', 18)} ${t('Shop Contact Cases (Escalations)', 'ဆိုင်ဆက်သွယ်မှုအမှုများ (လွှဲလာသောအမှုများ)')}
            </div>
            <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">
              ${t(`Unresolved cases: ${unresolved} • Personal-data CSV export is disabled by privacy policy.`, `မပြီးသေးသော အမှု: ${unresolved} ခု • ကိုယ်ရေးအချက်အလက် CSV ထုတ်ယူမှုကို ပိတ်ထားပါသည်။`)}
            </div>
          </div>
          <button onclick="document.getElementById('ad04-contact-cases-modal').remove()" style="border:none;background:none;cursor:pointer;color:var(--color-outline);">${getIcon('x', 18)}</button>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left;">
            <thead>
              <tr style="background:var(--color-surface-container-low);border-bottom:1px solid var(--color-outline-variant);color:var(--color-on-surface-variant);">
                <th style="padding:8px 10px;">${t('Case ID', 'အမှုနံပါတ်')}</th>
                <th style="padding:8px 10px;">${t('Booking Ref', 'ဘွတ်ကင်နံပါတ်')}</th>
                <th style="padding:8px 10px;">${t('Source', 'အရင်းအမြစ်')}</th>
                <th style="padding:8px 10px;">${t('Reason', 'အကြောင်းရင်း')}</th>
                <th style="padding:8px 10px;">${t('Status', 'အခြေအနေ')}</th>
              </tr>
            </thead>
            <tbody>
              ${cases.length ? cases.map(c => `
                <tr style="border-bottom:1px solid var(--color-surface-container);">
                  <td style="padding:9px 10px;font-family:monospace;font-weight:700;color:var(--color-primary);">${c.id}</td>
                  <td style="padding:9px 10px;font-family:monospace;">${c.booking_ref}</td>
                  <td style="padding:9px 10px;">${c.source}</td>
                  <td style="padding:9px 10px;color:var(--color-on-surface-variant);">${c.reason}</td>
                  <td style="padding:9px 10px;">${c.status === 'pending' ? renderBadge('warning', 'clock', t('Pending', 'မပြီးသေး')) : renderBadge('success', 'check', t('Resolved', 'ပြီးစီးပြီး'))}</td>
                </tr>
              `).join('') : `<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--color-outline);">${t('No escalated contact cases for this shop.', 'ဤဆိုင်အတွက် လွှဲလာသော ဆက်သွယ်မှုအမှု မရှိပါ။')}</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:16px;">
          <button onclick="document.getElementById('ad04-contact-cases-modal').remove()" style="padding:8px 16px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">${t('Close', 'ပိတ်မည်')}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
  }

  function exportUnnotifiedGuestsCsv(shopId) {
    showContactCasesModal(shopId);
  }

  // ── Actions: Subscription Plan Tier & Downgrade Validation (BD §3.36 ③) ──
  function changePlan(shopId, newPlan) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Subscription Plan Change', 'စာချုပ်အစီအစဉ် ပြောင်းလဲခြင်း'));
      return;
    }
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    if (shop.subscription_status === 'cancelled') {
      showToast('error', t('Contract Terminated', 'စာချုပ် ရပ်စဲပြီးဖြစ်သည်'), t('Cannot change plan on a cancelled subscription.', 'စာချုပ်ရပ်စဲထားသဖြင့် အစီအစဉ် ပြောင်းလဲ၍ မရပါ။'));
      return;
    }
    if (shop.plan === newPlan) return;

    const targetSpec = planSpecs[newPlan];
    if (!targetSpec) return;

    const localizedPlanName = planLabel(newPlan);

    // Constraint Validation for Plan Downgrade (BD §3.36 ③)
    // 1. Shop Limit check
    const ownerShops = shops.filter(s => s.owner_id === shop.owner_id && s.status !== 'closed');
    if (targetSpec.shopLimit !== null && ownerShops.length > targetSpec.shopLimit) {
      showToast(
        'error',
        t('Downgrade Blocked', 'အစီအစဉ်လျှော့ချခြင်း ခွင့်မပြုပါ'),
        getLang() === 'mm'
          ? `${localizedPlanName} သို့ လျှော့ချ၍ မရပါ။ ပိုင်ရှင်တွင် လက်ရှိဖွင့်ထားသော ဆိုင် ${ownerShops.length} ဆိုင် ရှိနေပါသည် (ကန့်သတ်ချက်- ${targetSpec.shopLimit} ဆိုင်)။ အပိုဆိုင်များကို ဦးစွာ ပိတ်သိမ်းပါ။`
          : `Cannot downgrade to ${targetSpec.name}. Owner currently holds ${ownerShops.length} active shops (Limit: ${targetSpec.shopLimit}). Please close extra shops first.`
      );
      return;
    }

    // Confirmation & Comparison Modal (BD §3.36 L1977: Effective 1st of next month with Audit Reason)
    showPlanChangeModal(shop, shop.plan, newPlan, targetSpec, ownerShops);
  }

  // ── Action: Dedicated Plan Change Confirmation Modal (BD §3.36 ③) ──
  function showPlanChangeModal(shop, oldPlan, newPlan, targetSpec, ownerShops) {
    document.getElementById('ad04-plan-modal')?.remove();
    const oldSpec = planSpecs[oldPlan] || { name: oldPlan, base: 0 };
    const oldName = planLabel(oldPlan);
    const newName = planLabel(newPlan);
    const isUpgrade = newPlan === 'standard';

    // Calculate effective date (1st of next month per BD §3.36 L1977)
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const effectiveDateStr = nextMonth.toISOString().split('T')[0];

    const el = document.createElement('div');
    el.id = 'ad04-plan-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;padding:28px;width:100%;max-width:520px;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <!-- Header -->
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--color-surface-container);">
          <span style="color:var(--color-primary);">${getIcon('trending', 26)}</span>
          <div>
            <div style="font-size:18px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">
              ${isUpgrade ? t('Upgrade Subscription Plan', 'စာချုပ်အစီအစဉ် အဆင့်မြှင့်တင်ရန်') : t('Downgrade Subscription Plan', 'စာချုပ်အစီအစဉ် လျှော့ချရန်')}
            </div>
            <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">
              ${t('Owner', 'ဆိုင်ပိုင်ရှင်')}: <strong>${shop.owner_name}</strong> (${ownerShops.length} ${t('held shops', 'ဆိုင်')})
            </div>
          </div>
        </div>

        <!-- Plan Comparison Matrix -->
        <div style="background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <!-- Current Plan -->
            <div style="flex:1;text-align:center;padding:12px 8px;background:var(--color-surface);border-radius:8px;border:1px solid var(--color-outline-variant);">
              <div style="font-size:11px;font-weight:600;color:var(--color-outline);text-transform:uppercase;margin-bottom:4px;">
                ${t('Current Tier', 'လက်ရှိ အဆင့်')}
              </div>
              <div style="font-size:15px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">
                ${oldName}
              </div>
              <div style="font-size:12px;font-weight:600;color:var(--color-outline);margin-top:2px;">
                ${Number(oldSpec.base || 0).toLocaleString()} ${t('MMK/mo', 'ကျပ်/လ')}
              </div>
            </div>

            <!-- Arrow Indicator -->
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--color-primary);flex-shrink:0;">
              ${getIcon('arrowRight', 20)}
              <span style="font-size:10px;font-weight:700;color:var(--color-primary);text-transform:uppercase;">
                ${isUpgrade ? t('Upgrade', 'မြှင့်တင်မည်') : t('Downgrade', 'လျှော့ချမည်')}
              </span>
            </div>

            <!-- Target Plan -->
            <div style="flex:1;text-align:center;padding:12px 8px;background:var(--color-surface);border-radius:8px;border:2px solid var(--color-primary);box-shadow:0 4px 12px rgba(19,21,70,0.08);">
              <div style="font-size:11px;font-weight:700;color:var(--color-primary);text-transform:uppercase;margin-bottom:4px;">
                ${t('New Target Tier', 'ပြောင်းလဲမည့် အဆင့်')}
              </div>
              <div style="font-size:15px;font-weight:800;font-family:'Outfit',sans-serif;color:var(--color-primary);">
                ${newName}
              </div>
              <div style="font-size:12px;font-weight:700;color:var(--color-on-surface);margin-top:2px;">
                ${Number(targetSpec.base || 0).toLocaleString()} ${t('MMK/mo', 'ကျပ်/လ')}
              </div>
            </div>
          </div>
        </div>

        <!-- Effective Date Notice -->
        <div style="background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:8px;padding:10px 14px;margin-bottom:16px;display:flex;align-items:center;gap:10px;">
          <span style="color:var(--color-primary);flex-shrink:0;">${getIcon('calendar', 16)}</span>
          <div style="font-size:12.5px;color:var(--color-on-surface-variant);line-height:1.4;">
            <strong>${t('Effective Date', 'စတင်အသက်ဝင်မည့် ရက်စွဲ')}</strong>: ${effectiveDateStr} (${t('1st of next month', 'နောက်လ ၁ ရက်နေ့မှ စတင်အသက်ဝင်မည်')})
          </div>
        </div>

        <!-- Reason Input -->
        <div style="margin-bottom:20px;">
          <label style="font-size:12px;font-weight:600;letter-spacing:0.04em;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;text-transform:uppercase;">
            ${t('REASON FOR PLAN CHANGE', 'အစီအစဉ်ပြောင်းလဲရသည့် အကြောင်းပြချက်')} <span style="color:var(--color-error);">*</span>
          </label>
          <textarea id="ad04-plan-reason" rows="3" placeholder="${t('e.g. Upgrading per owner request due to booking volume increase...', 'ဥပမာ- လစဉ်ဘွတ်ကင်အရေအတွက် များပြားလာသဖြင့် ဆိုင်ပိုင်ရှင်၏ တောင်းဆိုချက်အရ အဆင့်မြှင့်တင်ခြင်း...')}"
            style="width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13.5px;font-family:'Inter',sans-serif;resize:vertical;outline:none;background:var(--color-bg);"
            onfocus="this.style.borderColor='var(--color-primary)';this.style.background='var(--color-surface)';"
            onblur="this.style.borderColor='var(--color-outline-variant)';"></textarea>
          <div id="ad04-plan-reason-err" style="display:none;color:var(--color-error);font-size:11.5px;margin-top:4px;">
            ${t('Please provide a reason for the audit log.', 'စနစ်မှတ်တမ်းအတွက် အကြောင်းပြချက် ထည့်သွင်းပေးပါ။')}
          </div>
        </div>

        <!-- Actions -->
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button onclick="document.getElementById('ad04-plan-modal').remove()" style="padding:10px 18px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13.5px;font-weight:600;cursor:pointer;">
            ${t('Cancel', 'မလုပ်တော့ပါ')}
          </button>
          <button id="ad04-plan-confirm-btn" style="padding:10px 22px;border-radius:8px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:13.5px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(19,21,70,0.25);display:inline-flex;align-items:center;gap:6px;">
            ${getIcon('check', 14)} ${t('Confirm Plan Change', 'အစီအစဉ်ပြောင်းလဲမှု အတည်ပြုမည်')}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(el);

    document.getElementById('ad04-plan-confirm-btn').onclick = () => {
      const reasonInput = document.getElementById('ad04-plan-reason');
      const reasonErr = document.getElementById('ad04-plan-reason-err');
      const reason = (reasonInput?.value || '').trim();
      if (!reason) {
        if (reasonInput) reasonInput.style.borderColor = 'var(--color-error)';
        if (reasonErr) reasonErr.style.display = 'block';
        reasonInput?.focus();
        return;
      }

      el.remove();

      ownerShops.forEach(os => {
        if (!Array.isArray(os.subscription_plan_periods)) {
          os.subscription_plan_periods = [
            { period_start: os.registered_at || '2026-01-15', period_end: null, plan: oldPlan, status: 'current', note: 'Active tier' }
          ];
        }
        os.subscription_plan_periods.push({
          period_start: effectiveDateStr,
          period_end: null,
          plan: newPlan,
          status: 'scheduled',
          note: `Scheduled change: ${oldPlan} → ${newPlan}`
        });
        os.plan = newPlan;
        os.quota = targetSpec.quota;
        os.monthly_base_mmk = targetSpec.base;
        os.overage_unit_mmk = targetSpec.overage;
        logAudit(os.id, 'plan_changed', `Plan: ${oldPlan} → ${newPlan} (Effective on 1st of next month) — ${reason}`, 'warning');
      });

      showToast(
        'success',
        t('Plan Scheduled', 'အစီအစဉ်ပြောင်းလဲမှု သတ်မှတ်ပြီး'),
        getLang() === 'mm'
          ? `စာချုပ်အစီအစဉ်ကို ${newName} သို့ ပြောင်းလဲလိုက်ပါပြီ။ နောက်လ ၁ ရက်နေ့ (${effectiveDateStr}) မှ စတင်အသက်ဝင်ပါမည်။`
          : `Subscription plan changed to ${targetSpec.name}. Effective from 1st of next month (${effectiveDateStr}).`
      );
      refreshViews(shop.owner_id);
    };
  }

  // ── Action: Issued Shop Slug Is Strictly Immutable (r262 policy) ──
  function showSlugEditModal() {
    const rid = (typeof Components !== 'undefined' && Components.makeRequestId) ? Components.makeRequestId() : '';
    showToast(
      'error',
      t('Slug Is Read-Only', 'Slug ကို ပြင်ဆင်၍ မရပါ'),
      t('Issued shop slugs are permanently immutable to protect reservation links and QR codes.', 'ထုတ်ပြီးသား ဆိုင် slug များသည် QR ကုဒ်နှင့် ဘွတ်ကင်လင့်ခ်များ မပျက်စေရန် ပြင်ဆင်ခွင့်မရှိပါ။'),
      { code: 'SLUG_IMMUTABLE', requestId: rid }
    );
  }

  // ── Action: Direct Subscription Status Update (BD §3.36 ③ L1985) ────
  function updateSubscriptionStatus(shopId, newStatus) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Subscription Status Update', 'စာချုပ်အခြေအနေ ပြင်ဆင်ခြင်း'));
      return;
    }
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    const oldStatus = shop.subscription_status || 'active';
    if (oldStatus === newStatus) return;

    if (newStatus === 'cancelled' && !shop.ended_on) {
      // Default ended_on to end of current month per BD §3.36 ③
      const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0];
      shop.ended_on = endOfMonth;
    }

    const ownerShops = shops.filter(s => s.owner_id === shop.owner_id);
    ownerShops.forEach(os => {
      os.subscription_status = newStatus;
      if (newStatus === 'cancelled') {
        if (!os.ended_on) os.ended_on = shop.ended_on;
        if (os.status !== 'closed') {
          os.status = 'closed';
          os.closed_at = new Date().toISOString();
        }
      }
      logAudit(os.id, 'subscription_status_updated', `Subscription status: ${oldStatus} → ${newStatus}`, newStatus === 'cancelled' ? 'critical' : 'warning');
    });

    const subStatusMm = {
      trial: 'စမ်းသပ်ကာလ',
      trial_ended: 'စမ်းသပ်ကာလကုန်ဆုံး',
      active: 'အသက်ဝင်နေသည်',
      suspended: 'ဆိုင်းငံ့ထားသည်',
      cancelled: 'ပယ်ဖျက်ပြီး'
    };
    showToast(
      'success',
      t('Status Updated', 'အခြေအနေ ပြောင်းလဲပြီး'),
      getLang() === 'mm'
        ? `ဆိုင် ${ownerShops.length} ဆိုင်လုံးအတွက် စာချုပ်အခြေအနေကို “${subStatusMm[newStatus] || newStatus}” ဟု သတ်မှတ်လိုက်ပါပြီ။`
        : `Subscription status set to "${newStatus}" for all ${ownerShops.length} shop(s).`
    );
    refreshViews(shop.owner_id);
  }

  // ── Action: Direct Scheduled Cancellation Date (ended_on) (BD §3.36 ③ L1984) ────
  function updateEndedOn(shopId, newDate) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Cancellation Date Update', 'ပယ်ဖျက်မည့်ရက်စွဲ ပြင်ဆင်ခြင်း'));
      return;
    }
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    const val = (newDate || '').trim();
    const ownerShops = shops.filter(s => s.owner_id === shop.owner_id);
    ownerShops.forEach(os => {
      os.ended_on = val ? val : null;
      logAudit(os.id, 'ended_on_updated', val ? `Scheduled cancellation date set to ${val}` : 'Scheduled cancellation date cleared', 'warning');
    });
    showToast(
      'info',
      t('Cancellation Date', 'ပယ်ဖျက်မည့်ရက်စွဲ'),
      val
        ? (getLang() === 'mm' ? `ပယ်ဖျက်မည့်ရက်စွဲကို ${val} ဟု သတ်မှတ်လိုက်ပါပြီ။` : `Cancellation scheduled for ${val}.`)
        : t('Cancellation date cleared.', 'ပယ်ဖျက်မည့်ရက်စွဲကို ရှင်းလင်းလိုက်ပါပြီ။')
    );
    refreshViews(shop.owner_id);
  }

  // ── Confirmation Modals for Contract Lifecycle Operations ────────
  function confirmSuspendBilling(shopId) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Suspend Billing', 'စာချုပ်ဆိုင်းငံ့ခြင်း'));
      return;
    }
    const targetId = shopId || selectedShopId || 'shop-001';
    const shop = shops.find(s => s.id === targetId);
    const ownerName = shop ? shop.owner_name : '';
    showConfirmDialog({
      title: t('Suspend Billing', 'အခကြေးငွေကောက်ခံမှု ဆိုင်းငံ့ခြင်း'),
      message: t(
        `Suspend billing for this contract (${ownerName})? Shop booking reception will NOT be stopped.`,
        `ဤစာချုပ် (${ownerName}) ၏ အခကြေးငွေကောက်ခံမှုကို ဆိုင်းငံ့မည်လား။ (ဆိုင်၏ ဘွတ်ကင်လက်ခံမှုကို မရပ်ပါ)`
      ),
      note: t(
        'Billing charges will be temporarily suspended, but shops will remain open for customer reservations.',
        'လစဉ် အခကြေးငွေကောက်ခံမှုကို ခေတ္တရပ်ဆိုင်းထားမည်ဖြစ်သော်လည်း ဆိုင်များ၏ ဘွတ်ကင်လက်ခံမှုများကို ပုံမှန်အတိုင်း ဆက်လက်ဖွင့်ထားပါမည်။'
      ),
      confirmLabel: t('Suspend Billing', 'ဆိုင်းငံ့မည်'),
      confirmIcon: 'alertCircle',
      isDanger: false,
      onConfirm: () => updateSubscriptionStatus(targetId, 'suspended')
    });
  }

  function confirmResumeSubscription(shopId) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Resume Subscription', 'စာချုပ်ပြန်လည်စတင်ခြင်း'));
      return;
    }
    const targetId = shopId || selectedShopId || 'shop-001';
    showConfirmDialog({
      title: t('Resume Subscription', 'စာချုပ်ပြန်လည်စတင်ခြင်း'),
      message: t(
        'Resume billing and restore subscription to active status?',
        'စာချုပ်ကို ပြန်လည်အသက်သွင်းပြီး လစဉ်ငွေကောက်ခံမှုကို ပြန်လည်စတင်မည်လား။'
      ),
      confirmLabel: t('Resume Subscription', 'ပြန်လည်စတင်မည်'),
      confirmIcon: 'check',
      isDanger: false,
      onConfirm: () => updateSubscriptionStatus(targetId, 'active')
    });
  }

  function confirmRevokeCancellation(shopId) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Revoke Cancellation', 'ပယ်ဖျက်မှု အစီအစဉ် ရုပ်သိမ်းခြင်း'));
      return;
    }
    const targetId = shopId || selectedShopId || 'shop-001';
    showConfirmDialog({
      title: t('Revoke Scheduled Cancellation', 'ပယ်ဖျက်မှု အစီအစဉ် ရုပ်သိမ်းခြင်း'),
      message: t(
        'Revoke scheduled cancellation and keep subscription active?',
        'ပယ်ဖျက်ရန် စီစဉ်ထားမှုကို ရုပ်သိမ်းပြီး စာချုပ်ကို ပုံမှန်အတိုင်း ဆက်လက်ထားရှိမည်လား။'
      ),
      note: t(
        'The scheduled cancellation date will be cleared and the subscription will remain uninterrupted.',
        'သတ်မှတ်ထားသော ရပ်စဲမည့်ရက်စွဲကို ဖျက်ပယ်ပြီး စာချုပ်ကို ပုံမှန်အတိုင်း ဆက်လက်ထားရှိပါမည်။'
      ),
      confirmLabel: t('Revoke Cancellation', 'ရုပ်သိမ်းမည်'),
      confirmIcon: 'x',
      isDanger: false,
      onConfirm: () => updateEndedOn(targetId, '')
    });
  }

  function confirmTerminateSubscription(shopId) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Terminate Subscription', 'စာချုပ်အပြီးတိုင် ဖျက်သိမ်းခြင်း'));
      return;
    }
    const targetId = shopId || selectedShopId || 'shop-001';
    showConfirmDialog({
      title: t('Confirm Contract Termination', 'စာချုပ်အပြီးတိုင် ဖျက်သိမ်းခြင်း'),
      message: t(
        'Confirm termination of subscription? All held shops will be marked Closed.',
        'စာချုပ်ကို အပြီးတိုင် ဖျက်သိမ်းမည်လား။ ပိုင်ဆိုင်သည့် ဆိုင်များအားလုံး ပိတ်သိမ်းပါမည်။'
      ),
      note: t(
        'All associated shops under this owner will be immediately marked as Closed and stop accepting customer bookings.',
        'သတိပေးချက်- ဤပိုင်ရှင်အောက်ရှိ ဆိုင်များအားလုံး ချက်ချင်း ပိတ်သိမ်းမည်ဖြစ်ပြီး ဖောက်သည်ဘွတ်ကင်လက်ခံမှုများ ရပ်တန့်သွားပါမည်။'
      ),
      confirmLabel: t('Confirm Cancellation', 'ဖျက်သိမ်းမှု အတည်ပြုမည်'),
      confirmIcon: 'alertTriangle',
      isDanger: true,
      onConfirm: () => updateSubscriptionStatus(targetId, 'cancelled')
    });
  }

  // ── Helper: Auto-compute month-end date from cancellation request date ──
  function computeMonthEndDate(dateStr) {
    if (!dateStr) return '';
    const parts = String(dateStr).split('-').map(Number);
    if (parts.length !== 3 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return '';
    const lastDay = new Date(Date.UTC(parts[0], parts[1], 0));
    return lastDay.toISOString().split('T')[0];
  }

  function recomputeCancelMonthEnd(requestDateStr) {
    const out = document.getElementById('ad04-schedule-date-input');
    if (out) out.value = computeMonthEndDate(requestDateStr);
  }

  // ── Action: Show Schedule Cancellation Modal (BD §3.36 ③) ────
  function showScheduleCancellationModal(shopId) {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('Schedule Cancellation', 'စာချုပ်ဖျက်သိမ်းရန် စီစဉ်ခြင်း'));
      return;
    }
    document.getElementById('ad04-schedule-cancel-modal')?.remove();
    const targetId = shopId || selectedShopId || 'shop-001';
    const shop = shops.find(s => s.id === targetId);
    if (!shop) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const defaultEnd = computeMonthEndDate(todayStr);

    const el = document.createElement('div');
    el.id = 'ad04-schedule-cancel-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;padding:28px;width:100%;max-width:500px;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid var(--color-surface-container);">
          <span style="color:var(--color-error);">${getIcon('calendar', 24)}</span>
          <div>
            <div style="font-size:18px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${t('Schedule Subscription Cancellation', 'စာချုပ်ဖျက်သိမ်းရန် စီစဉ်သတ်မှတ်ခြင်း')}</div>
            <div style="font-size:12px;color:var(--color-outline);">${shop.owner_name} &bull; ${shop.name}</div>
          </div>
        </div>

        <div style="background:var(--color-error-container);border-radius:10px;padding:12px 14px;margin-bottom:16px;display:flex;gap:10px;align-items:flex-start;">
          <span style="color:var(--color-error);flex-shrink:0;margin-top:2px;">${getIcon('alertTriangle', 16)}</span>
          <div style="font-size:12px;color:var(--color-error);line-height:1.45;">
            ${t(
              'Enter the cancellation request date. The effective end date (ended_on) is automatically set to the last day of that month (read-only) with no prorated refund.',
              'ရပ်စဲလျှောက်ထားသည့်ရက်ကို ဖြည့်သွင်းပါ။ အဆုံးရက် (ended_on) သည် အဲဒီလ၏ နောက်ဆုံးရက်သို့ အလိုအလျောက် တွက်ချက်သတ်မှတ်မည်ဖြစ်ပြီး တိုက်ရိုက်ပြင်ဆင်၍ မရပါ။'
            )}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:20px;">
          <div>
            <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">
              ${t('CANCELLATION REQUEST DATE', 'ရပ်စဲလျှောက်ထားသည့်ရက်')} <span style="color:var(--color-error);">*</span>
            </label>
            <input id="ad04-cancel-request-date" type="date" value="${todayStr}" onchange="ScreenAD04.recomputeCancelMonthEnd(this.value)" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;background:var(--color-surface);color:var(--color-on-surface);outline:none;">
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;display:flex;align-items:center;gap:6px;">
              ${getIcon('lock', 12)} ${t('AUTO-COMPUTED EFFECTIVE END DATE (ended_on)', 'အလိုအလျောက် တွက်ချက်ထားသော လကုန်ရက် (ended_on)')}
            </label>
            <input id="ad04-schedule-date-input" type="text" value="${shop.ended_on || defaultEnd}" readonly style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;font-family:monospace;font-weight:700;background:var(--color-surface-container-low);color:var(--color-primary);cursor:not-allowed;">
            <div style="font-size:11.5px;color:var(--color-outline);margin-top:4px;">
              ${t('Read-only: automatically set to month-end from the cancellation request date.', 'ဖတ်ရုံသာ- ရပ်စဲလျှောက်ထားသည့်ရက်၏ လကုန်ရက်ကို အလိုအလျောက် သတ်မှတ်ထားပါသည်။')}
            </div>
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">
              ${t('CANCELLATION REASON / MEMO', 'ဖျက်သိမ်းရသည့် အကြောင်းပြချက်')}
            </label>
            <textarea id="ad04-schedule-memo" rows="2" placeholder="${t('e.g. Store closure / relocation request...', 'ဥပမာ- ဆိုင်ပိတ်သိမ်းခြင်း သို့မဟုတ် နေရာပြောင်းရွှေ့ခြင်း...')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;background:var(--color-bg);color:var(--color-on-surface);outline:none;resize:vertical;"></textarea>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button onclick="document.getElementById('ad04-schedule-cancel-modal')?.remove()" style="padding:9px 16px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
          <button id="ad04-confirm-schedule-btn" style="padding:9px 18px;border-radius:8px;border:none;background:var(--color-error);color:var(--color-surface);font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
            ${getIcon('calendar', 14)} ${t('Confirm Schedule', 'ရက်စွဲသတ်မှတ်မည်')}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('ad04-confirm-schedule-btn').onclick = () => {
      const reqDate = document.getElementById('ad04-cancel-request-date')?.value;
      const dateVal = computeMonthEndDate(reqDate);
      if (!reqDate || !dateVal) {
        showToast('error', t('Date Required', 'ရက်စွဲလိုအပ်သည်'), t('Please select a cancellation request date.', 'ရပ်စဲလျှောက်ထားသည့်ရက်ကို ရွေးချယ်ပါ။'));
        return;
      }
      document.getElementById('ad04-schedule-cancel-modal')?.remove();
      updateEndedOn(shop.id, dateVal);
    };
  }

  // ── Action: Owner Account Transfer (Handover) (BD §3.36 ②) ────
  function showOwnerTransferModal(shopId) {
    document.getElementById('ad04-transfer-modal')?.remove();
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    const currentOwner = shop.accounts.find(a => a.role === 'shop_owner') || { name: shop.owner_name, email: shop.owner_email };

    const el = document.createElement('div');
    el.id = 'ad04-transfer-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;padding:32px;width:100%;max-width:540px;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid var(--color-surface-container);">
          <span style="color:var(--color-primary);">${getIcon('users', 26)}</span>
          <div>
            <div style="font-size:18px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${t('Transfer Ownership', 'ပိုင်ဆိုင်မှု လွှဲပြောင်းရန်')}</div>
          </div>
        </div>

        <div style="background:var(--color-bg);border:1px solid var(--color-surface-container);border-radius:10px;padding:12px 14px;margin-bottom:16px;">
          <div style="font-size:11px;font-weight:700;color:var(--color-outline);text-transform:uppercase;margin-bottom:4px;">${t('Current Owner Record', 'လက်ရှိ ပိုင်ရှင်မှတ်တမ်း')}</div>
          <div style="font-size:14px;font-weight:600;color:var(--color-on-surface);">${currentOwner.name} &lt;${currentOwner.email}&gt;</div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;" class="form-row-responsive">
          <div>
            <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('NEW OWNER NAME', 'ပိုင်ရှင်အသစ် အမည်')} <span style="color:var(--color-error);">*</span></label>
            <input id="ad04-new-owner-name" type="text" placeholder="${t('e.g. Daw Su Su', 'ဥပမာ- Daw Su Su')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
          </div>
          <div>
            <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('NEW OWNER EMAIL', 'ပိုင်ရှင်အသစ် အီးမေးလ်')} <span style="color:var(--color-error);">*</span></label>
            <input id="ad04-new-owner-email" type="email" placeholder="${t('e.g. susu@restaurant.com', 'ဥပမာ- susu@restaurant.com')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
          </div>
        </div>

        <div style="margin-bottom:14px;">
          <label style="font-size:12px;font-weight:700;letter-spacing:0.05em;color:var(--color-on-surface-variant);display:block;margin-bottom:8px;text-transform:uppercase;">${t('Former Owner Disposition', 'ယခင်ပိုင်ရှင် အကောင့်စီမံခန့်ခွဲမှု')}</label>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label style="border:1px solid var(--color-outline-variant);border-radius:8px;padding:10px 12px;cursor:pointer;display:flex;align-items:center;gap:10px;background:var(--color-bg);">
              <input type="radio" name="former-disp" value="revoke" checked>
              <span style="font-size:13px;color:var(--color-on-surface);">${t('Deactivate &amp; Revoke Access (Default)', 'အကောင့်ပိတ်သိမ်းပြီး ဝင်ရောက်ခွင့် ရုပ်သိမ်းမည် (မူလ)')}</span>
            </label>
            <label style="border:1px solid var(--color-outline-variant);border-radius:8px;padding:10px 12px;cursor:pointer;display:flex;align-items:center;gap:10px;background:var(--color-surface);">
              <input type="radio" name="former-disp" value="suspend">
              <span style="font-size:13px;color:var(--color-on-surface);">${t('Retain Account in Suspended Status', 'ဆိုင်းငံ့အခြေအနေဖြင့် အကောင့်ကို ဆက်လက်ထားရှိမည်')}</span>
            </label>
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('TRANSFER REASON', 'လွှဲပြောင်းရသည့် အကြောင်းပြချက်')} <span style="color:var(--color-error);">*</span></label>
          <textarea id="ad04-transfer-reason" rows="2" placeholder="${t('e.g. Legal business succession, executive changeover...', 'ဥပမာ- တရားဝင် လုပ်ငန်းဆက်ခံခြင်း၊ စီမံခန့်ခွဲသူ အပြောင်းအလဲ...')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;outline:none;background:var(--color-bg);"></textarea>
        </div>

        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button onclick="document.getElementById('ad04-transfer-modal').remove()" style="padding:10px 18px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
          <button id="ad04-transfer-confirm" style="padding:10px 20px;border-radius:8px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(15,17,66,0.25);">
            ${t('Execute Handover', 'လွှဲပြောင်းမှု အတည်ပြုမည်')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(el);

    document.getElementById('ad04-transfer-confirm').onclick = () => {
      const newName = (document.getElementById('ad04-new-owner-name')?.value || '').trim();
      const newEmail = (document.getElementById('ad04-new-owner-email')?.value || '').trim();
      const disp = document.querySelector('input[name="former-disp"]:checked')?.value || 'revoke';
      const reason = (document.getElementById('ad04-transfer-reason')?.value || '').trim();

      if (!newName || !newEmail) {
        showToast('error', t('Missing Information', 'အချက်အလက် မပြည့်စုံပါ'), t('Please provide new owner name and email.', 'ပိုင်ရှင်အသစ်၏ အမည်နှင့် အီးမေးလ်ကို ထည့်သွင်းပါ။'));
        return;
      }
      if (!reason) {
        showToast('error', t('Reason Required', 'အကြောင်းပြချက် လိုအပ်သည်'), t('Please enter an explanation for the ownership transfer.', 'ပိုင်ဆိုင်မှု လွှဲပြောင်းရသည့် အကြောင်းပြချက်ကို ထည့်သွင်းပါ။'));
        return;
      }

      // 1-Transaction Handover: deactivate old owner, insert new owner, update shop references
      const oldOwnerAcc = shop.accounts.find(a => a.role === 'shop_owner');
      if (oldOwnerAcc) {
        if (disp === 'revoke') {
          oldOwnerAcc.status = 'suspended';
          oldOwnerAcc.role = 'shop_staff';
        } else {
          oldOwnerAcc.status = 'suspended';
        }
      }

      const newOwnerId = 'acc-own-' + Date.now();
      shop.accounts.unshift({
        id: newOwnerId,
        name: newName,
        email: newEmail,
        role: 'shop_owner',
        status: 'active',
        last_login_at: null
      });

      shop.owner_name = newName;
      shop.owner_email = newEmail;

      logAudit(shopId, 'owner_transferred', `Ownership transferred to ${newName} <${newEmail}> (Former owner: ${disp === 'revoke' ? 'Revoked' : 'Suspended'}) — ${reason}`, 'warning', newEmail);
      document.getElementById('ad04-transfer-modal').remove();
      showToast('success', t('Ownership Transferred', 'ပိုင်ဆိုင်မှု လွှဲပြောင်းပြီး'), getLang() === 'mm' ? `အဓိကပိုင်ဆိုင်မှုကို ${newName} ထံ လွှဲပြောင်းပြီးပါပြီ။ ဖိတ်ကြားစာအီးမေးလ် ပေးပို့လိုက်ပါပြီ (MAIL-17)။` : `Primary ownership transferred to ${newName}. Invitation email dispatched (MAIL-17).`);
      renderDetail();
    };
  }

  // ── Action: Upgrade Proposal Recording (BD §3.36 ③) ────────────
  function recordUpgradeProposal(shopId) {
    showReasonModal(
      t('Record Upgrade Proposal', 'အဆင့်မြှင့်တင်ရန် အကြံပြုချက် မှတ်တမ်းတင်ခြင်း'),
      t('e.g. Contacted owner via telephone on 2026-07-28; presented Standard tier benefits...', 'ဥပမာ- 2026-07-28 တွင် ပိုင်ရှင်ထံ ဖုန်းဖြင့် ဆက်သွယ်ပြီး စံအစီအစဉ်၏ အကျိုးကျေးဇူးများကို ရှင်းပြခဲ့သည်...'),
      note => {
        const shop = shops.find(s => s.id === shopId) || shops[0];
        logAudit(shop.id, 'upgrade_proposal_logged', `Operator recorded upgrade proposal outreach: ${note}`);
        showToast('success', t('Outreach Logged', 'ဆက်သွယ်မှု မှတ်တမ်းတင်ပြီး'), t('Upgrade suggestion outreach recorded in audit timeline.', 'အဆင့်မြှင့်တင်ရန် အကြံပြုဆက်သွယ်မှုကို စစ်ဆေးမှတ်တမ်းတွင် သိမ်းဆည်းပြီးပါပြီ။'));
        refreshViews(shop.owner_id);
      }
    );
  }


  // ── CSV & Credential Utilities ─────────────────────────────────
  function exportUsageCsv(shopId) {
    const targetId = shopId || selectedShopId || 'shop-001';
    const shop = shops.find(s => s.id === targetId);
    if (!shop) return;
    showToast('success', t('CSV Export Ready', 'CSV ထုတ်ယူမှု အဆင်သင့်ဖြစ်ပါပြီ'), getLang() === 'mm' ? `subscription_usages_${shop.id}_2026-07.csv ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ` : `Downloaded subscription_usages_${shop.id}_2026-07.csv`);
  }

  // ── Action: Batch Monthly Usages CSV Export across All Contracts (RPT-08 · BD §3.36 ③) ──
  function exportAllUsagesCsv(month = '2026-07') {
    const rows = [
      ['Subscription ID', 'Owner Name', 'Owner Email', 'Plan', 'Held Shops', 'Completed Visits', 'Quota', 'Excess Visits', 'Base Fee (MMK)', 'Extra Shop Fee (MMK)', 'Excess Fee (MMK)', 'Total Billing Excl Tax (MMK)', 'Tax Rate', 'Status']
    ];
    const uniqueOwners = getUniqueOwners();
    uniqueOwners.forEach(o => {
      const u = o.subscription_usages[0] || {
        base_amount: planSpecs[o.plan]?.base || 0,
        extra_shop_fee: 0,
        excess_amount: 0,
        total_amount: planSpecs[o.plan]?.base || 0,
        tax_rate: '0%',
        is_finalized: true
      };
      rows.push([
        o.owner_id,
        `"${o.owner_name}"`,
        o.owner_email,
        o.plan,
        o.held_shops.length,
        o.completed_visits,
        o.quota_visits === null ? 'unlimited' : o.quota_visits,
        0,
        u.base_amount,
        u.extra_shop_fee || 0,
        u.excess_amount || 0,
        u.total_amount,
        u.tax_rate || '0%',
        u.is_finalized ? 'Finalized' : 'Provisional'
      ]);
    });
    const csvContent = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscription_usages_all_contracts_${month}_RPT08.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('success', t('Batch CSV Exported', 'စာချုပ်အားလုံး CSV ထုတ်ယူပြီး'), getLang() === 'mm' ? `${month} အတွက် စာချုပ် ${uniqueOwners.length} ခုကို CSV ဖိုင်အဖြစ် ထုတ်ယူပြီးပါပြီ။` : `Exported ${uniqueOwners.length} contracts for ${month} to CSV.`);
  }

  function sendOwner2FAReset(shopId) {
    const targetId = shopId || selectedShopId || 'shop-001';
    const shop = shops.find(s => s.id === targetId);
    if (!shop) return;
    const owner = shop.accounts.find(a => a.role === 'shop_owner') || shop.accounts[0];
    if (!owner) {
      showToast('error', t('No Owner Account', 'ပိုင်ရှင်အကောင့် မရှိပါ'), t('No owner account found for this shop.', 'ဤဆိုင်အတွက် ပိုင်ရှင်အကောင့် မတွေ့ရှိပါ။'));
      return;
    }
    logAudit(targetId, 'password_reset', `1-time 2FA reset link (valid 1 hour) dispatched to ${owner.email} (MAIL-19)`, 'warning', owner.email);
    showToast('info', t('2FA Reset Link Sent', '2FA ပြန်လည်သတ်မှတ်လင့်ခ် ပို့ပြီး'), getLang() === 'mm' ? `တစ်ကြိမ်သုံး 2FA ပြန်လည်သတ်မှတ်လင့်ခ် (၁ နာရီသက်တမ်းရှိ) ကို ${owner.email} ထံ ပေးပို့လိုက်ပါပြီ (MAIL-19)` : `1-time 2FA reset link (valid 1 hour) dispatched to ${owner.email}`);
    refreshViews(shop.owner_id);
  }

  // ── Action: Transition to Paid Plan (BD §3.36 ③) ───────────────
  function showTransitionToPaidModal(shopId, defaultPlan = 'starter') {
    document.getElementById('ad04-transition-modal')?.remove();
    const targetId = shopId || selectedShopId || 'shop-001';
    const shop = shops.find(s => s.id === targetId);
    if (!shop) return;
    const selectedPlan = (defaultPlan === 'standard') ? 'standard' : 'starter';
    const el = document.createElement('div');
    el.id = 'ad04-transition-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;padding:32px;width:100%;max-width:480px;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid var(--color-surface-container);">
          <span style="color:var(--color-primary);">${getIcon('trending', 26)}</span>
          <div>
            <div style="font-size:18px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${t('Transition to Paid Subscription', 'အခပေး စာချုပ်အစီအစဉ်သို့ ပြောင်းလဲရန်')}</div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:20px;">
          <div>
            <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('SELECT PAID PLAN', 'အခပေး အစီအစဉ် ရွေးချယ်ပါ')} <span style="color:var(--color-error);">*</span></label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <label style="border:1px solid var(--color-outline-variant);border-radius:8px;padding:10px;cursor:pointer;background:var(--color-surface);display:flex;flex-direction:column;gap:2px;">
                <input type="radio" name="tr-plan" value="starter" ${selectedPlan === 'starter' ? 'checked' : ''} style="margin-right:4px;">
                <span style="font-weight:700;font-size:13px;color:var(--color-info);">${t('Starter', 'အခြေခံအစီအစဉ်')}</span>
                <span style="font-size:11px;color:var(--color-outline);">${t('30,000 MMK/mo · 75 quota', '30,000 ကျပ်/လ · ဘွတ်ကင် ၇၅ ခု')}</span>
              </label>
              <label style="border:1px solid var(--color-outline-variant);border-radius:8px;padding:10px;cursor:pointer;background:var(--color-surface);display:flex;flex-direction:column;gap:2px;">
                <input type="radio" name="tr-plan" value="standard" ${selectedPlan === 'standard' ? 'checked' : ''} style="margin-right:4px;">
                <span style="font-weight:700;font-size:13px;color:var(--color-success);">${t('Standard', 'စံအစီအစဉ်')}</span>
                <span style="font-size:11px;color:var(--color-outline);">${t('70,000 MMK/mo · Unlimited', '70,000 ကျပ်/လ · အကန့်အသတ်မရှိ')}</span>
              </label>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;" class="form-row-responsive">
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('AGREEMENT DATE/TIME', 'သဘောတူညီသည့် ရက်စွဲ/အချိန်')} <span style="color:var(--color-error);">*</span></label>
              <input id="tr-agreed-at" type="datetime-local" value="${new Date().toISOString().slice(0, 16)}" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;outline:none;background:var(--color-bg);">
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('PAID START DATE', 'အခပေး စတင်မည့်ရက်စွဲ')} <span style="color:var(--color-error);">*</span></label>
              <input id="tr-start-date" type="date" value="${new Date().toISOString().split('T')[0]}" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;outline:none;background:var(--color-bg);">
            </div>
          </div>
        </div>

        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button onclick="document.getElementById('ad04-transition-modal').remove()" style="padding:10px 18px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
          <button id="ad04-transition-confirm" style="padding:10px 20px;border-radius:8px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(15,17,66,0.25);">
            ${t('Confirm Transition', 'ပြောင်းလဲမှု အတည်ပြုမည်')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(el);
    document.getElementById('ad04-transition-confirm').onclick = () => {
      const plan = document.querySelector('input[name="tr-plan"]:checked')?.value || 'starter';
      const agreedAt = document.getElementById('tr-agreed-at')?.value || new Date().toISOString();
      const startDate = document.getElementById('tr-start-date')?.value || new Date().toISOString().split('T')[0];
      const spec = planSpecs[plan];
      const ownerShops = shops.filter(s => s.owner_id === shop.owner_id);
      ownerShops.forEach(os => {
        os.plan = plan;
        os.subscription_status = 'active';
        os.agreed_at = agreedAt;
        os.paid_started_on = startDate;
        os.quota = spec.quota;
        os.monthly_base_mmk = spec.base;
        os.overage_unit_mmk = spec.overage;
        logAudit(os.id, 'plan_changed', `Transitioned to paid plan: ${spec.name} (Agreed: ${agreedAt}, Paid start: ${startDate})`, 'info');
      });
      document.getElementById('ad04-transition-modal').remove();
      showToast('success', t('Plan Transitioned', 'အစီအစဉ် ပြောင်းလဲပြီး'), getLang() === 'mm' ? `စာချုပ်ကို အခပေး ${planLabel(plan)} သို့ ပြောင်းလဲပြီးပါပြီ။` : `Contract transitioned to paid ${spec.name} plan.`);
      refreshViews(shop.owner_id);
    };
  }

  // ── Action: New Shop Agency Onboarding (BD §3.36 ⓪) ───────────
  function updateSlugCandidate(name) {
    const latinPart = (name || '').replace(/[^a-zA-Z0-9\s-]/g, '').trim();
    const slug = (latinPart || 'shop-' + Math.random().toString(36).substring(2, 8)).toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/^-+|-+$/g, '');
    const slugInput = document.getElementById('ob-slug');
    const slugPreview = document.getElementById('ob-slug-preview');
    if (slugInput) slugInput.value = slug;
    if (slugPreview) slugPreview.textContent = slug;
  }

  const townshipCoordinates = {
    'Kyauktada':  { lat: 16.7725, lng: 96.1610 },
    'Bahan':      { lat: 16.8123, lng: 96.1558 },
    'Kamayut':    { lat: 16.8286, lng: 96.1287 },
    'Sanchaung':  { lat: 16.8040, lng: 96.1332 },
    'Dagon':      { lat: 16.7972, lng: 96.1465 },
    'Mayangone':  { lat: 16.8672, lng: 96.1458 },
    'Yankin':     { lat: 16.8370, lng: 96.1685 },
    'Botataung':  { lat: 16.7689, lng: 96.1738 },
    'Lanmadaw':   { lat: 16.7770, lng: 96.1480 },
    'Latha':      { lat: 16.7758, lng: 96.1528 }
  };

  function geocodeAddress() {
    const addr = (document.getElementById('ob-address')?.value || '').trim();
    if (!addr) {
      showToast('error', t('Address Required', 'လိပ်စာ လိုအပ်သည်'), t('Please enter a physical address first.', 'ကျေးဇူးပြု၍ ဆိုင်လိပ်စာကို ဦးစွာ ထည့်သွင်းပါ။'));
      return;
    }
    const areaSelect = document.getElementById('ob-area');
    const selectedArea = areaSelect ? areaSelect.value : 'Kyauktada';

    // Determine target area: check if address mentions any known township, else fallback to selected area
    let matchedArea = selectedArea;
    const lowerAddr = addr.toLowerCase();
    for (const area of Object.keys(townshipCoordinates)) {
      if (lowerAddr.includes(area.toLowerCase())) {
        matchedArea = area;
        if (areaSelect && areaSelect.value !== area) {
          areaSelect.value = area;
        }
        break;
      }
    }

    const baseCoords = townshipCoordinates[matchedArea] || { lat: 16.7725, lng: 96.1610 };

    // Deterministic micro-variation based on address characters
    let hash = 0;
    for (let i = 0; i < addr.length; i++) {
      hash = ((hash << 5) - hash) + addr.charCodeAt(i);
      hash |= 0;
    }
    const offsetLat = ((Math.abs(hash) % 20) - 10) * 0.0001;
    const offsetLng = ((Math.abs(hash >> 3) % 20) - 10) * 0.0001;
    const resolvedLat = (baseCoords.lat + offsetLat).toFixed(4);
    const resolvedLng = (baseCoords.lng + offsetLng).toFixed(4);

    const btn = document.getElementById('ob-geocode-btn');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.style.opacity = '0.75';
      btn.innerHTML = `<span style="display:inline-block;animation:spin .8s linear infinite;">${getIcon('refresh', 12)}</span> ${t('Resolving...', 'ရှာဖွေနေသည်...')}`;
    }

    setTimeout(() => {
      const lat = document.getElementById('ob-lat');
      const lng = document.getElementById('ob-lng');
      if (lat && lng) {
        lat.value = resolvedLat;
        lng.value = resolvedLng;

        // Visual pulse highlight effect
        [lat, lng].forEach(el => {
          el.style.transition = 'all 0.3s ease';
          el.style.borderColor = 'var(--color-primary)';
          el.style.boxShadow = '0 0 0 3px var(--color-primary-container)';
          setTimeout(() => {
            el.style.borderColor = 'var(--color-outline-variant)';
            el.style.boxShadow = 'none';
          }, 1200);
        });

        // Inline status indicator update
        let statusEl = document.getElementById('ob-geocode-status');
        if (statusEl) {
          statusEl.style.color = 'var(--color-success)';
          statusEl.innerHTML = `${getIcon('check', 13)} ${getLang() === 'mm' ? `တည်နေရာ ရှာဖွေပြီး- ${getAreaLabel(matchedArea)} ဗဟို (${resolvedLat}, ${resolvedLng})` : `Geocoded: ${matchedArea} center (${resolvedLat}, ${resolvedLng})`}`;
        }

        showToast('success', t('Geocoding Resolved', 'တည်နေရာ ရှာဖွေပြီး'), getLang() === 'mm' ? `${getAreaLabel(matchedArea)} အတွက် ကိုဩဒိနိတ်ရရှိပြီး- ${resolvedLat}, ${resolvedLng}` : `Coordinates resolved for ${matchedArea}: ${resolvedLat}, ${resolvedLng}`);
      }

      if (btn) {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.innerHTML = origHtml || `${getIcon('mapPin', 12)} ${t('Geocode from Address', 'လိပ်စာမှ တည်နေရာရှာမည်')}`;
      }
    }, 350);
  }

  function showNewShopOnboardingModal() {
    if (currentAdminRole === 'operator') {
      showRoleRestrictionToast(t('New Shop Registration', 'ဆိုင်အသစ် မှတ်ပုံတင်ခြင်း'));
      return;
    }
    document.getElementById('ad04-onboarding-modal')?.remove();
    const el = document.createElement('div');
    el.id = 'ad04-onboarding-modal';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;';
    const areaOptions = ['Bahan', 'Kamayut', 'Sanchaung', 'Dagon', 'Mayangone', 'Kyauktada', 'Yankin', 'Botataung', 'Lanmadaw', 'Latha'];
    el.innerHTML = `
      <div style="background:var(--color-surface);border-radius:16px;width:100%;max-width:640px;max-height:90vh;overflow-y:auto;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;padding:32px;box-sizing:border-box;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid var(--color-surface-container);">
          <div>
            <div style="font-size:20px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);display:flex;align-items:center;gap:8px;">
              <span>${getIcon('store', 22)}</span> ${t('New Shop Registration', 'ဆိုင်အသစ် မှတ်ပုံတင်ခြင်း')}
            </div>
          </div>
          <button onclick="document.getElementById('ad04-onboarding-modal').remove()" style="border:none;background:none;cursor:pointer;color:var(--color-outline);padding:4px;">${getIcon('x', 20)}</button>
        </div>

        <form id="ad04-onboarding-form" onsubmit="event.preventDefault(); ScreenAD04.submitOnboarding();" style="display:flex;flex-direction:column;gap:16px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;" class="form-row-responsive">
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('SHOP NAME', 'ဆိုင်အမည်')} <span style="color:var(--color-error);">*</span></label>
              <input id="ob-name" required type="text" value="Rangoon Tea House" placeholder="${t('e.g. Rangoon Tea House', 'ဥပမာ- Rangoon Tea House')}" oninput="ScreenAD04.updateSlugCandidate(this.value)" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('UNIQUE URL SLUG', 'သီးသန့် URL SLUG')} <span style="color:var(--color-error);">*</span></label>
              <input id="ob-slug" required type="text" value="rangoon-tea-house" placeholder="${t('e.g. rangoon-tea-house', 'ဥပမာ- rangoon-tea-house')}" oninput="document.getElementById('ob-slug-preview').textContent=this.value.toLowerCase().replace(/[^a-z0-9-]/g,'-')" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);font-family:monospace;">
              <div style="font-size:11.5px;color:var(--color-outline);margin-top:4px;"><span style="font-family:monospace;color:var(--color-primary);font-weight:600;">/s/<span id="ob-slug-preview">rangoon-tea-house</span></span></div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;" class="form-row-responsive">
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('AREA / TOWNSHIP', 'မြို့နယ် / ဒေသ')} <span style="color:var(--color-error);">*</span></label>
              ${Components.customSelect({
                id: 'ob-area',
                value: 'Kyauktada',
                fullWidth: true,
                options: areaOptions.map(a => ({ value: a, label: getAreaLabel(a) }))
              })}
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('CONTACT PHONE', 'ဆက်သွယ်ရန် ဖုန်းနံပါတ်')} <span style="color:var(--color-error);">*</span></label>
              <input id="ob-phone" required type="tel" value="+95 9 123 456 789" placeholder="+95 9 123 456 789" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;" class="form-row-responsive">
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('PHYSICAL ADDRESS (EN)', 'ဆိုင်လိပ်စာ (အင်္ဂလိပ်)')} <span style="color:var(--color-error);">*</span></label>
              <input id="ob-address" required type="text" value="No. 77-79, Pansodan Street, Lower Middle Block, Yangon" placeholder="${t('e.g. No. 77-79, Pansodan Street, Lower Middle Block, Yangon', 'ဥပမာ- No. 77-79, Pansodan Street, Yangon')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('PHYSICAL ADDRESS (MM)', 'ဆိုင်လိပ်စာ (မြန်မာ)')} <span style="font-size:11px;color:var(--color-outline);">${t('(Optional)', '(ရွေးချယ်ထည့်သွင်းနိုင်သည်)')}</span></label>
              <input id="ob-address-mm" type="text" value="အမှတ် ၇၇-၇၉၊ ပန်းဆိုးတန်းလမ်း (အောက်ဘလောက်)၊ ကျောက်တံတားမြို့နယ်၊ ရန်ကုန်" placeholder="${t('e.g. အမှတ် ၇၇-၇၉...', 'ဥပမာ- အမှတ် ၇၇-၇၉...')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
            </div>
          </div>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);">${t('MAP COORDINATES (LATITUDE / LONGITUDE)', 'မြေပုံတည်နေရာ (လတ္တီတွဒ် / လောင်ဂျီတွဒ်)')}</label>
              <button id="ob-geocode-btn" type="button" onclick="ScreenAD04.geocodeAddress()" style="font-size:11.5px;font-weight:600;background:var(--color-surface);color:var(--color-primary);border:1px solid var(--color-outline-variant);border-radius:6px;padding:3px 8px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all 0.2s ease;">
                ${getIcon('mapPin', 12)} ${t('Geocode from Address', 'လိပ်စာမှ တည်နေရာရှာမည်')}
              </button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;" class="form-row-responsive">
              <input id="ob-lat" type="text" value="" placeholder="${t('Latitude (e.g. 16.7725)', 'လတ္တီတွဒ် (ဥပမာ- 16.7725)')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);font-family:monospace;">
              <input id="ob-lng" type="text" value="" placeholder="${t('Longitude (e.g. 96.1610)', 'လောင်ဂျီတွဒ် (ဥပမာ- 96.1610)')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);font-family:monospace;">
            </div>
          </div>

          <div style="background:var(--color-bg);border:1px solid var(--color-surface-container);border-radius:12px;padding:16px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <div style="font-size:12px;font-weight:700;letter-spacing:0.05em;color:var(--color-on-surface);text-transform:uppercase;display:flex;align-items:center;gap:6px;">
                ${getIcon('tag', 14)} ${t('Subscription Plan Tier', 'စာချုပ်အစီအစဉ် အဆင့်')}
              </div>
              <span style="font-size:11.5px;color:var(--color-outline);">${t('Select initial contract package', 'ကနဦး စာချုပ်အစီအစဉ် ရွေးချယ်ပါ')}</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;" class="form-row-responsive">
              <!-- Trial Card -->
              <label id="ob-plan-card-trial" onclick="ScreenAD04.onboardingPlanChange('trial')" style="position:relative;border:2px solid var(--color-primary);background:rgba(19,21,70,0.04);border-radius:10px;padding:14px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:8px;transition:all 0.2s ease;box-shadow:0 2px 8px rgba(19,21,70,0.06);">
                <input type="radio" name="ob-plan" value="trial" checked style="position:absolute;opacity:0;pointer-events:none;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                  <span style="font-weight:700;font-size:13px;font-family:'Outfit',sans-serif;color:var(--color-warning);display:inline-flex;align-items:center;gap:5px;">
                    ${getIcon('clock', 13)} ${t('Trial (60d)', 'စမ်းသပ် (၆၀ ရက်)')}
                  </span>
                  <span id="ob-plan-check-trial" style="width:18px;height:18px;border-radius:50%;background:var(--color-primary);color:var(--color-surface);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    ${getIcon('check', 11)}
                  </span>
                </div>
                <div>
                  <div style="font-size:18px;font-weight:800;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">${t('Free', 'အခမဲ့')}</div>
                  <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:2px;">${t('60 Days • Full Features • Multi-shop', 'ရက် ၆၀ • လုပ်ဆောင်ချက်အပြည့် • ဆိုင်ခွဲများစွာ')}</div>
                </div>
              </label>

              <!-- Starter Card -->
              <label id="ob-plan-card-starter" onclick="ScreenAD04.onboardingPlanChange('starter')" style="position:relative;border:1px solid var(--color-outline-variant);background:var(--color-surface);border-radius:10px;padding:14px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:8px;transition:all 0.2s ease;">
                <input type="radio" name="ob-plan" value="starter" style="position:absolute;opacity:0;pointer-events:none;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                  <span style="font-weight:700;font-size:13px;font-family:'Outfit',sans-serif;color:var(--color-info);display:inline-flex;align-items:center;gap:5px;">
                    ${getIcon('tag', 13)} ${t('Starter', 'အခြေခံအစီအစဉ်')}
                  </span>
                  <span id="ob-plan-check-starter" style="width:18px;height:18px;border-radius:50%;border:1.5px solid var(--color-outline-variant);background:transparent;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  </span>
                </div>
                <div>
                  <div style="font-size:18px;font-weight:800;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">
                    30,000 <span style="font-size:11.5px;font-weight:500;color:var(--color-outline);">${t('MMK/mo', 'ကျပ်/လ')}</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:2px;">${t('75 Visits / mo • 1 Shop Max', '၁ လ ဘွတ်ကင် ၇၅ ခု • အများဆုံး ၁ ဆိုင်')}</div>
                </div>
              </label>

              <!-- Standard Card -->
              <label id="ob-plan-card-standard" onclick="ScreenAD04.onboardingPlanChange('standard')" style="position:relative;border:1px solid var(--color-outline-variant);background:var(--color-surface);border-radius:10px;padding:14px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:8px;transition:all 0.2s ease;">
                <input type="radio" name="ob-plan" value="standard" style="position:absolute;opacity:0;pointer-events:none;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                  <span style="font-weight:700;font-size:13px;font-family:'Outfit',sans-serif;color:var(--color-success);display:inline-flex;align-items:center;gap:5px;">
                    ${getIcon('zap', 13)} ${t('Standard', 'စံအစီအစဉ်')}
                  </span>
                  <span id="ob-plan-check-standard" style="width:18px;height:18px;border-radius:50%;border:1.5px solid var(--color-outline-variant);background:transparent;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  </span>
                </div>
                <div>
                  <div style="font-size:18px;font-weight:800;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">
                    70,000 <span style="font-size:11.5px;font-weight:500;color:var(--color-outline);">${t('MMK/mo', 'ကျပ်/လ')}</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:2px;">${t('Unlimited Visits • Multi-shop', 'ဘွတ်ကင် အကန့်အသတ်မရှိ • ဆိုင်ခွဲများစွာ')}</div>
                </div>
              </label>
            </div>

            <!-- Dynamic Paid Subscription Parameters -->
            <div id="ob-paid-fields-container" style="display:none;margin-top:14px;padding:14px;background:var(--color-surface);border-radius:8px;border:1px solid var(--color-outline-variant);">
              <div style="font-size:12px;font-weight:700;color:var(--color-primary);margin-bottom:8px;display:flex;align-items:center;gap:6px;">
                ${getIcon('calendar', 14)} ${t('Paid Contract Parameters', 'အခပေး စာချုပ် အချက်အလက်များ')}
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;" class="form-row-responsive">
                <div>
                  <label style="font-size:11.5px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:4px;">${t('CONTRACT AGREED DATE/TIME', 'စာချုပ်သဘောတူသည့် ရက်စွဲ/အချိန်')} <span style="color:var(--color-error);">*</span></label>
                  <input id="ob-agreed-at" type="datetime-local" value="${new Date().toISOString().slice(0, 16)}" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--color-outline-variant);border-radius:6px;font-size:13px;background:var(--color-bg);outline:none;">
                </div>
                <div>
                  <label style="font-size:11.5px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:4px;">${t('PAID SERVICE START DATE', 'အခပေးဝန်ဆောင်မှု စတင်မည့်ရက်စွဲ')} <span style="color:var(--color-error);">*</span></label>
                  <input id="ob-paid-start" type="date" value="${new Date().toISOString().split('T')[0]}" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--color-outline-variant);border-radius:6px;font-size:13px;background:var(--color-bg);outline:none;">
                </div>
              </div>
            </div>
          </div>

          <div style="background:var(--color-bg);border:1px solid var(--color-surface-container);border-radius:12px;padding:16px;">
            <div style="font-size:12px;font-weight:700;letter-spacing:0.05em;color:var(--color-on-surface);text-transform:uppercase;margin-bottom:12px;display:flex;align-items:center;gap:6px;">
              ${getIcon('user', 14)} ${t('Owner Account', 'ဆိုင်ပိုင်ရှင် အကောင့်')}
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;" class="form-row-responsive">
              <div>
                <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('OWNER FULL NAME', 'ပိုင်ရှင်အမည် အပြည့်အစုံ')} <span style="color:var(--color-error);">*</span></label>
                <input id="ob-owner-name" required type="text" value="U Hla Tun" placeholder="${t('e.g. U Hla Tun', 'ဥပမာ- U Hla Tun')}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:var(--color-on-surface-variant);display:block;margin-bottom:6px;">${t('OWNER EMAIL', 'ပိုင်ရှင် အီးမေးလ်')} <span style="color:var(--color-error);">*</span></label>
                <input id="ob-owner-email" required type="email" value="hlatun@rangoonteahouse.com" placeholder="owner@shop.com" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:14px;outline:none;background:var(--color-surface);">
              </div>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:10px;">
            <button type="button" onclick="document.getElementById('ad04-onboarding-modal').remove()" style="padding:10px 20px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:14px;font-weight:600;cursor:pointer;">${t('Cancel', 'မလုပ်တော့ပါ')}</button>
            <button type="submit" style="padding:10px 24px;border-radius:8px;border:none;background:var(--color-secondary-container);color:var(--color-primary);font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(170,244,87,0.4);display:inline-flex;align-items:center;gap:6px;">
              ${getIcon('check', 16)} ${t('Register Shop', 'ဆိုင်မှတ်ပုံတင်မည်')}
            </button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(el);
  }

  function onboardingPlanChange(plan) {
    const plans = ['trial', 'starter', 'standard'];
    plans.forEach(p => {
      const card = document.getElementById(`ob-plan-card-${p}`);
      const check = document.getElementById(`ob-plan-check-${p}`);
      const radio = document.querySelector(`input[name="ob-plan"][value="${p}"]`);
      if (p === plan) {
        if (radio) radio.checked = true;
        if (card) {
          card.style.border = '2px solid var(--color-primary)';
          card.style.background = 'rgba(19,21,70,0.04)';
          card.style.boxShadow = '0 2px 8px rgba(19,21,70,0.06)';
        }
        if (check) {
          check.style.background = 'var(--color-primary)';
          check.style.border = 'none';
          check.style.color = 'var(--color-surface)';
          check.innerHTML = getIcon('check', 11);
        }
      } else {
        if (radio) radio.checked = false;
        if (card) {
          card.style.border = '1px solid var(--color-outline-variant)';
          card.style.background = 'var(--color-surface)';
          card.style.boxShadow = 'none';
        }
        if (check) {
          check.style.background = 'transparent';
          check.style.border = '1.5px solid var(--color-outline-variant)';
          check.style.color = 'transparent';
          check.innerHTML = '';
        }
      }
    });

    const paidBox = document.getElementById('ob-paid-fields-container');
    if (paidBox) {
      if (plan === 'starter' || plan === 'standard') {
        paidBox.style.display = 'block';
        const agreedInput = document.getElementById('ob-agreed-at');
        const startInput = document.getElementById('ob-paid-start');
        if (agreedInput && !agreedInput.value) agreedInput.value = new Date().toISOString().slice(0, 16);
        if (startInput && !startInput.value) startInput.value = new Date().toISOString().split('T')[0];
      } else {
        paidBox.style.display = 'none';
      }
    }
  }

  function submitOnboarding() {
    const name = (document.getElementById('ob-name')?.value || '').trim();
    const slug = (document.getElementById('ob-slug')?.value || '').trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const area = (document.getElementById('ob-area')?.value || '').trim();
    const address = (document.getElementById('ob-address')?.value || '').trim();
    const addressMm = (document.getElementById('ob-address-mm')?.value || '').trim();
    const lat = (document.getElementById('ob-lat')?.value || '').trim() || '16.7725';
    const lng = (document.getElementById('ob-lng')?.value || '').trim() || '96.1610';
    const phone = (document.getElementById('ob-phone')?.value || '').trim();
    const plan = document.querySelector('input[name="ob-plan"]:checked')?.value || 'trial';
    const agreedAt = (document.getElementById('ob-agreed-at')?.value || '').trim();
    const paidStart = (document.getElementById('ob-paid-start')?.value || '').trim();
    const ownerName = (document.getElementById('ob-owner-name')?.value || '').trim();
    const ownerEmail = (document.getElementById('ob-owner-email')?.value || '').trim();

    if (!name || !ownerName || !ownerEmail) {
      showToast('error', t('Missing Information', 'အချက်အလက် မပြည့်စုံပါ'), t('Please complete all required fields.', 'လိုအပ်သော အကွက်များအားလုံးကို ဖြည့်စွက်ပါ။'));
      return;
    }

    const normalizedSlug = slug.toLowerCase();
    const activeConflict = shops.find(s => (s.slug || '').toLowerCase() === normalizedSlug);
    const deletedConflict = deletedSlugs.includes(normalizedSlug);
    if (activeConflict || deletedConflict) {
      const rid = (typeof Components !== 'undefined' && Components.makeRequestId) ? Components.makeRequestId() : '';
      showToast(
        'error',
        t('Duplicate Slug', 'Slug ထပ်နေပါသည်'),
        deletedConflict
          ? t(`Slug "${normalizedSlug}" belongs to a soft-deleted shop and cannot be reused.`, `Slug "${normalizedSlug}" သည် ဖျက်ထားပြီးသော ဆိုင်အဟောင်းနှင့် ထပ်နေသဖြင့် ပြန်လည်အသုံးပြု၍ မရပါ။`)
          : t(`Slug "${normalizedSlug}" is already in use by "${activeConflict.name}".`, `Slug "${normalizedSlug}" ကို "${activeConflict.name}" တွင် အသုံးပြုထားပြီး ဖြစ်ပါသည်။`),
        { code: deletedConflict ? 'SLUG_RESERVED_DELETED' : 'SLUG_CONFLICT', requestId: rid }
      );
      return;
    }

    if (plan !== 'trial' && (!agreedAt || !paidStart)) {
      showToast('error', t('Paid Plan Information Required', 'အခပေးအစီအစဉ် အချက်အလက် လိုအပ်သည်'), t('Please enter Contract Agreed Date and Paid Start Date for paid subscriptions.', 'အခပေးစာချုပ်များအတွက် စာချုပ်သဘောတူသည့်ရက်စွဲနှင့် အခပေးစတင်မည့်ရက်စွဲကို ထည့်သွင်းပါ။'));
      return;
    }

    // Confirmation dialog before 1-transaction creation (BD §3.36 ⓪)
    showReasonModal(
      getLang() === 'mm' ? `မှတ်ပုံတင်ခြင်း အတည်ပြုရန်- ${name}` : `Confirm Registration: ${name}`,
      getLang() === 'mm'
        ? `“${name}” ဆိုင်ကို ${planLabel(plan)} (${plan === 'trial' ? '၆၀ ရက် စမ်းသပ်ကာလ' : `အခပေး- သဘောတူရက်စွဲ ${agreedAt}`}) ဖြင့် စာရင်းသွင်းမှုကို အတည်ပြုပါ။ MAIL-14 ပေးပို့ပါမည်။`
        : `Confirm 1-tx registration for "${name}" under ${plan.toUpperCase()} tier (${plan === 'trial' ? '60d Trial' : `Paid: agreed ${agreedAt}`}). Dispatches MAIL-14.`,
      operatorReason => {
        const newId = 'shop-' + String(shops.length + 1).padStart(3, '0');
        const today = new Date().toISOString().split('T')[0];
        const appNo = `A${today.replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

        const spec = planSpecs[plan] || planSpecs.trial;

        // BD §3.36: trial_ends_on = started_on (today) + trial_days (60) - 1
        const trialEndDateObj = new Date(today);
        trialEndDateObj.setDate(trialEndDateObj.getDate() + 59);
        const trialEndsOn = trialEndDateObj.toISOString().split('T')[0];

        const newShop = {
          id: newId,
          application_no: appNo,
          name: name,
          slug: slug,
          area: area,
          phone: phone,
          email: ownerEmail,
          address: address,
          address_mm: addressMm,
          latitude: lat,
          longitude: lng,
          registered_at: today,
          total_bookings: 0,
          recent_30d_bookings: 0,
          status: 'approved',
          plan: plan,
          trial_ends_on: plan === 'trial' ? trialEndsOn : null,
          subscription_status: plan === 'trial' ? 'trial' : 'active',
          agreed_at: plan !== 'trial' ? agreedAt : null,
          paid_started_on: plan !== 'trial' ? paidStart : null,
          owner_id: 'own-' + Date.now(),
          owner_name: ownerName,
          owner_email: ownerEmail,
          quota: spec.quota,
          used_quota: 0,
          overage_unit_mmk: spec.overage,
          monthly_base_mmk: spec.base,
          next_billing: '2026-08-01',
          upgrade_suggested: false,
          accounts: [
            {
              id: 'acc-' + Date.now(),
              name: ownerName,
              email: ownerEmail,
              role: 'shop_owner',
              status: 'active',
              last_login_at: null
            }
          ],
          subscription_usages: [
            { id: 'su-' + Date.now(), usage_month: today.substring(0, 7), plan: spec.name, shop_count: 1, completed_visits: 0, quota_visits: spec.quota, excess_visits: 0, base_amount: spec.base, extra_shop_fee: 0, excess_amount: 0, total_amount: spec.base, is_finalized: false }
          ],
          audit_log: [
            {
              id: 'al-' + Date.now(),
              action: 'account_added',
              desc: `Agency Onboarding completed (${operatorReason}). Created shop in Approved (Prep status). App: ${appNo}. Plan: ${plan}`,
              desc_mm: `ကိုယ်စားပြု မှတ်ပုံတင်ခြင်း ပြီးစီးသည် (${operatorReason})။ ဆိုင်ကို အတည်ပြုပြီး (ပြင်ဆင်ဆဲ) အခြေအနေဖြင့် ဖန်တီးခဲ့သည်။ လျှောက်လွှာ- ${appNo}။ အစီအစဉ်- ${planLabel(plan)}`,
              operator: (currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? 'Ko Aung (System Admin)' : 'Kyaw Kyaw (Operator)',
              ts: new Date().toISOString()
            }
          ]
        };

        shops.unshift(newShop);
        document.getElementById('ad04-onboarding-modal')?.remove();
        showToast(
          'success',
          t('Registration Complete', 'မှတ်ပုံတင်ခြင်း ပြီးစီးပါပြီ'),
          getLang() === 'mm'
            ? `“${name}” ဆိုင်ကို အတည်ပြုပြီး (ပြင်ဆင်ဆဲ) အခြေအနေဖြင့် ဖန်တီးပြီးပါပြီ။ ပိုင်ရှင်ထံ ကနဦးစကားဝှက်သတ်မှတ်ရန် အီးမေးလ် ပေးပို့လိုက်ပါပြီ။`
            : `Shop "${name}" created in Approved (Prep) status. Initial password setup email sent to owner.`
        );
        selectShop(newId);
      }
    );
  }

  // ── Navigation State ───────────────────────────────────────────
  function selectShop(id) {
    selectedShopId = id;
    activeTab = 'info';
    render();
  }

  function backToList() {
    selectedShopId = '';
    render();
  }

  function switchTab(t) {
    activeTab = t;
    renderDetail();
  }

  // ── Render List View (Full Width · BD §3.36 ①) ─────────────────
  function renderList() {
    const c = document.getElementById('ad04-list-full');
    if (!c) return;
    const lang = getLang();
    const list = getFiltered();
    if (!list.length) {
      c.innerHTML = `
        <div style="padding:60px 20px;text-align:center;color:var(--color-outline);background:var(--color-surface);border-radius:12px;border:1px solid var(--color-outline-variant);">
          <div style="margin-bottom:10px;display:flex;justify-content:center;">${getIcon('search', 36)}</div>
          <div style="font-weight:600;font-family:'Outfit',sans-serif;font-size:18px;color:var(--color-on-surface);">${t('No shops found', 'ဆိုင်စာရင်း မတွေ့ပါ')}</div>
          <div style="font-size:13px;color:var(--color-on-surface-variant);margin-top:4px;">${t('Try adjusting your filters or search query.', 'ရှာဖွေမှု သို့မဟုတ် စစ်ထုတ်ချက်များကို ပြောင်းလဲစမ်းကြည့်ပါ။')}</div>
          <div style="margin-top:16px;">
            <button type="button" class="ad04-action-btn" onclick="ScreenAD04.resetFilters()"
              style="height:36px;padding:0 16px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-primary);font-size:13px;font-weight:600;font-family:'Inter',sans-serif;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all 0.15s ease;">
              ${getIcon('refresh', 14)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset Filters'}
            </button>
          </div>
        </div>`;
      return;
    }

    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (currentShopPage > totalPages) currentShopPage = totalPages;
    if (currentShopPage < 1) currentShopPage = 1;
    const startIndex = (currentShopPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, list.length);
    const pagedList = list.slice(startIndex, endIndex);

    c.innerHTML = `
      <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;box-shadow:0 2px 12px rgba(19,21,70,0.03);overflow:hidden;">
        <!-- Desktop Table View (Strictly 6 Columns per BD §3.36 ①) -->
        <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">
          <table style="width:100%;min-width:760px;border-collapse:collapse;font-size:13px;text-align:left;">
            <colgroup>
              <col style="width:24%;">
              <col style="width:16%;">
              <col style="width:15%;">
              <col style="width:15%;">
              <col style="width:15%;">
              <col style="width:15%;">
            </colgroup>
            <thead>
              <tr style="background:var(--color-surface-container-low);color:var(--color-on-surface-variant);border-bottom:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
                <th style="padding:12px 16px;font-weight:700;">${t('Shop Name &amp; Slug', 'ဆိုင်အမည်နှင့် Slug')}</th>
                <th style="padding:12px 14px;font-weight:700;">${t('Area', 'မြို့နယ်')}</th>
                <th style="padding:12px 14px;font-weight:700;">${t('Plan', 'အစီအစဉ်')}</th>
                <th style="padding:12px 14px;font-weight:700;">${t('Status', 'အခြေအနေ')}</th>
                <th style="padding:12px 14px;font-weight:700;">${t('Total Bookings', 'စုစုပေါင်း ဘွတ်ကင်')}</th>
                <th style="padding:12px 16px;font-weight:700;">${t('Registered', 'မှတ်ပုံတင်ရက်စွဲ')}</th>
              </tr>
            </thead>
            <tbody>
              ${pagedList.map(shop => `
                <tr onclick="ScreenAD04.selectShop('${shop.id}')" style="border-bottom:1px solid var(--color-surface-container);cursor:pointer;transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container-low)'" onmouseout="this.style.background='var(--color-surface)'" title="${t('Click to view shop details', 'ဆိုင်အသေးစိတ် ကြည့်ရှုရန် နှိပ်ပါ')}">
                  <td style="padding:12px 16px;">
                    <div style="font-weight:700;color:var(--color-on-surface);font-family:'Outfit',sans-serif;font-size:14.5px;">
                      ${getShopName(shop)}
                    </div>
                    <div style="font-size:11.5px;color:var(--color-outline);font-family:monospace;margin-top:2px;display:flex;align-items:center;gap:4px;">
                      ${getIcon('link', 11)} /s/${shop.slug}
                    </div>
                  </td>
                  <td style="padding:12px 14px;color:var(--color-on-surface-variant);font-size:13px;">
                    <span style="display:inline-flex;align-items:center;gap:4px;">${getIcon('mapPin', 12)} ${getAreaLabel(shop.area)}</span>
                  </td>
                  <td style="padding:12px 14px;">${planBadge(shop.plan)}</td>
                  <td style="padding:12px 14px;">${statusBadge(shop.status)}</td>
                  <td style="padding:12px 14px;font-weight:700;font-family:'Outfit',sans-serif;font-size:14px;color:var(--color-on-surface);">
                    ${shop.total_bookings.toLocaleString()}
                  </td>
                  <td style="padding:12px 16px;font-size:12px;color:var(--color-outline);font-family:monospace;">
                    ${shop.registered_at || '—'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Cursor Pagination Controls (matching AD-03/AD-05) -->
        <div class="ad04-table-footer" style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:var(--color-surface-container-low);border-top:1px solid var(--color-outline-variant);flex-wrap:wrap;gap:10px;">
          <div class="ad04-table-count" style="font-size:13px;color:var(--color-on-surface-variant);font-family:'Inter',sans-serif;">
            ${lang === 'mm' ? 'ပြသနေသည်' : 'Showing'} <strong>${list.length > 0 ? startIndex + 1 : 0} - ${endIndex}</strong> / ${list.length} ${lang === 'mm' ? 'ဆိုင်' : 'shops'}
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="ad04-action-btn" aria-label="${t('Previous Page', 'ယခင်စာမျက်နှာ')}" ${currentShopPage <= 1 ? 'disabled' : ''} onclick="ScreenAD04.setShopPage(${currentShopPage - 1})"
              style="height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:${currentShopPage <= 1 ? 'var(--color-outline)' : 'var(--color-primary)'};font-size:12px;font-family:'Inter',sans-serif;cursor:${currentShopPage <= 1 ? 'not-allowed' : 'pointer'};display:inline-flex;align-items:center;gap:4px;opacity:${currentShopPage <= 1 ? '0.5' : '1'};">
              ${getIcon('chevronLeft', 14)} ${t('Prev', 'ယခင်')}
            </button>
            <span style="font-size:12.5px;font-weight:600;font-family:'Inter',sans-serif;color:var(--color-on-surface);">${lang === 'mm' ? `စာမျက်နှာ ${currentShopPage} / ${totalPages}` : `Page ${currentShopPage} / ${totalPages}`}</span>
            <button class="ad04-action-btn" aria-label="${t('Next Page', 'နောက်စာမျက်နှာ')}" ${currentShopPage >= totalPages ? 'disabled' : ''} onclick="ScreenAD04.setShopPage(${currentShopPage + 1})"
              style="height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:${currentShopPage >= totalPages ? 'var(--color-outline)' : 'var(--color-primary)'};font-size:12px;font-family:'Inter',sans-serif;cursor:${currentShopPage >= totalPages ? 'not-allowed' : 'pointer'};display:inline-flex;align-items:center;gap:4px;opacity:${currentShopPage >= totalPages ? '0.5' : '1'};">
              ${t('Next', 'ရှေ့သို့')} ${getIcon('chevronRight', 14)}
            </button>
          </div>
        </div>
      </div>`;
  }

  // ── Render Detail View (Full Width) ────────────────────────────
  function renderDetail() {
    const lang = getLang();
    const panel = document.getElementById('ad04-detail-full');
    if (!panel) return;
    const shop = shops.find(s => s.id === selectedShopId);
    if (!shop) {
      panel.innerHTML = `<div style="text-align:center;padding:40px;color:var(--color-outline);">${t('No shop selected.', 'ဆိုင်ရွေးချယ်ထားခြင်း မရှိပါ။')}</div>`;
      return;
    }

    const otherShops = shops.filter(s => s.owner_id === shop.owner_id && s.id !== shop.id);

    const staffAccounts = shop.accounts.filter(a => a.role === 'shop_staff');
    const suspendedStaff = staffAccounts.filter(a => a.status === 'suspended').length;
    const owner = shop.accounts.find(a => a.role === 'shop_owner') || { id: 'own-main', name: shop.owner_name, email: shop.owner_email, status: 'active', last_login_at: null };

    const planOpts = [
      { v: 'trial',    icon: 'clock',    l: t('Trial (60 Days)', 'စမ်းသပ် (၆၀ ရက်)'), d: t('60-day full access · 0 MMK · Evaluation tier', 'ရက် ၆၀ အပြည့်သုံးခွင့် · 0 ကျပ် · အကဲဖြတ်အဆင့်') },
      { v: 'starter',  icon: 'tag',      l: t('Starter', 'အခြေခံအစီအစဉ်'),         d: t('30,000 MMK/mo · 75 bookings · 350 MMK overage', '30,000 ကျပ်/လ · ဘွတ်ကင် ၇၅ ခု · အပို 350 ကျပ်') },
      { v: 'standard', icon: 'trending', l: t('Standard', 'စံအစီအစဉ်'),        d: t('70,000 MMK/mo · Unlimited bookings · Multi-shop (+50K)', '70,000 ကျပ်/လ · ဘွတ်ကင်အကန့်အသတ်မရှိ · ဆိုင်ခွဲများစွာ (+50K)') }
    ];

    if (!['info', 'accounts', 'audit'].includes(activeTab)) {
      activeTab = 'info';
    }

    const now = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
    const recentLogs = (shop.audit_log || [])
      .filter(l => !l.ts || (now - new Date(l.ts).getTime()) <= ninetyDaysMs)
      .slice(0, 10);
    const hasAuditAlert = recentLogs.some(l => l.severity === 'warning' || l.severity === 'critical');

    const tabs = [
      { id: 'info',     icon: 'fileText',  label: t('Shop Info', 'ဆိုင်အချက်အလက်') },
      { id: 'accounts', icon: 'users',     label: t('Accounts', 'အကောင့်များ') },
      { id: 'audit',    icon: 'clipboard', label: t('Audit Log', 'စစ်ဆေးမှတ်တမ်း') }
    ];

    const tabBar = tabs.map(t => {
      const on = activeTab === t.id;
      return `<button class="ad04-pill-btn ${on ? 'active' : ''}" onclick="ScreenAD04.switchTab('${t.id}')"
        onmouseenter="if(!${on}) { this.style.background='var(--color-surface-container-high)'; this.style.color='var(--color-on-surface)'; }"
        onmouseleave="if(!${on}) { this.style.background='transparent'; this.style.color='var(--color-on-surface-variant)'; }"
        style="padding:6px 14px;border-radius:7px;font-size:12.5px;font-weight:${on ? '700' : '600'};font-family:'Inter',sans-serif;cursor:pointer;border:none;white-space:nowrap;display:inline-flex;align-items:center;gap:7px;background:${on ? 'var(--color-primary)' : 'transparent'};color:${on ? '#ffffff' : 'var(--color-on-surface-variant)'};box-shadow:${on ? '0 1px 3px rgba(0,0,0,0.12)' : 'none'};transition:all 0.15s ease-out;outline:none;">
        ${getIcon(t.icon, 14)} ${t.label}
      </button>`;
    }).join('');

    let content = '';

    // ── TAB: SHOP INFO (BD §3.36 ①) ──
    if (activeTab === 'info') {
      content = `
        <div style="display:flex;flex-direction:column;gap:20px;">
          <!-- Top Row: Basic Info & Lifecycle Control Grid (BD §3.36 ①) -->
          <div class="admin-split-grid" style="display:grid;grid-template-columns:1.8fr 1fr;gap:20px;align-items:start;">
            <!-- Left Column: Basic Information -->
            <div>
              ${infoCard('fileText', t('Basic Information', 'အခြေခံ အချက်အလက်များ'), [
                ['fileText', t('Application No', 'လျှောက်လွှာအမှတ်'), `<span style="font-family:monospace;font-weight:600;color:var(--color-primary);">${shop.application_no || '—'}</span>`],
                ['link', t('Public Reservation Link', 'အများပြည်သူ ဘွတ်ကင်လင့်ခ်'), `
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <a href="/s/${shop.slug}" target="_blank" rel="noopener noreferrer" style="color:var(--color-primary);font-weight:600;text-decoration:none;font-family:monospace;border:1px solid var(--color-outline-variant);padding:4px 10px;border-radius:8px;font-size:12px;background:var(--color-surface);display:inline-flex;align-items:center;gap:5px;white-space:nowrap;" title="${t('Open public reservation page in new tab', 'အများပြည်သူ ဘွတ်ကင်စာမျက်နှာကို တဘ်အသစ်တွင် ဖွင့်မည်')}">
                      ${getIcon('externalLink', 12)} /s/${shop.slug}
                    </a>
                    <button type="button" onclick="ScreenAD04.copyShopLink('${shop.slug}')" style="font-size:11.5px;font-weight:600;background:var(--color-surface);color:var(--color-on-surface-variant);border:1px solid var(--color-outline-variant);border-radius:6px;padding:4px 8px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;" title="${t('Copy reservation URL', 'ဘွတ်ကင် URL ကို ကူးယူမည်')}">
                      ${getIcon('copy', 11)} ${t('Copy', 'ကူးယူမည်')}
                    </button>
                    <span style="font-size:11px;font-weight:600;color:var(--color-outline);background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:6px;padding:4px 8px;display:inline-flex;align-items:center;gap:4px;" title="${t('Issued slug is permanently read-only', 'ထုတ်ပြီးသား slug ကို ပြင်ဆင်၍မရပါ')}">
                      ${getIcon('lock', 11)} ${t('Read-Only', 'ဖတ်ရုံသာ')}
                    </span>
                  </div>`],
                ['tag', t('Contract Plan', 'စာချုပ်အစီအစဉ်'), planBadge(shop.plan)],
                ['mapPin', t('Area', 'မြို့နယ်'), getAreaLabel(shop.area)],
                ['phone', t('Phone', 'ဖုန်းနံပါတ်'), shop.phone],
                ['mail', t('Email', 'အီးမေးလ်'), shop.email],
                ['home', t('Address', 'လိပ်စာ'), getShopAddress(shop)],
                ['calendar', t('Registered Date', 'မှတ်ပုံတင်ရက်စွဲ'), shop.registered_at]
              ])}
            </div>

            <!-- Right Column: Shop Lifecycle Status & Reception Control (BD §3.36 ①) -->
            <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:20px;box-shadow:0 2px 8px rgba(19,21,70,0.03);">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--color-outline-variant);flex-wrap:wrap;gap:8px;">
                <div style="font-size:12px;font-weight:700;font-family:'Inter',sans-serif;letter-spacing:0.05em;color:var(--color-on-surface-variant);text-transform:uppercase;display:flex;align-items:center;gap:6px;">
                  ${getIcon('shield', 14)} ${t('Lifecycle &amp; Reception Control', 'ဆိုင်အခြေအနေနှင့် လက်ခံမှု ထိန်းချုပ်ခြင်း')}
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="font-size:11px;color:var(--color-outline);text-transform:uppercase;font-weight:600;">${t('Current Status:', 'လက်ရှိအခြေအနေ-')}</span>
                  ${statusBadge(shop.status)}
                </div>
              </div>

              ${shop.status === 'approved' ? `
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <!-- Primary Action: Start Reception Row -->
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:8px;background:var(--color-primary-container);border:1px solid var(--color-primary);">
                    <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
                      <div style="font-size:13px;font-weight:700;color:var(--color-on-primary-container);display:flex;align-items:center;gap:6px;">
                        ${getIcon('check', 14)} ${I18n.t('ad04_btn_start_reception', 'Start Reception')}
                      </div>
                      <div style="font-size:11px;color:var(--color-on-primary-container);opacity:0.85;line-height:1.35;">
                        ${I18n.t('ad04_btn_start_reception_desc', 'Launches shop public reservations immediately')}
                      </div>
                    </div>
                    <button type="button" onclick="ScreenAD04.startReception('${shop.id}')" style="flex-shrink:0;padding:8px 14px;border-radius:6px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(15,17,66,0.2);transition:all 0.15s ease;" onmouseover="this.style.background='var(--color-primary-hover)'" onmouseout="this.style.background='var(--color-primary)'">
                      ${getIcon('check', 13)} ${I18n.t('ad04_btn_start_reception', 'Start Reception')}
                    </button>
                  </div>

                  <!-- Suspend Action Row -->
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:8px;background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);">
                    <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
                      <div style="font-size:13px;font-weight:600;color:var(--color-warning);display:flex;align-items:center;gap:6px;">
                        ${getIcon('alertCircle', 14)} ${I18n.t('ad04_btn_suspend_shop', 'Suspend Shop')}
                      </div>
                      <div style="font-size:11px;color:var(--color-on-surface-variant);line-height:1.35;">
                        ${I18n.t('ad04_btn_suspend_shop_desc', 'Hides store from search and halts new bookings; preserves existing bookings')}
                      </div>
                    </div>
                    <button type="button" onclick="ScreenAD04.changeStatus('${shop.id}','suspended')" style="flex-shrink:0;padding:7px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;background:var(--color-warning-container);color:var(--color-warning);border:1px solid var(--color-warning);display:inline-flex;align-items:center;gap:5px;transition:all 0.15s ease;" onmouseover="this.style.filter='brightness(0.95)'" onmouseout="this.style.filter='none'">
                      ${getIcon('alertCircle', 13)} ${t('Suspend', 'ဆိုင်းငံ့မည်')}
                    </button>
                  </div>

                  <!-- Destructive Action: Close Shop (Red Text Action at bottom) -->
                  <div style="margin-top:8px;padding-top:12px;border-top:1px dashed var(--color-outline-variant);display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="font-size:11px;color:var(--color-on-surface-variant);line-height:1.35;flex:1;min-width:0;">
                      ${I18n.t('ad04_btn_close_shop_desc', 'Permanently terminates store operation; handles future customer reservations')}
                    </div>
                    <button type="button" onclick="ScreenAD04.changeStatus('${shop.id}','closed')" style="flex-shrink:0;background:transparent;border:none;color:var(--color-error);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:6px;transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-error-container)'" onmouseout="this.style.background='transparent'">
                      ${getIcon('x', 13)} ${I18n.t('ad04_btn_close_shop', 'Close Shop')}
                    </button>
                  </div>
                </div>
              ` : shop.status === 'active' ? `
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <!-- Secondary Action: Return to Prep Row -->
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:8px;background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);">
                    <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
                      <div style="font-size:13px;font-weight:600;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
                        ${getIcon('clock', 14)} ${I18n.t('ad04_btn_return_prep', 'Return to Preparation')}
                      </div>
                      <div style="font-size:11px;color:var(--color-on-surface-variant);line-height:1.35;">
                        ${I18n.t('ad04_btn_return_prep_desc', 'Returns shop to setup mode; pauses public reception without penalizing standing')}
                      </div>
                    </div>
                    <button type="button" onclick="ScreenAD04.returnToPrep('${shop.id}')" style="flex-shrink:0;padding:7px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;background:var(--color-surface);color:var(--color-on-surface);border:1px solid var(--color-outline-variant);display:inline-flex;align-items:center;gap:5px;transition:all 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container-high)'" onmouseout="this.style.background='var(--color-surface)'">
                      ${getIcon('clock', 13)} ${t('Return to Prep', 'ပြင်ဆင်ဆဲသို့ ပြန်ထားမည်')}
                    </button>
                  </div>

                  <!-- Suspend Action Row -->
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:8px;background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);">
                    <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
                      <div style="font-size:13px;font-weight:600;color:var(--color-warning);display:flex;align-items:center;gap:6px;">
                        ${getIcon('alertCircle', 14)} ${I18n.t('ad04_btn_suspend_shop', 'Suspend Shop')}
                      </div>
                      <div style="font-size:11px;color:var(--color-on-surface-variant);line-height:1.35;">
                        ${I18n.t('ad04_btn_suspend_shop_desc', 'Hides store from search and halts new bookings; preserves existing bookings')}
                      </div>
                    </div>
                    <button type="button" onclick="ScreenAD04.changeStatus('${shop.id}','suspended')" style="flex-shrink:0;padding:7px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;background:var(--color-warning-container);color:var(--color-warning);border:1px solid var(--color-warning);display:inline-flex;align-items:center;gap:5px;transition:all 0.15s ease;" onmouseover="this.style.filter='brightness(0.95)'" onmouseout="this.style.filter='none'">
                      ${getIcon('alertCircle', 13)} ${t('Suspend', 'ဆိုင်းငံ့မည်')}
                    </button>
                  </div>

                  <!-- Destructive Action: Close Shop (Red Text Action at bottom) -->
                  <div style="margin-top:8px;padding-top:12px;border-top:1px dashed var(--color-outline-variant);display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="font-size:11px;color:var(--color-on-surface-variant);line-height:1.35;flex:1;min-width:0;">
                      ${I18n.t('ad04_btn_close_shop_desc', 'Permanently terminates store operation; handles future customer reservations')}
                    </div>
                    <button type="button" onclick="ScreenAD04.changeStatus('${shop.id}','closed')" style="flex-shrink:0;background:transparent;border:none;color:var(--color-error);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:6px;transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-error-container)'" onmouseout="this.style.background='transparent'">
                      ${getIcon('x', 13)} ${I18n.t('ad04_btn_close_shop', 'Close Shop')}
                    </button>
                  </div>
                </div>
              ` : shop.status === 'suspended' ? `
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <!-- Primary Action: Reactivate Reception Row -->
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:8px;background:var(--color-success-container);border:1px solid var(--color-success);">
                    <div style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;">
                      <div style="font-size:13px;font-weight:700;color:var(--color-on-success-container);display:flex;align-items:center;gap:6px;">
                        ${getIcon('check', 14)} ${I18n.t('ad04_btn_reactivate_reception', 'Reactivate Reception')}
                      </div>
                      <div style="font-size:11px;color:var(--color-on-success-container);opacity:0.85;line-height:1.35;">
                        ${I18n.t('ad04_btn_reactivate_reception_desc', 'Restores public reservation reception and visibility')}
                      </div>
                    </div>
                    <button type="button" onclick="ScreenAD04.resumeReception('${shop.id}')" style="flex-shrink:0;padding:8px 14px;border-radius:6px;border:none;background:var(--color-success);color:var(--color-surface);font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(46,125,50,0.25);transition:all 0.15s ease;">
                      ${getIcon('check', 13)} ${t('Reactivate', 'ပြန်လည်ဖွင့်လှစ်မည်')}
                    </button>
                  </div>

                  <!-- Destructive Action: Close Shop (Red Text Action at bottom) -->
                  <div style="margin-top:8px;padding-top:12px;border-top:1px dashed var(--color-outline-variant);display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="font-size:11px;color:var(--color-on-surface-variant);line-height:1.35;flex:1;min-width:0;">
                      ${I18n.t('ad04_btn_close_shop_desc', 'Permanently terminates store operation; handles future customer reservations')}
                    </div>
                    <button type="button" onclick="ScreenAD04.changeStatus('${shop.id}','closed')" style="flex-shrink:0;background:transparent;border:none;color:var(--color-error);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:6px;transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-error-container)'" onmouseout="this.style.background='transparent'">
                      ${getIcon('x', 13)} ${I18n.t('ad04_btn_close_shop', 'Close Shop')}
                    </button>
                  </div>
                </div>
              ` : `
                <div style="background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:10px;">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <span style="color:var(--color-error);">${getIcon('x', 20)}</span>
                    <div style="font-weight:700;font-size:14px;color:var(--color-on-surface);">${I18n.t('ad04_status_shop_closed', 'Shop is Closed')}</div>
                  </div>
                  <div style="font-size:12px;color:var(--color-on-surface-variant);line-height:1.4;">
                    ${lang === 'mm'
                      ? `ပိတ်သိမ်းသည့်ရက်စွဲ- <strong>${shop.closed_at || shop.registered_at || '—'}</strong>။ အများပြည်သူ ဘွတ်ကင်လက်ခံမှုနှင့် ဆိုင်စီမံခန့်ခွဲမှု ဝင်ရောက်ခွင့်များကို ပိတ်ထားပါသည်။`
                      : `Closed on: <strong>${shop.closed_at || shop.registered_at || '—'}</strong>. Public reservation and store administrative access are deactivated.`}
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <button type="button" onclick="ScreenAD04.showContactCasesModal('${shop.id}')" style="font-size:12px;font-weight:600;background:var(--color-surface);color:var(--color-primary);border:1px solid var(--color-outline-variant);border-radius:6px;padding:6px 12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                      ${getIcon('phone', 13)} ${t('Shop Contact Cases', 'ဆိုင်ဆက်သွယ်မှုအမှုများ')}
                      <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:9999px;background:var(--color-warning-container);color:var(--color-warning);">${shopContactCases.filter(c => c.shop_id === shop.id && c.status === 'pending').length} ${t('open', 'ကျန်')}</span>
                    </button>
                    <span style="font-size:11px;color:var(--color-outline);">${t('Escalated from S-09 • No guest CSV export', 'S-09 မှ လွှဲလာမှု • CSV မထုတ်ပါ')}</span>
                  </div>
                </div>
              `}
            </div>
          </div>
        </div>`;
    }

    // ── TAB: ACCOUNTS (BD §3.36 ②) ──
    else if (activeTab === 'accounts') {
      const ownerInitials = (owner.name || 'Owner')
        .trim()
        .split(/\s+/)
        .map(w => w[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'OP';

      content = `
        <div style="display:flex;flex-direction:column;gap:14px;">
          <!-- Owner Profile & Multi-Shop Holdings Card (BD §3.36 ② DISP-015) -->
          <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:20px;box-shadow:0 2px 8px rgba(19,21,70,0.03);display:flex;flex-direction:column;gap:18px;">
            
            <!-- 1. Header: Avatar + Prominent Owner Name + Role Badge -->
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--color-surface-container);">
              <div style="display:flex;align-items:center;gap:14px;">
                <div style="width:48px;height:48px;border-radius:50%;background:var(--color-primary-container);color:var(--color-primary);font-size:18px;font-weight:700;display:flex;align-items:center;justify-content:center;font-family:'Outfit',sans-serif;flex-shrink:0;border:1.5px solid var(--color-outline-variant);">
                  ${ownerInitials}
                </div>
                <div>
                  <div style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:var(--color-outline);text-transform:uppercase;margin-bottom:2px;display:flex;align-items:center;gap:5px;">
                    ${getIcon('user', 12)} ${t('Owner Profile', 'ပိုင်ရှင် ကိုယ်ရေးအချက်အလက်')}
                  </div>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <span style="font-size:19px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);line-height:1.2;">
                      ${owner.name}
                    </span>
                    <span style="font-size:11px;font-weight:700;background:var(--color-secondary-container);color:var(--color-secondary);padding:2px 8px;border-radius:9999px;border:1px solid var(--color-outline-variant);text-transform:uppercase;letter-spacing:0.04em;">
                      ${t('Owner', 'ပိုင်ရှင်')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Information Group (Email, Status, Last Login) -->
            <div style="background:var(--color-surface-container-low);border:1px solid var(--color-surface-container);border-radius:10px;padding:14px 16px;">
              <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:16px;" class="form-row-responsive">
                <div>
                  <div style="font-size:11.5px;color:var(--color-outline);text-transform:uppercase;font-weight:600;margin-bottom:4px;display:flex;align-items:center;gap:5px;">
                    ${getIcon('mail', 12)} ${t('Owner Email', 'ပိုင်ရှင် အီးမေးလ်')}
                  </div>
                  <div style="font-size:14px;font-weight:500;color:var(--color-on-surface);word-break:break-all;">${owner.email}</div>
                </div>
                <div>
                  <div style="font-size:11.5px;color:var(--color-outline);text-transform:uppercase;font-weight:600;margin-bottom:4px;display:flex;align-items:center;gap:5px;">
                    ${getIcon('shield', 12)} ${t('Account Status', 'အကောင့်အခြေအနေ')}
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    ${accBadge(owner.status)}
                    ${owner.session_revoked ? renderBadge('warning', 'logout', t('Session Revoked', 'Session ပိတ်ပြီး')) : renderBadge('neutral', 'check', t('Session Active', 'Session ရှိနေ'))}
                  </div>
                </div>
                <div>
                  <div style="font-size:11.5px;color:var(--color-outline);text-transform:uppercase;font-weight:600;margin-bottom:4px;display:flex;align-items:center;gap:5px;">
                    ${getIcon('clock', 12)} ${t('Last Login', 'နောက်ဆုံးဝင်ရောက်ချိန်')}
                  </div>
                  <div style="font-size:13.5px;font-weight:500;color:var(--color-on-surface-variant);">${timeAgo(owner.last_login_at)}</div>
                </div>
              </div>
            </div>

            <!-- 3. Account Actions Section -->
            <div>
              <div style="font-size:12px;font-weight:700;font-family:'Inter',sans-serif;letter-spacing:0.05em;color:var(--color-on-surface-variant);text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;gap:6px;">
                ${getIcon('sliders', 13)} ${t('Account Actions', 'အကောင့်ဆိုင်ရာ လုပ်ဆောင်ချက်များ')}
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                <button onclick="ScreenAD04.showOwnerTransferModal('${shop.id}')" style="font-size:12px;font-weight:600;background:var(--color-surface-container-low);color:var(--color-primary);border:1px solid var(--color-outline-variant);border-radius:8px;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,0.06);transition:all 0.15s ease;">
                  ${getIcon('users', 13)} ${t('Transfer Ownership', 'ပိုင်ဆိုင်မှု လွှဲပြောင်းမည်')}
                </button>
                <button onclick="ScreenAD04.sendOwner2FAReset('${shop.id}')" style="font-size:12px;font-weight:600;background:var(--color-surface);color:var(--color-primary);border:1px solid var(--color-outline-variant);border-radius:8px;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,0.06);transition:all 0.15s ease;">
                  ${getIcon('shield', 13)} ${t('Send 2FA Reset Link', '2FA ပြန်လည်သတ်မှတ်လင့်ခ် ပို့မည်')}
                </button>
                <button onclick="ScreenAD04.resetPassword('${shop.id}','${owner.email}')" style="font-size:12px;font-weight:600;background:var(--color-surface);color:var(--color-primary);border:1px solid var(--color-outline-variant);border-radius:8px;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,0.06);transition:all 0.15s ease;">
                  ${getIcon('settings', 13)} ${t('Send PW Reset Link', 'စကားဝှက်ပြန်လည်သတ်မှတ်လင့်ခ် ပို့မည်')}
                </button>
                ${owner.status === 'active'
                  ? `<button onclick="ScreenAD04.suspendAccount('${shop.id}','${owner.id}','${owner.email}')" style="font-size:12px;font-weight:600;background:var(--color-warning-container);color:var(--color-warning);border:1px solid rgba(237,108,2,0.35);border-radius:8px;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(237,108,2,0.08);transition:all 0.15s ease;">
                      ${getIcon('alertCircle', 13)} ${t('Suspend Owner', 'ပိုင်ရှင်အကောင့် ဆိုင်းငံ့မည်')}
                    </button>`
                  : `<button onclick="ScreenAD04.activateAccount('${shop.id}','${owner.id}','${owner.email}')" style="font-size:12px;font-weight:600;background:var(--color-success-container);color:var(--color-success);border:1px solid rgba(46,125,50,0.35);border-radius:8px;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(46,125,50,0.08);transition:all 0.15s ease;">
                      ${getIcon('shield', 13)} ${t('Activate Owner', 'ပိုင်ရှင်အကောင့် ပြန်ဖွင့်မည်')}
                    </button>`}
                <button onclick="ScreenAD04.forceLogoutAcc('${shop.id}','${owner.email}')" style="font-size:12px;font-weight:600;background:var(--color-error-container);color:var(--color-error);border:1px solid rgba(186,26,26,0.3);border-radius:8px;padding:8px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(186,26,26,0.08);transition:all 0.15s ease;" title="${t('Force logout and revoke all active owner sessions', 'ပိုင်ရှင်၏ ဝင်ရောက်နေသော session အားလုံးကို အတင်းအကျပ် ထွက်ခိုင်းမည်')}">
                  ${getIcon('logout', 13)} ${t('Force Logout', 'အတင်းအကျပ် ထွက်ခိုင်းမည်')}
                </button>
              </div>
            </div>

            <!-- 5. Other Partner Shops Held by this Owner (BD §3.36 ② DISP-015) -->
            <div style="padding-top:12px;border-top:1px solid var(--color-surface-container);">
              <div style="font-size:12px;font-weight:700;letter-spacing:0.05em;color:var(--color-on-surface-variant);text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;gap:6px;">
                ${getIcon('store', 14)} ${lang === 'mm' ? `ပိုင်ဆိုင်ထားသော အခြားဆိုင်များ (${otherShops.length})` : `Other Owned Shops (${otherShops.length})`}
              </div>
              ${otherShops.length ? `
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${otherShops.map(os => `
                    <div style="background:var(--color-bg);border:1px solid var(--color-surface-container);border-radius:8px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
                      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                        <span style="font-weight:600;font-size:14px;color:var(--color-on-surface);">${getShopName(os)}</span>
                        <span style="font-size:12px;color:var(--color-outline);">(${getAreaLabel(os.area)})</span>
                        ${statusBadge(os.status)}
                      </div>
                      <button onclick="ScreenAD04.selectShop('${os.id}')" style="font-size:12px;font-weight:600;background:var(--color-surface);color:var(--color-primary);border:1px solid var(--color-outline-variant);border-radius:6px;padding:4px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                        ${t('Switch Shop', 'ဆိုင်ပြောင်းကြည့်မည်')} ${getIcon('chevronRight', 12)}
                      </button>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <div style="font-size:12.5px;color:var(--color-outline);">—</div>
              `}
            </div>
          </div>

          <!-- Associated Staff Accounts Table (BD §3.36 ②: Staff only, owner in owners card) -->
          <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;box-shadow:0 2px 12px rgba(19,21,70,0.03);overflow:hidden;margin-top:6px;">
            <div style="padding:14px 18px;border-bottom:1px solid var(--color-outline-variant);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:var(--color-surface-container-lowest, var(--color-surface));">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:14px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);">
                  ${lang === 'mm' ? 'ဆိုင်ဝန်ထမ်း အကောင့်များ' : 'Staff Accounts'}
                </span>
                <span style="font-size:11.5px;font-weight:700;font-family:'Inter',sans-serif;background:var(--color-surface-container-high);color:var(--color-on-surface-variant);padding:1px 8px;border-radius:9999px;">
                  ${staffAccounts.length}
                </span>
              </div>
              ${suspendedStaff > 0 ? renderBadge('warning', 'alertCircle', `${suspendedStaff} ${lang === 'mm' ? 'ဆိုင်းငံ့ထားသည်' : 'Suspended'}`) : ''}
            </div>

            ${!staffAccounts.length ? `
              <div style="padding:28px 16px;text-align:center;color:var(--color-outline);font-size:13px;">
                ${lang === 'mm' ? 'ဝန်ထမ်းအကောင့် သတ်မှတ်ထားခြင်း မရှိပါ။' : 'No staff accounts assigned.'}
              </div>
            ` : `
              <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">
                  <thead>
                    <tr style="background:var(--color-surface-container-low);color:var(--color-on-surface-variant);border-bottom:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
                      <th style="padding:10px 16px;font-weight:700;">${lang === 'mm' ? 'ဝန်ထမ်းအမည်' : 'Staff Name'}</th>
                      <th style="padding:10px 14px;font-weight:700;">${lang === 'mm' ? 'အကောင့်အခြေအနေ' : 'Account Status'}</th>
                      <th style="padding:10px 14px;font-weight:700;">${lang === 'mm' ? 'Session' : 'Session'}</th>
                      <th style="padding:10px 14px;font-weight:700;">${lang === 'mm' ? 'အီးမေးလ်' : 'Email'}</th>
                      <th style="padding:10px 14px;font-weight:700;">${lang === 'mm' ? 'အခြားတွဲဖက်ဆိုင်များ' : 'Other Affiliated Shops'}</th>
                      <th style="padding:10px 16px;font-weight:700;">${lang === 'mm' ? 'နောက်ဆုံးဝင်ရောက်ချိန်' : 'Last Login'}</th>
                      <th style="padding:10px 16px;font-weight:700;text-align:right;">${lang === 'mm' ? 'လုပ်ဆောင်ချက်' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${staffAccounts.map(acc => `
                      <tr style="border-bottom:1px solid var(--color-surface-container);transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container-lowest, rgba(0,0,0,0.015))'" onmouseout="this.style.background='transparent'">
                        <td style="padding:12px 16px;">
                          <div style="display:flex;align-items:center;gap:6px;">
                            <span style="font-weight:600;font-family:'Outfit',sans-serif;font-size:13.5px;color:var(--color-on-surface);">${acc.name}</span>
                            <span style="font-size:10.5px;font-weight:700;background:var(--color-surface-container-low);color:var(--color-on-surface-variant);padding:1px 7px;border-radius:9999px;">${t('Staff', 'ဝန်ထမ်း')}</span>
                          </div>
                        </td>
                        <td style="padding:12px 14px;">${accBadge(acc.status)}</td>
                        <td style="padding:12px 14px;">
                          ${acc.session_revoked
                            ? renderBadge('warning', 'logout', t('Revoked', 'ပိတ်ပြီး'))
                            : renderBadge('neutral', 'check', t('Active', 'ရှိနေ'))}
                        </td>
                        <td style="padding:12px 14px;">
                          <div style="font-size:12.5px;color:var(--color-on-surface-variant);display:inline-flex;align-items:center;gap:5px;">
                            ${getIcon('mail', 13)} <span>${acc.email}</span>
                          </div>
                        </td>
                        <td style="padding:12px 14px;">
                          ${(acc.other_shops && acc.other_shops.length > 0) ? `
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                              ${acc.other_shops.map(s => `
                                <span style="display:inline-flex;align-items:center;gap:4px;background:var(--color-surface-container);color:var(--color-on-surface-variant);border:1px solid var(--color-outline-variant);border-radius:4px;padding:2px 7px;font-size:11.5px;font-weight:500;">
                                  ${getIcon('store', 11)} ${s}
                                </span>
                              `).join('')}
                            </div>
                          ` : `<span style="color:var(--color-outline);font-size:12px;">—</span>`}
                        </td>
                        <td style="padding:12px 16px;font-size:12px;color:var(--color-outline);white-space:nowrap;">
                          ${timeAgo(acc.last_login_at)}
                        </td>
                        <td style="padding:8px 16px;text-align:right;">
                          <button type="button" class="ad04-staff-action-trigger" id="ad04-staff-trigger-${acc.id}"
                                  onclick="ScreenAD04.toggleStaffActionMenu('${shop.id}','${acc.id}','${acc.email}',event)"
                                  style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:6px;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:var(--color-on-surface-variant);box-shadow:0 1px 2px rgba(0,0,0,0.05);transition:all 0.15s ease;"
                                  title="${lang === 'mm' ? 'အရေးပေါ် လုပ်ဆောင်ချက်များ' : 'Emergency Actions'}">
                            ${getIcon('moreVertical', 16)}
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>`;
    }

    // ── TAB: AUDIT (BD §3.36 ① L2125-L2126, §3.34, CHK-SCR-AD04-DISP-012, ACTN-022) ──
    else if (activeTab === 'audit') {
      content = `
        <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:20px;box-shadow:0 2px 8px rgba(19,21,70,0.03);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--color-outline-variant);flex-wrap:wrap;gap:12px;">
            <div>
              <div style="font-size:15px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);display:flex;align-items:center;gap:8px;">
                ${getIcon('clipboard', 16)} ${lang === 'mm' ? 'စီမံခန့်ခွဲမှုနှင့် လည်ပတ်မှု မှတ်တမ်း (လွန်ခဲ့သော ၉၀ ရက်)' : 'Shop Operation & Audit Timeline (Past 90 Days)'}
              </div>
              <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">
                ${lang === 'mm' ? `${getShopName(shop)} ၏ ဆိုင်လုပ်ဆောင်ချက်များ၊ စာချုပ်/ပိုင်ရှင် ပြောင်းလဲမှုများနှင့် ဝန်ထမ်း ဝင်ရောက်မှု မှတ်တမ်းများ (အသစ်ဆုံး ၁၀ ခု)` : `Shop operations, contract/owner modifications, and staff logins for ${getShopName(shop)} (Top 10 recent within 90 days)`}
              </div>
            </div>
            <a href="#/admin/audit-log?shop_id=${shop.id}" style="font-size:12.5px;font-weight:700;color:var(--color-primary);text-decoration:none;display:inline-flex;align-items:center;gap:6px;background:var(--color-surface-container-low);padding:8px 16px;border-radius:9999px;border:1px solid var(--color-outline-variant);transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container)'" onmouseout="this.style.background='var(--color-surface-container-low)'">
              ${getIcon('externalLink', 14)} ${t('View All Audit Logs →', 'စစ်ဆေးမှတ်တမ်းအားလုံး ကြည့်ရှုမည် →')}
            </a>
          </div>
          ${!recentLogs.length
            ? `<div style="text-align:center;padding:36px;color:var(--color-outline);font-size:13px;">${t('No audit events recorded for this shop within the past 90 days.', 'လွန်ခဲ့သော ရက် ၉၀ အတွင်း ဤဆိုင်အတွက် စစ်ဆေးမှတ်တမ်း မရှိပါ။')}</div>`
            : recentLogs.map(log => {
                const sev = (log.severity || 'info').toLowerCase();
                const sevBadge = sev === 'critical'
                  ? renderBadge('error', 'alertTriangle', t('Critical', 'အရေးကြီး'))
                  : sev === 'warning'
                  ? renderBadge('warning', 'alertCircle', t('Warning', 'သတိပေးချက်'))
                  : renderBadge('neutral', 'info', t('Info', 'အချက်အလက်'));

                return `
                <div style="display:flex;gap:14px;padding:14px 0;border-bottom:1px solid var(--color-surface-container);">
                  <div style="flex-shrink:0;width:36px;height:36px;border-radius:50%;background:rgba(19,21,70,0.06);display:flex;align-items:center;justify-content:center;color:var(--color-primary);">${auditIconSVG(log.action)}</div>
                  <div style="flex:1;">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <span style="font-size:14px;font-weight:600;color:var(--color-on-surface);">${lang === 'mm' ? (log.desc_mm || log.desc) : log.desc}</span>
                      ${sevBadge}
                    </div>
                    <div style="font-size:12px;color:var(--color-outline);display:flex;align-items:center;gap:8px;margin-top:4px;flex-wrap:wrap;">
                      <span style="display:inline-flex;align-items:center;gap:4px;">${getIcon('user', 12)} ${getOperatorDisplay(log.operator)}</span>
                      ${log.target_user ? `<span style="display:inline-flex;align-items:center;gap:4px;color:var(--color-on-surface-variant);">${getIcon('users', 12)} ${t('Target:', 'ပစ်မှတ်-')} <strong>${log.target_user}</strong></span>` : ''}
                      <span>·</span>
                      <span style="display:inline-flex;align-items:center;gap:4px;">${getIcon('clock', 12)} ${new Date(log.ts).toLocaleString()}</span>
                    </div>
                  </div>
                </div>`;
              }).join('')}
        </div>`;
    }
    panel.innerHTML = `
      <div style="font-family:'Inter',sans-serif;">
        <!-- Header Row: Shop Title, Status & Recent Bookings Metric (Unboxed) -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:22px;">
          <!-- Left Wing: Shop Title & Status Badge -->
          <div style="flex:1;min-width:280px;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font-size:24px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);letter-spacing:-0.01em;">${getShopName(shop)}</span>
              ${statusBadge(shop.status)}
            </div>
          </div>

          <!-- Right Wing: Kinetic Glass Premium Recent Bookings Card -->
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <div style="background:#ffffff;border:1px solid var(--color-outline-variant);border-radius:12px;padding:10px 16px;display:flex;align-items:center;gap:14px;box-shadow:0 2px 10px rgba(19,21,70,0.04),0 1px 3px rgba(19,21,70,0.02);transition:all 0.2s cubic-bezier(0.16,1,0.3,1);cursor:default;"
                 onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 24px -4px rgba(19,21,70,0.1),0 2px 6px -1px rgba(19,21,70,0.05)';this.style.borderColor='rgba(19,21,70,0.25)';"
                 onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 2px 10px rgba(19,21,70,0.04),0 1px 3px rgba(19,21,70,0.02)';this.style.borderColor='var(--color-outline-variant)';">
              <!-- Gradient Icon Box -->
              <div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,rgba(19,21,70,0.08) 0%,rgba(19,21,70,0.02) 100%);border:1px solid rgba(19,21,70,0.08);color:var(--color-primary);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                ${getIcon('calendar', 18)}
              </div>
              <!-- Text & Metric Block -->
              <div>
                <div style="font-size:10.5px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--color-outline);line-height:1;margin-bottom:4px;font-family:'Inter',sans-serif;">
                  ${t('Recent Bookings (30 Days)', 'လတ်တလော ဘွတ်ကင်များ (ရက် ၃၀)')}
                </div>
                <div style="font-size:20px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);line-height:1.1;letter-spacing:-0.01em;">
                  ${(shop.recent_30d_bookings || 0).toLocaleString()} <span style="font-size:12.5px;font-weight:500;font-family:'Inter',sans-serif;color:var(--color-on-surface-variant);margin-left:2px;">${t('Bookings', 'ဘွတ်ကင်')}</span>
                </div>
              </div>
              <!-- MoM Growth Trend Pill -->
              <div style="margin-left:6px;background:var(--color-secondary-container);color:var(--color-on-secondary-container);border:1px solid rgba(64,110,0,0.2);padding:3px 9px;border-radius:9999px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;line-height:1;">
                ${getIcon('trending', 12)} ${t('+12% MoM', '+12% လစဉ်တိုးနှုန်း')}
              </div>
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;margin-bottom:18px;">
          <div class="ad04-pill-group" style="display:inline-flex;gap:3px;background:var(--color-surface-container);border-radius:10px;padding:3px;border:1px solid var(--color-outline-variant);width:fit-content;max-width:100%;flex-wrap:nowrap;">
            ${tabBar}
          </div>
        </div>
        ${content}
      </div>`;
  }

  // ── Helper UI Card Builders ────────────────────────────────────
  function miniKpi(iconName, label, val, sub) {
    return `
      <div style="border-radius:12px;padding:16px 18px;border:1px solid var(--color-outline-variant);background:var(--color-surface);box-shadow:0 2px 8px rgba(19,21,70,0.03);">
        <div style="font-size:11.5px;font-weight:700;font-family:'Inter',sans-serif;letter-spacing:0.04em;color:var(--color-on-surface-variant);margin-bottom:6px;text-transform:uppercase;display:flex;align-items:center;gap:6px;">
          ${getIcon(iconName, 13)} ${label}
        </div>
        <div style="font-size:22px;font-weight:700;color:var(--color-on-surface);font-family:'Outfit',sans-serif;line-height:1.2;">${val}</div>
        ${sub ? `<div style="font-size:11.5px;color:var(--color-secondary);margin-top:4px;font-weight:500;">${sub}</div>` : ''}
      </div>`;
  }

  function infoCard(iconName, title, rows) {
    return `
      <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:20px;box-shadow:0 2px 8px rgba(19,21,70,0.03);">
        <div style="font-size:12px;font-weight:700;font-family:'Inter',sans-serif;letter-spacing:0.05em;color:var(--color-on-surface-variant);text-transform:uppercase;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--color-outline-variant);display:flex;align-items:center;gap:6px;">
          ${getIcon(iconName, 14)} ${title}
        </div>
        <div style="display:flex;flex-direction:column;">
          ${rows.map((r, idx) => `
            <div style="display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:flex-start;padding:10px 0;${idx > 0 ? 'border-top:1px solid var(--color-surface-container);' : ''}">
              <div style="font-size:12.5px;font-weight:600;color:var(--color-on-surface-variant);display:flex;align-items:center;gap:6px;">
                <span style="color:var(--color-outline);flex-shrink:0;">${getIcon(r[0], 13)}</span>
                <span>${r[1]}</span>
              </div>
              <div style="font-size:13px;color:var(--color-on-surface);line-height:1.45;word-break:break-word;">
                ${r[2]}
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function copyShopLink(slug) {
    const url = window.location.origin + '/s/' + slug;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        showToast('success', t('Link Copied', 'လင့်ခ်ကူးယူပြီး'), getLang() === 'mm' ? `ဘွတ်ကင်လင့်ခ် /s/${slug} ကို ကူးယူပြီးပါပြီ` : 'Copied reservation link: /s/' + slug);
      }).catch(() => {
        fallbackCopy(url);
      });
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand('copy');
      showToast('success', t('Link Copied', 'လင့်ခ်ကူးယူပြီး'), t('Copied reservation link to clipboard!', 'ဘွတ်ကင်လင့်ခ်ကို clipboard သို့ ကူးယူပြီးပါပြီ!'));
    } finally {
      document.body.removeChild(el);
    }
  }

  function secHead(t) {
    return `<div style="font-size:16px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);margin-bottom:12px;">${t}</div>`;
  }

  // ── Main Render ────────────────────────────────────────────────
  function render() {
    closeStaffActionMenu();
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    const routeParams = new URLSearchParams((window.location.hash.split('?')[1] || '').split('#')[0]);
    const routeOwnerId = routeParams.get('owner_id');
    const routeShopId = routeParams.get('shop_id');
    const routeTab = routeParams.get('tab');
    const routeExport = routeParams.get('export');

    if (routeOwnerId && getUniqueOwners().some(owner => owner.owner_id === routeOwnerId)) {
      topLevelView = 'owners';
      selectedShopId = '';
    } else if (routeShopId && shops.some(shop => shop.id === routeShopId)) {
      topLevelView = 'shops';
      selectedShopId = routeShopId;
      activeTab = ['info', 'accounts', 'audit'].includes(routeTab) ? routeTab : 'info';
    }

    if (typeof Router !== 'undefined' && Router.getAuth && Router.getAuth()?.role) {
      currentAdminRole = (Router.getAuth().role === 'super_admin' || Router.getAuth().role === 'system_admin') ? 'system_admin' : Router.getAuth().role;
    } else {
      currentAdminRole = sessionStorage.getItem('ez_admin_role') || 'system_admin';
    }
    if (typeof StateDock !== 'undefined' && StateDock.setStates) {
      StateDock.setStates(demoStates);
    }
    const areas = [...new Set(shops.map(s => s.area))];

    if (!selectedShopId) {
      // ── TOP-LEVEL ARCHITECTURE: Shops vs Owners & Subscriptions (BD §3.36 ① & ③) ──
      const content = `
        <style>
          .ad04-unified-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            margin-bottom: 16px;
            flex-wrap: wrap;
          }
          .ad04-view-tabs {
            width: fit-content !important;
            max-width: 100% !important;
            flex-shrink: 0 !important;
          }
          .ad04-filters-wrap {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
            flex-shrink: 0;
            justify-content: flex-end;
          }
          .ad04-filters-wrap .custom-select-menu {
            left: auto !important;
            right: 0 !important;
          }
          @media (max-width: 1200px) {
            .ad04-unified-toolbar {
              flex-direction: column !important;
              align-items: stretch !important;
              gap: 12px !important;
            }
            .ad04-view-tabs {
              width: fit-content !important;
              max-width: 100% !important;
              justify-content: flex-start !important;
            }
            .ad04-filters-wrap {
              width: 100% !important;
              justify-content: flex-start !important;
              flex-wrap: wrap !important;
            }
          }
        </style>
        <div style="font-family:'Inter',sans-serif;">
          <!-- Header & Action Row -->
          <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:16px;flex-wrap:wrap;">
            <div style="flex:1;min-width:240px;">
              <h1 style="margin:0;font-size:24px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);line-height:1.2;">${t('Shop Registration &amp; Management', 'ဆိုင်မှတ်ပုံတင်ခြင်းနှင့် စီမံခန့်ခွဲမှု')}</h1>
            </div>
            
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;flex-shrink:0;">
              <!-- New Shop Registration CTA (Protected by system_admin) -->
              ${(currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? `
                <button id="ad04-btn-new-shop" onclick="ScreenAD04.showNewShopOnboardingModal()" style="padding:10px 18px;border-radius:8px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:13px;font-weight:700;font-family:'Inter',sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(15,17,66,0.25);transition:all 0.15s ease;"
                        onmouseenter="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 18px rgba(15,17,66,0.32)';"
                        onmouseleave="this.style.transform='none'; this.style.boxShadow='0 4px 14px rgba(15,17,66,0.25)';">
                  ${getIcon('plus', 15)} ${t('New Shop Registration', 'ဆိုင်အသစ် မှတ်ပုံတင်မည်')}
                </button>
              ` : `
                <button onclick="ScreenAD04.showRoleRestrictionToast('${t('New Shop Registration', 'ဆိုင်အသစ် မှတ်ပုံတင်ခြင်း')}')" style="padding:10px 18px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface-container-low);color:var(--color-outline);font-size:13px;font-weight:600;font-family:'Inter',sans-serif;cursor:not-allowed;display:inline-flex;align-items:center;gap:8px;" title="${t('system_admin privileges required', 'system_admin လုပ်ပိုင်ခွင့် လိုအပ်ပါသည်')}">
                  ${getIcon('lock', 14)} ${t('New Shop Registration', 'ဆိုင်အသစ် မှတ်ပုံတင်မည်')}
                </button>
              `}
            </div>
          </div>

          <!-- Unified Toolbar: View Navigation + Contextual Filter/Actions (Single-Row Desktop) -->
          <div class="ad04-unified-toolbar">
            <!-- Left: Top-Level View Tabs (Rectangle Segmented Navigation aligned with AD-01) -->
            <div class="ad04-view-tabs ad04-pill-group" style="display:inline-flex;align-items:center;background:var(--color-surface-container);padding:3px;border-radius:10px;border:1px solid var(--color-outline-variant);gap:3px;flex-shrink:0;flex-wrap:nowrap;width:fit-content;max-width:100%;">
              <button class="ad04-pill-btn ${topLevelView === 'shops' ? 'active' : ''}" onclick="ScreenAD04.switchTopLevelView('shops')"
                onmouseenter="if('${topLevelView}' !== 'shops') { this.style.background='var(--color-surface-container-high)'; this.style.color='var(--color-on-surface)'; }"
                onmouseleave="if('${topLevelView}' !== 'shops') { this.style.background='transparent'; this.style.color='var(--color-on-surface-variant)'; }"
                style="padding:6px 14px;border-radius:7px;font-size:12.5px;font-weight:${topLevelView === 'shops' ? '700' : '600'};font-family:'Inter',sans-serif;cursor:pointer;border:none;display:inline-flex;align-items:center;gap:6px;transition:all 0.15s ease-out;background:${topLevelView === 'shops' ? 'var(--color-primary)' : 'transparent'};color:${topLevelView === 'shops' ? '#ffffff' : 'var(--color-on-surface-variant)'};box-shadow:${topLevelView === 'shops' ? '0 1px 3px rgba(0,0,0,0.12)' : 'none'};white-space:nowrap;outline:none;">
                ${getIcon('store', 14)} ${t('Shops &amp; Details', 'ဆိုင်များနှင့် အသေးစိတ်')}
              </button>
              <button class="ad04-pill-btn ${topLevelView === 'owners' ? 'active' : ''}" onclick="ScreenAD04.switchTopLevelView('owners')"
                onmouseenter="if('${topLevelView}' !== 'owners') { this.style.background='var(--color-surface-container-high)'; this.style.color='var(--color-on-surface)'; }"
                onmouseleave="if('${topLevelView}' !== 'owners') { this.style.background='transparent'; this.style.color='var(--color-on-surface-variant)'; }"
                style="padding:6px 14px;border-radius:7px;font-size:12.5px;font-weight:${topLevelView === 'owners' ? '700' : '600'};font-family:'Inter',sans-serif;cursor:pointer;border:none;display:inline-flex;align-items:center;gap:6px;transition:all 0.15s ease-out;background:${topLevelView === 'owners' ? 'var(--color-primary)' : 'transparent'};color:${topLevelView === 'owners' ? '#ffffff' : 'var(--color-on-surface-variant)'};box-shadow:${topLevelView === 'owners' ? '0 1px 3px rgba(0,0,0,0.12)' : 'none'};white-space:nowrap;outline:none;">
                ${getIcon('users', 14)} ${t('Owners &amp; Contracts', 'ပိုင်ရှင်များနှင့် စာချုပ်များ')}
              </button>
            </div>

            <!-- Right: Contextual Search, Filters & Actions -->
            ${topLevelView === 'shops' ? `
              <div class="ad04-filters-wrap">
                <div style="position:relative;width:200px;flex-shrink:0;">
                  <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--color-outline);">${getIcon('search', 15)}</span>
                  <input id="ad04-search" type="text" placeholder="${t('Search shop name, slug, contact...', 'ဆိုင်အမည်၊ slug၊ ဆက်သွယ်ရန် ရှာဖွေပါ...')}" value="${searchQuery}"
                    oninput="ScreenAD04.handleSearch(this.value)"
                    style="width:100%;box-sizing:border-box;padding:8px 12px 8px 36px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;outline:none;font-family:'Inter',sans-serif;background:var(--color-surface);"
                    onfocus="this.style.borderColor='var(--color-primary)'" onblur="this.style.borderColor='var(--color-outline-variant)'" />
                </div>
                ${mkSel('ScreenAD04.handleFilterStatus', filterStatus, [
                  ['all', t('All Status', 'အခြေအနေ အားလုံး')],
                  ['approved', t('Approved', 'အတည်ပြုပြီး')],
                  ['active', t('Active', 'ဖွင့်လှစ်ထားသည်')],
                  ['suspended', t('Suspended', 'ဆိုင်းငံ့ထားသည်')],
                  ['closed', t('Closed', 'ပိတ်သိမ်းပြီး')]
                ], 'ad04-filter-status')}
                ${mkSel('ScreenAD04.handleFilterPlan', filterPlan, [
                  ['all', t('All Plans', 'အစီအစဉ် အားလုံး')],
                  ['trial', t('Trial', 'စမ်းသပ်ကာလ')],
                  ['starter', t('Starter', 'အခြေခံအစီအစဉ်')],
                  ['standard', t('Standard', 'စံအစီအစဉ်')]
                ], 'ad04-filter-plan')}
                ${Components.customSelect({
                  id: 'ad04-filter-area',
                  value: filterArea,
                  options: [
                    { value: 'all', label: t('All Areas', 'မြို့နယ် အားလုံး') },
                    ...areas.map(a => ({ value: a.toLowerCase(), label: getAreaLabel(a) }))
                  ],
                  onChange: 'ScreenAD04.handleFilterArea(value)'
                })}
                <!-- Dynamic Reset Button Container for Shops -->
                <div id="ad04-shop-reset-btn-container" style="display:inline-flex;align-items:center;">
                  ${Boolean(searchQuery.trim() || filterStatus !== 'all' || filterPlan !== 'all' || filterArea !== 'all') ? `
                    <button type="button" class="ad04-action-btn" onclick="ScreenAD04.resetFilters()"
                      style="height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:12px;font-weight:600;font-family:'Inter',sans-serif;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all 0.15s ease;"
                      title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
                      ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
                    </button>
                  ` : ''}
                </div>
              </div>
            ` : `
              <div class="ad04-filters-wrap">
                <div style="position:relative;width:220px;flex-shrink:0;">
                  <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--color-outline);">${getIcon('search', 15)}</span>
                  <input id="ad04-owner-search" type="text" placeholder="${t('Search owner name, email, held restaurants...', 'ပိုင်ရှင်အမည်၊ အီးမေးလ်၊ ဆိုင်အမည် ရှာဖွေပါ...')}" value="${ownerSearchQuery}"
                    oninput="ScreenAD04.handleOwnerSearch(this.value)"
                    style="width:100%;box-sizing:border-box;padding:8px 12px 8px 36px;border:1px solid var(--color-outline-variant);border-radius:8px;font-size:13px;outline:none;font-family:'Inter',sans-serif;background:var(--color-surface);"
                    onfocus="this.style.borderColor='var(--color-primary)'" onblur="this.style.borderColor='var(--color-outline-variant)'" />
                </div>
                ${mkSel('ScreenAD04.handleOwnerFilterStatus', ownerFilterStatus, [
                  ['all', t('All Subscriptions', 'စာချုပ်အားလုံး')],
                  ['trial_ended', t('Trial Ended (Action Required)', 'စမ်းသပ်ကာလကုန်ဆုံး (ဆောင်ရွက်ရန်လိုအပ်)')],
                  ['upgrade_suggested', t('Upgrade Suggested (Starter >= 190 visits)', 'အဆင့်မြှင့်ရန် အကြံပြု (အခြေခံ >= 190 ကြိမ်)')],
                  ['active', t('Active', 'အသက်ဝင်နေသည်')],
                  ['trial', t('Trial (Evaluation)', 'စမ်းသပ်ကာလ (အကဲဖြတ်)')],
                  ['suspended', t('Suspended', 'ဆိုင်းငံ့ထားသည်')],
                  ['cancelled', t('Cancelled', 'ပယ်ဖျက်ပြီး')]
                ], 'ad04-filter-owner-status')}
                <!-- Dynamic Reset Button Container for Owners -->
                <div id="ad04-owner-reset-btn-container" style="display:inline-flex;align-items:center;">
                  ${Boolean(ownerSearchQuery.trim() || ownerFilterStatus !== 'all') ? `
                    <button type="button" class="ad04-action-btn" onclick="ScreenAD04.resetOwnerFilters()"
                      style="height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:12px;font-weight:600;font-family:'Inter',sans-serif;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all 0.15s ease;"
                      title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
                      ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
                    </button>
                  ` : ''}
                </div>
              </div>
            `}
          </div>

          <!-- Data View Container (Full Width) -->
          ${topLevelView === 'shops' ? `
            <div id="ad04-list-full"></div>
          ` : `
            <div id="ad04-owner-list-full"></div>
          `}
        </div>`;

      App.renderAdminPage('admin', t('Shop Management', 'ဆိုင်စီမံခန့်ခွဲမှု'), content);
      if (topLevelView === 'shops') {
        renderList();
      } else {
        renderOwnerList();
        if (routeOwnerId) {
          setTimeout(() => {
            showOwnerContractDrawer(routeOwnerId);
            if (routeExport === 'usage_csv') exportAllUsagesCsv();
          }, 0);
        }
      }
    } else {
      // ── DETAIL VIEW MODE ──
      const detailContent = `
        <div style="font-family:'Inter',sans-serif;">
          <div id="ad04-detail-full"></div>
          <div style="margin-top:24px;">
            <button onclick="ScreenAD04.backToList()" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-primary);font-size:13px;font-weight:600;cursor:pointer;transition:all 0.15s ease;box-shadow:0 1px 3px rgba(0,0,0,0.04);" onmouseover="this.style.background='var(--color-bg)';this.style.borderColor='var(--color-primary)';" onmouseout="this.style.background='var(--color-surface)';this.style.borderColor='var(--color-outline-variant)';">
              ${getIcon('chevronLeft', 16)} ${t('Back to Shops List', 'ဆိုင်စာရင်းသို့ ပြန်သွားမည်')}
            </button>
          </div>
        </div>`;

      App.renderAdminPage('admin', t('Shop Management', 'ဆိုင်စီမံခန့်ခွဲမှု'), detailContent);
      renderDetail();
    }
  }

  // ── Render Owner List Table (10 Columns strictly per BD §3.36 ③) ──
  function renderOwnerList() {
    const c = document.getElementById('ad04-owner-list-full');
    if (!c) return;
    const lang = getLang();
    const list = getFilteredOwners();
    if (!list.length) {
      c.innerHTML = `
        <div style="padding:60px 20px;text-align:center;color:var(--color-outline);background:var(--color-surface);border-radius:12px;border:1px solid var(--color-outline-variant);">
          <div style="margin-bottom:10px;display:flex;justify-content:center;">${getIcon('search', 36)}</div>
          <div style="font-weight:600;font-family:'Outfit',sans-serif;font-size:18px;color:var(--color-on-surface);">${t('No owner subscriptions found', 'ပိုင်ရှင် စာချုပ်စာရင်း မတွေ့ပါ')}</div>
          <div style="font-size:13px;color:var(--color-on-surface-variant);margin-top:4px;">${t('Try adjusting your owner search or subscription status filter.', 'ပိုင်ရှင်ရှာဖွေမှု သို့မဟုတ် စာချုပ်အခြေအနေ စစ်ထုတ်ချက်ကို ပြောင်းလဲစမ်းကြည့်ပါ။')}</div>
          <div style="margin-top:16px;">
            <button type="button" class="ad04-action-btn" onclick="ScreenAD04.resetOwnerFilters()"
              style="height:36px;padding:0 16px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-primary);font-size:13px;font-weight:600;font-family:'Inter',sans-serif;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all 0.15s ease;">
              ${getIcon('refresh', 14)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset Filters'}
            </button>
          </div>
        </div>`;
      return;
    }

    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (currentOwnerPage > totalPages) currentOwnerPage = totalPages;
    if (currentOwnerPage < 1) currentOwnerPage = 1;
    const startIndex = (currentOwnerPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, list.length);
    const pagedList = list.slice(startIndex, endIndex);

    c.innerHTML = `
      <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;box-shadow:0 2px 12px rgba(19,21,70,0.03);overflow:hidden;">
        <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">
          <table style="width:100%;min-width:1040px;border-collapse:collapse;font-size:13px;text-align:left;">
            <thead>
              <tr style="background:var(--color-surface-container-low);color:var(--color-on-surface-variant);border-bottom:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;">
                <th style="padding:12px 14px;font-weight:700;">${t('Owner (Name / Email)', 'ပိုင်ရှင် (အမည် / အီးမေးလ်)')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Plan', 'အစီအစဉ်')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Held Shops / Limit', 'ပိုင်ဆိုင်သည့်ဆိုင် / ကန့်သတ်ချက်')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Status', 'အခြေအနေ')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Trial End / Paid Start', 'စမ်းသပ်ကုန်ဆုံး / အခပေးစတင်')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Visits / Quota', 'လာရောက်မှု / သတ်မှတ်နှုန်း')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Est. Bill (Excl. Tax)', 'ခန့်မှန်းကျသင့်ငွေ (အခွန်မပါ)')}</th>
                <th style="padding:12px 12px;font-weight:700;">${t('Upgrade Alert', 'အဆင့်မြှင့်သတိပေးချက်')}</th>
                <th style="padding:12px 14px;font-weight:700;">${t('Registered', 'မှတ်ပုံတင်ရက်စွဲ')}</th>
              </tr>
            </thead>
            <tbody>
              ${pagedList.map(o => `
                <tr onclick="ScreenAD04.showOwnerContractDrawer('${o.owner_id}')" style="border-bottom:1px solid var(--color-surface-container);cursor:pointer;transition:background 0.15s ease;" onmouseover="this.style.background='var(--color-surface-container-low)'" onmouseout="this.style.background='var(--color-surface)'" title="${t('Click to view owner &amp; contract details', 'ပိုင်ရှင်နှင့် စာချုပ်အသေးစိတ် ကြည့်ရှုရန် နှိပ်ပါ')}">
                  <td style="padding:12px 14px;">
                    <div style="font-weight:700;color:var(--color-on-surface);font-family:'Outfit',sans-serif;font-size:14px;">${o.owner_name}</div>
                    <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">${o.owner_email}</div>
                  </td>
                  <td style="padding:12px 12px;">${planBadge(o.plan)}</td>
                  <td style="padding:12px 12px;">
                    <span style="font-weight:700;color:var(--color-on-surface);font-family:'Outfit',sans-serif;font-size:13.5px;">${o.held_count}</span>
                    <span style="font-size:11.5px;color:var(--color-outline);font-weight:500;">/ ${o.shop_limit !== null ? o.shop_limit : '∞'}</span>
                  </td>
                  <td style="padding:12px 12px;">${subStatusBadge(o.subscription_status, o.is_awaiting_cancellation)}</td>
                  <td style="padding:12px 12px;font-size:12.5px;">
                    ${o.plan === 'trial' ? `
                      <span style="color:var(--color-warning);font-weight:600;">${t('Ends:', 'ကုန်ဆုံးရက်-')} ${o.trial_ends_on || '—'}</span>
                    ` : `
                      <span style="color:var(--color-on-surface-variant);">${t('Paid:', 'အခပေးစတင်-')} ${o.paid_started_on || '—'}</span>
                    `}
                  </td>
                  <td style="padding:12px 12px;">
                    <span style="font-weight:700;font-family:'Outfit',sans-serif;">${o.completed_visits}</span>
                    <span style="font-size:11.5px;color:var(--color-outline);">/ ${o.quota_visits !== null ? o.quota_visits : '∞'}</span>
                  </td>
                  <td style="padding:12px 12px;font-weight:700;color:var(--color-primary);font-family:'Outfit',sans-serif;">
                    ${fmtMMK(o.estimated_bill_mmk)}
                  </td>
                  <td style="padding:12px 12px;">
                    ${o.upgrade_suggested
                      ? renderBadge('warning', 'trending', t('Suggested', 'အကြံပြုထားသည်'), `title="${o.upgrade_reason}"`)
                      : `<span style="color:var(--color-outline);font-size:12px;">—</span>`}
                  </td>
                  <td style="padding:12px 14px;font-size:12px;color:var(--color-outline);font-family:monospace;">
                    ${o.registered_at || '—'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Cursor Pagination Controls (matching AD-03/AD-05) -->
        <div class="ad04-table-footer" style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:var(--color-surface-container-low);border-top:1px solid var(--color-outline-variant);flex-wrap:wrap;gap:10px;">
          <div class="ad04-table-count" style="font-size:13px;color:var(--color-on-surface-variant);font-family:'Inter',sans-serif;">
            ${lang === 'mm' ? 'ပြသနေသည်' : 'Showing'} <strong>${list.length > 0 ? startIndex + 1 : 0} - ${endIndex}</strong> / ${list.length} ${lang === 'mm' ? 'ဦး' : 'owners'}
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="ad04-action-btn" aria-label="${t('Previous Page', 'ယခင်စာမျက်နှာ')}" ${currentOwnerPage <= 1 ? 'disabled' : ''} onclick="ScreenAD04.setOwnerPage(${currentOwnerPage - 1})"
              style="height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:${currentOwnerPage <= 1 ? 'var(--color-outline)' : 'var(--color-primary)'};font-size:12px;font-family:'Inter',sans-serif;cursor:${currentOwnerPage <= 1 ? 'not-allowed' : 'pointer'};display:inline-flex;align-items:center;gap:4px;opacity:${currentOwnerPage <= 1 ? '0.5' : '1'};">
              ${getIcon('chevronLeft', 14)} ${t('Prev', 'ယခင်')}
            </button>
            <span style="font-size:12.5px;font-weight:600;font-family:'Inter',sans-serif;color:var(--color-on-surface);">${lang === 'mm' ? `စာမျက်နှာ ${currentOwnerPage} / ${totalPages}` : `Page ${currentOwnerPage} / ${totalPages}`}</span>
            <button class="ad04-action-btn" aria-label="${t('Next Page', 'နောက်စာမျက်နှာ')}" ${currentOwnerPage >= totalPages ? 'disabled' : ''} onclick="ScreenAD04.setOwnerPage(${currentOwnerPage + 1})"
              style="height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:${currentOwnerPage >= totalPages ? 'var(--color-outline)' : 'var(--color-primary)'};font-size:12px;font-family:'Inter',sans-serif;cursor:${currentOwnerPage >= totalPages ? 'not-allowed' : 'pointer'};display:inline-flex;align-items:center;gap:4px;opacity:${currentOwnerPage >= totalPages ? '0.5' : '1'};">
              ${t('Next', 'ရှေ့သို့')} ${getIcon('chevronRight', 14)}
            </button>
          </div>
        </div>
      </div>`;
  }

  // ── Owner Contract Detail Drawer / Modal (BD §3.36 ③) ───────────
  function closeOwnerContractDrawer() {
    document.getElementById('ad04-owner-drawer')?.remove();
    if (topLevelView === 'owners') {
      renderOwnerList();
    }
  }

  function refreshViews(ownerId) {
    if (document.getElementById('ad04-owner-drawer') && ownerId) {
      showOwnerContractDrawer(ownerId);
    }
    if (topLevelView === 'owners') {
      renderOwnerList();
    } else if (selectedShopId) {
      renderDetail();
    } else {
      render();
    }
  }

  function showOwnerContractDrawer(ownerId) {
    document.getElementById('ad04-owner-drawer')?.remove();
    const ownerData = getUniqueOwners().find(o => o.owner_id === ownerId);
    if (!ownerData) return;

    const lang = getLang();
    const isSystemAdmin = currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin';
    const repShop = ownerData.held_shops[0] || shops[0];
    const curSubStatus = ownerData.subscription_status || 'active';
    const ownerAccount = (ownerData.accounts || []).find(a => a.role === 'shop_owner') || { id: 'own-' + ownerData.owner_id, name: ownerData.owner_name, email: ownerData.owner_email, status: 'active' };
    const ownerInitials = (ownerData.owner_name || 'Owner')
      .trim()
      .split(/\s+/)
      .map(w => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'OP';

    const el = document.createElement('div');
    el.id = 'ad04-owner-drawer';
    el.className = 'ad04-modal-overlay';
    el.style.cssText = 'position:fixed;inset:0;background:rgba(19,21,70,0.5);backdrop-filter:blur(16px);z-index:9000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;';
    el.onclick = (e) => {
      if (e.target === el) closeOwnerContractDrawer();
    };
    el.innerHTML = `
      <div class="ad-modal-content ad04-owner-modal" style="background:var(--color-surface);border-radius:16px;width:100%;max-width:860px;max-height:92vh;overflow-y:auto;box-shadow:0 24px 64px rgba(19,21,70,0.22);border:1px solid var(--color-outline-variant);font-family:'Inter',sans-serif;box-sizing:border-box;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--color-surface-container);">
          <div>
            <div style="font-size:20px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);display:flex;align-items:center;gap:10px;">
              <span>${getIcon('users', 22)}</span> ${t('Owner &amp; Contract Details', 'ပိုင်ရှင်နှင့် စာချုပ်အသေးစိတ်')}
            </div>
          </div>
          <button onclick="ScreenAD04.closeOwnerContractDrawer()" style="border:none;background:none;cursor:pointer;color:var(--color-outline);padding:4px;">${getIcon('x', 20)}</button>
        </div>

        <!-- Compact Read-Only Owner Meta Row (Cleaned per separation of concerns: Actions centralized in Accounts tab) -->
        <div style="background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:10px;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;min-width:200px;">
            <div style="width:38px;height:38px;border-radius:50%;background:var(--color-primary-container);color:var(--color-primary);font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;font-family:'Outfit',sans-serif;flex-shrink:0;border:1px solid var(--color-outline-variant);">
              ${ownerInitials}
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:15px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);line-height:1.2;">
                  ${ownerData.owner_name}
                </span>
                <span style="font-size:10.5px;font-weight:700;background:var(--color-secondary-container);color:var(--color-secondary);padding:1px 7px;border-radius:9999px;border:1px solid var(--color-outline-variant);text-transform:uppercase;letter-spacing:0.04em;">
                  ${t('Contract Holder', 'စာချုပ်ရှင်')}
                </span>
              </div>
              <div style="font-size:12.5px;color:var(--color-outline);margin-top:2px;display:flex;align-items:center;gap:4px;">
                ${getIcon('mail', 12)} <span>${ownerData.owner_email}</span>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:11.5px;color:var(--color-outline);font-weight:600;text-transform:uppercase;">${t('Owner Account Status:', 'ပိုင်ရှင်အကောင့် အခြေအနေ-')}</span>
            ${accBadge(ownerAccount.status)}
          </div>
        </div>

        <!-- Upgrade Suggestion Banner (BD §3.36 ③) -->
        ${ownerData.upgrade_suggested ? `
          <div style="background:var(--color-warning-container);border:1px solid var(--color-warning-container);border-radius:12px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;box-shadow:0 2px 10px rgba(245,158,11,0.08);margin-bottom:16px;">
            <div style="display:flex;align-items:flex-start;gap:12px;flex:1;min-width:240px;">
              <span style="color:var(--color-warning);margin-top:2px;">${getIcon('trending', 22)}</span>
              <div>
                <div style="font-weight:700;font-size:14px;color:var(--color-warning);font-family:'Outfit',sans-serif;">${t('Higher Tier Upgrade Recommended', 'ပိုမိုမြင့်မားသော အစီအစဉ်သို့ အဆင့်မြှင့်ရန် အကြံပြုချက်')}</div>
                <div style="font-size:13px;color:var(--color-warning);margin-top:2px;">${ownerData.upgrade_reason}</div>
              </div>
            </div>
            <button onclick="ScreenAD04.recordUpgradeProposal('${repShop.id}')" style="font-size:13px;font-weight:700;background:var(--color-primary);color:var(--color-surface);border:none;border-radius:8px;padding:8px 16px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 3px 10px rgba(15,17,66,0.2);">
              ${getIcon('clipboard', 14)} ${t('Record Outreach Note', 'ဆက်သွယ်အကြံပြုမှု မှတ်တမ်းတင်မည်')}
            </button>
          </div>
        ` : ''}

        <!-- Held Stores List (BD §3.36 ③: Shop Name, Area, Status Badge, Limit) -->
        <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
          <div style="font-size:12.5px;font-weight:700;color:var(--color-on-surface-variant);text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <span style="display:flex;align-items:center;gap:6px;">${getIcon('store', 14)} ${t('Held Shops List', 'ပိုင်ဆိုင်ထားသော ဆိုင်စာရင်း')}</span>
            <span style="font-size:11.5px;font-weight:600;color:var(--color-primary);background:var(--color-surface-container-low);padding:2px 8px;border-radius:9999px;">
              ${ownerData.held_count} / ${ownerData.shop_limit} ${t('Shops', 'ဆိုင်')}
            </span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${ownerData.held_shops.map(s => `
              <div style="background:var(--color-bg);border:1px solid var(--color-surface-container);border-radius:8px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div style="min-width:140px;">
                  <div style="font-weight:700;font-size:14px;color:var(--color-on-surface);">${getShopName(s)}</div>
                  <div style="font-size:12px;color:var(--color-outline);margin-top:2px;">${getAreaLabel(s.area)}</div>
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  ${statusBadge(s.status)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Subscription & Plan (BD §3.36 ③) -->
        <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
            <div style="font-size:12.5px;font-weight:700;color:var(--color-on-surface-variant);text-transform:uppercase;display:flex;align-items:center;gap:6px;">
              ${getIcon('tag', 14)} ${t('Subscription &amp; Plan', 'စာချုပ်နှင့် အစီအစဉ်')}
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              ${subStatusBadge(curSubStatus, ownerData.is_awaiting_cancellation)}
            </div>
          </div>

          <!-- Status & Lifecycle Context Box -->
          <div style="background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:10px;padding:14px 16px;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <div style="flex:1;min-width:220px;">
                <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;color:var(--color-outline);text-transform:uppercase;margin-bottom:4px;">
                  ${t('Current Lifecycle State', 'လက်ရှိ စာချုပ်အခြေအနေ')}
                </div>
                <div style="font-size:14px;font-weight:700;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
                  ${curSubStatus === 'trial' ? `
                    <span style="color:var(--color-warning);">${getIcon('clock', 16)}</span>
                    ${t('Trial Evaluation (60 Days)', 'စမ်းသပ်အကဲဖြတ်ကာလ (၆၀ ရက်)')}
                  ` : curSubStatus === 'trial_ended' ? `
                    <span style="color:var(--color-error);">${getIcon('alertTriangle', 16)}</span>
                    ${t('Trial Ended (Consent Pending)', 'စမ်းသပ်ကာလကုန်ဆုံး (သဘောတူညီချက်စောင့်ဆိုင်း)')}
                  ` : curSubStatus === 'active' ? `
                    <span style="color:var(--color-secondary-container);">${getIcon('check', 16)}</span>
                    ${t('Active Paid Subscription', 'အသက်ဝင်နေသော အခပေးစာချုပ်')}
                  ` : curSubStatus === 'suspended' ? `
                    <span style="color:var(--color-warning);">${getIcon('alertCircle', 16)}</span>
                    ${t('Subscription Suspended', 'စာချုပ်ဆိုင်းငံ့ထားသည်')}
                  ` : `
                    <span style="color:var(--color-outline);">${getIcon('x', 16)}</span>
                    ${t('Cancelled / Terminated', 'ပယ်ဖျက်ပြီး / ရပ်စဲပြီး')}
                  `}
                </div>
                <div style="font-size:12px;color:var(--color-on-surface-variant);margin-top:4px;line-height:1.4;">
                  ${curSubStatus === 'trial' ? (
                    lang === 'mm'
                      ? `Standard အစီအစဉ် လုပ်ဆောင်ချက်များ အပြည့်ပါဝင်ပြီး ဘွတ်ကင်လက်ခံနေပါသည်။ စမ်းသပ်ကာလ ကုန်ဆုံးမည့်ရက်- <strong>${ownerData.trial_ends_on || '2026-09-02'}</strong>။`
                      : `Standard features enabled with live bookings. Trial ends on <strong>${ownerData.trial_ends_on || '2026-09-02'}</strong>.`
                  ) : curSubStatus === 'trial_ended' ? (
                    lang === 'mm'
                      ? `ရက် ၆၀ ပြည့်သဖြင့် စနစ်မှ (BAT-12) ဘွတ်ကင်လက်ခံမှု ခေတ္တရပ်ဆိုင်းထားပါသည်။ အခပေးသို့ ပြောင်းလဲရန် ပိုင်ရှင်၏ သဘောတူညီချက် လိုအပ်ပါသည်။`
                      : `60 days expired. Booking reception paused by system batch (BAT-12). Consent required to resume.`
                  ) : curSubStatus === 'active' ? (
                    ownerData.ended_on ? (
                      lang === 'mm'
                        ? `ပုံမှန်ဘွတ်ကင်များ လက်ခံနေပါသည်။ စာချုပ်ရပ်စဲရန် <strong>${ownerData.ended_on}</strong> တွင် လျာထားသတ်မှတ်ထားပါသည်။`
                        : `Normal booking reception active. Cancellation scheduled for <strong>${ownerData.ended_on}</strong>.`
                    ) : (
                      lang === 'mm'
                        ? `ပုံမှန် ဘွတ်ကင်လက်ခံမှုနှင့် လစဉ် အခကြေးငွေကောက်ခံမှု အသက်ဝင်နေပါသည်။`
                        : `Normal booking reception and monthly billing are active.`
                    )
                  ) : curSubStatus === 'suspended' ? (
                    lang === 'mm'
                      ? `Admin မှ အခကြေးငွေကောက်ခံမှုကို ခေတ္တရပ်ထားပါသည်။ ဆိုင်၏ လက်ရှိဘွတ်ကင်များကို မထိခိုက်ပါ။`
                      : `Billing temporarily paused by Admin. Shop maintains existing reservations.`
                  ) : (
                    lang === 'mm'
                      ? `စာချုပ် ရပ်စဲပြီးဖြစ်ပြီး ဆိုင်ခွဲများအားလုံးကို Closed အဖြစ် ပိတ်သိမ်းထားပါသည်။`
                      : `Subscription terminated. All held shops are marked closed.`
                  )}
                </div>
              </div>

              <!-- Contextual Action Buttons -->
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                ${(curSubStatus === 'trial' || curSubStatus === 'trial_ended') ? `
                  <button onclick="ScreenAD04.showTransitionToPaidModal('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 14px;border-radius:8px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:12.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(15,17,66,0.18);">
                    ${getIcon('trending', 14)} ${t('Transition to Paid', 'အခပေးသို့ ပြောင်းလဲမည်')}
                  </button>
                ` : ''}

                ${curSubStatus === 'active' ? `
                  ${!ownerData.ended_on ? `
                    <button onclick="ScreenAD04.showScheduleCancellationModal('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 12px;border-radius:8px;border:1px solid var(--color-error);background:transparent;color:var(--color-error);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                      ${getIcon('calendar', 13)} ${t('Schedule Cancellation', 'ပယ်ဖျက်ရန် စီစဉ်မည်')}
                    </button>
                    <button onclick="ScreenAD04.confirmSuspendBilling('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-warning);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                      ${getIcon('alertCircle', 13)} ${t('Suspend Billing', 'စာချုပ်ဆိုင်းငံ့မည်')}
                    </button>
                  ` : `
                    ${!ownerData.is_awaiting_cancellation ? `
                      <button onclick="ScreenAD04.confirmRevokeCancellation('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                        ${getIcon('x', 13)} ${t('Revoke Cancellation', 'ပယ်ဖျက်မှု အစီအစဉ် ရုပ်သိမ်းမည်')}
                      </button>
                    ` : ''}
                  `}
                ` : ''}

                ${curSubStatus === 'suspended' ? `
                  <button onclick="ScreenAD04.confirmResumeSubscription('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 14px;border-radius:8px;border:none;background:var(--color-primary);color:var(--color-surface);font-size:12.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                    ${getIcon('check', 14)} ${t('Resume Subscription', 'စာချုပ်ပြန်လည်စတင်မည်')}
                  </button>
                  ${!ownerData.ended_on ? `
                    <button onclick="ScreenAD04.showScheduleCancellationModal('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 12px;border-radius:8px;border:1px solid var(--color-error);background:transparent;color:var(--color-error);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                      ${getIcon('calendar', 13)} ${t('Schedule Cancellation', 'ပယ်ဖျက်ရန် စီစဉ်မည်')}
                    </button>
                  ` : `
                    ${!ownerData.is_awaiting_cancellation ? `
                      <button onclick="ScreenAD04.confirmRevokeCancellation('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface);font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                        ${getIcon('x', 13)} ${t('Revoke Cancellation', 'ပယ်ဖျက်မှု အစီအစဉ် ရုပ်သိမ်းမည်')}
                      </button>
                    ` : ''}
                  `}
                ` : ''}
              </div>
            </div>
          </div>

          <!-- Pending Cancellation Alert (when ended_on date has arrived/passed) -->
          ${ownerData.is_awaiting_cancellation ? `
            <div style="margin-top:10px;padding:12px 14px;background:var(--color-error-container);border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="display:flex;align-items:flex-start;gap:8px;flex:1;min-width:200px;">
                <span style="color:var(--color-error);flex-shrink:0;margin-top:2px;">${getIcon('alertTriangle', 18)}</span>
                <span style="font-size:12.5px;color:var(--color-error);line-height:1.45;">
                  ${lang === 'mm'
                    ? `<strong>ပယ်ဖျက်ရန် စောင့်ဆိုင်းနေသည်</strong>- စာချုပ်ရပ်စဲမည့်ရက် (${ownerData.ended_on}) ကျော်လွန်သွားပါပြီ။ Admin အနေဖြင့် စာချုပ်ဖျက်သိမ်းပြီး ဆိုင်များကို ပိတ်သိမ်းရန် လိုအပ်ပါသည်။`
                    : `<strong>Pending Cancellation</strong>: Scheduled date (${ownerData.ended_on}) has arrived. Admin confirmation required to terminate contract and close shops.`}
                </span>
              </div>
              <div style="display:flex;gap:8px;">
                <button onclick="ScreenAD04.confirmTerminateSubscription('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 14px;border-radius:6px;border:none;background:var(--color-error);color:var(--color-surface);font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;">
                  ${getIcon('alertTriangle', 13)} ${t('Confirm Cancellation', 'ဖျက်သိမ်းမှု အတည်ပြုမည်')}
                </button>
                <button onclick="ScreenAD04.confirmRevokeCancellation('${repShop.id}');" ${!isSystemAdmin ? 'disabled' : ''} style="padding:8px 10px;border-radius:6px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface);font-size:12px;font-weight:600;cursor:pointer;">
                  ${t('Revoke', 'ရုပ်သိမ်း')}
                </button>
              </div>
            </div>
          ` : ''}

          <!-- Contract Plan Tier Select (BD §3.36 ③: plan_id select - Only for Paid Contracts) -->
          ${(ownerData.plan === 'trial' || curSubStatus === 'trial' || curSubStatus === 'trial_ended') ? '' : `
            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--color-surface-container);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
                <label style="font-size:11.5px;font-weight:600;color:var(--color-outline);text-transform:uppercase;display:block;">
                  ${t('Contract Plan', 'စာချုပ်အစီအစဉ်')}
                </label>
                ${curSubStatus === 'cancelled' ? `
                  <span style="font-size:11.5px;font-weight:600;color:var(--color-error);display:inline-flex;align-items:center;gap:4px;">
                    ${getIcon('alertCircle', 12)} ${t('Contract Terminated • Plan switching disabled', 'စာချုပ်ရပ်စဲပြီး • အစီအစဉ် ပြောင်းလဲ၍မရပါ')}
                  </span>
                ` : `
                  <span style="font-size:11.5px;color:var(--color-outline);">${t('Takes effect on 1st of next month', 'နောက်လ ၁ ရက်နေ့မှ စတင်အသက်ဝင်မည်')}</span>
                `}
              </div>

              <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:12px;margin-top:8px;" class="form-row-responsive">
                <!-- Starter Plan Card (New Shop Registration reference style) -->
                <div ${curSubStatus !== 'cancelled' && ownerData.plan !== 'starter' ? `onclick="ScreenAD04.changePlan('${repShop.id}', 'starter')"` : ''}
                     style="position:relative;border-radius:10px;padding:14px;box-sizing:border-box;transition:all 0.2s ease;display:flex;flex-direction:column;justify-content:space-between;gap:8px;
                            ${curSubStatus === 'cancelled'
                              ? (ownerData.plan === 'starter'
                                  ? 'border:1px solid var(--color-outline-variant);background:var(--color-surface-container-low);opacity:0.85;cursor:not-allowed;'
                                  : 'border:1px dashed var(--color-outline-variant);background:var(--color-surface-container-lowest);opacity:0.45;cursor:not-allowed;')
                              : (ownerData.plan === 'starter'
                                  ? 'border:2px solid var(--color-primary);background:rgba(19,21,70,0.04);box-shadow:0 2px 8px rgba(19,21,70,0.06);cursor:default;'
                                  : 'border:1px solid var(--color-outline-variant);background:var(--color-surface);cursor:pointer;')}"
                     ${curSubStatus !== 'cancelled' && ownerData.plan !== 'starter' ? 'onmouseenter="this.style.borderColor=\'var(--color-primary)\';this.style.boxShadow=\'0 2px 8px rgba(19,21,70,0.06)\';" onmouseleave="this.style.borderColor=\'var(--color-outline-variant)\';this.style.boxShadow=\'none\';"' : ''}>
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                    <span style="font-weight:700;font-size:13px;font-family:'Outfit',sans-serif;color:${curSubStatus === 'cancelled' ? 'var(--color-outline)' : 'var(--color-info)'};display:inline-flex;align-items:center;gap:5px;">
                      ${getIcon('tag', 13)} ${t('Starter', 'အခြေခံအစီအစဉ်')}
                    </span>
                    ${curSubStatus === 'cancelled' ? `
                      ${ownerData.plan === 'starter' ? `
                        <span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:var(--color-surface-container-high);color:var(--color-outline);">
                          ${t('Terminated Tier', 'ရပ်စဲခဲ့သည့် အဆင့်')}
                        </span>
                      ` : `
                        <span style="width:18px;height:18px;border-radius:50%;border:1.5px dashed var(--color-outline-variant);background:transparent;display:flex;align-items:center;justify-content:center;flex-shrink:0;"></span>
                      `}
                    ` : `
                      <span style="width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;${ownerData.plan === 'starter' ? 'background:var(--color-primary);color:var(--color-surface);border:none;' : 'border:1.5px solid var(--color-outline-variant);background:transparent;'}">
                        ${ownerData.plan === 'starter' ? getIcon('check', 11) : ''}
                      </span>
                    `}
                  </div>
                  <div>
                    <div style="font-size:18px;font-weight:800;font-family:'Outfit',sans-serif;color:${curSubStatus === 'cancelled' ? 'var(--color-outline)' : 'var(--color-on-surface)'};">
                      30,000 <span style="font-size:11.5px;font-weight:500;color:var(--color-outline);">${t('MMK/mo', 'ကျပ်/လ')}</span>
                    </div>
                    <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:2px;">
                      ${t('75 Visits / mo • 1 Shop Max', '၁ လ ဘွတ်ကင် ၇၅ ခု • အများဆုံး ၁ ဆိုင်')}
                    </div>
                  </div>
                </div>

                <!-- Standard Plan Card (New Shop Registration reference style) -->
                <div ${curSubStatus !== 'cancelled' && ownerData.plan !== 'standard' ? `onclick="ScreenAD04.changePlan('${repShop.id}', 'standard')` : ''}"
                     style="position:relative;border-radius:10px;padding:14px;box-sizing:border-box;transition:all 0.2s ease;display:flex;flex-direction:column;justify-content:space-between;gap:8px;
                            ${curSubStatus === 'cancelled'
                              ? (ownerData.plan === 'standard'
                                  ? 'border:1px solid var(--color-outline-variant);background:var(--color-surface-container-low);opacity:0.85;cursor:not-allowed;'
                                  : 'border:1px dashed var(--color-outline-variant);background:var(--color-surface-container-lowest);opacity:0.45;cursor:not-allowed;')
                              : (ownerData.plan === 'standard'
                                  ? 'border:2px solid var(--color-primary);background:rgba(19,21,70,0.04);box-shadow:0 2px 8px rgba(19,21,70,0.06);cursor:default;'
                                  : 'border:1px solid var(--color-outline-variant);background:var(--color-surface);cursor:pointer;')}"
                     ${curSubStatus !== 'cancelled' && ownerData.plan !== 'standard' ? 'onmouseenter="this.style.borderColor=\'var(--color-primary)\';this.style.boxShadow=\'0 2px 8px rgba(19,21,70,0.06)\';" onmouseleave="this.style.borderColor=\'var(--color-outline-variant)\';this.style.boxShadow=\'none\';"' : ''}>
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
                    <span style="font-weight:700;font-size:13px;font-family:'Outfit',sans-serif;color:${curSubStatus === 'cancelled' ? 'var(--color-outline)' : 'var(--color-success)'};display:inline-flex;align-items:center;gap:5px;">
                      ${getIcon('zap', 13)} ${t('Standard', 'စံအစီအစဉ်')}
                    </span>
                    ${curSubStatus === 'cancelled' ? `
                      ${ownerData.plan === 'standard' ? `
                        <span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:var(--color-surface-container-high);color:var(--color-outline);">
                          ${t('Terminated Tier', 'ရပ်စဲခဲ့သည့် အဆင့်')}
                        </span>
                      ` : `
                        <span style="width:18px;height:18px;border-radius:50%;border:1.5px dashed var(--color-outline-variant);background:transparent;display:flex;align-items:center;justify-content:center;flex-shrink:0;"></span>
                      `}
                    ` : `
                      <span style="width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;${ownerData.plan === 'standard' ? 'background:var(--color-primary);color:var(--color-surface);border:none;' : 'border:1.5px solid var(--color-outline-variant);background:transparent;'}">
                        ${ownerData.plan === 'standard' ? getIcon('check', 11) : ''}
                      </span>
                    `}
                  </div>
                  <div>
                    <div style="font-size:18px;font-weight:800;font-family:'Outfit',sans-serif;color:${curSubStatus === 'cancelled' ? 'var(--color-outline)' : 'var(--color-on-surface)'};">
                      70,000 <span style="font-size:11.5px;font-weight:500;color:var(--color-outline);">${t('MMK/mo', 'ကျပ်/လ')}</span>
                    </div>
                    <div style="font-size:11.5px;color:var(--color-on-surface-variant);margin-top:2px;">
                      ${t('Unlimited Visits • Multi-shop', 'ဘွတ်ကင် အကန့်အသတ်မရှိ • ဆိုင်ခွဲများစွာ')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `}
          </div>

        <!-- Plan Period History (subscription_plan_periods) -->
        <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
          <div style="font-size:12.5px;font-weight:700;color:var(--color-on-surface-variant);text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;gap:6px;">
            ${getIcon('calendar', 14)} ${t('Plan Period History (subscription_plan_periods)', 'အစီအစဉ် သက်ရောက်ကာလ မှတ်တမ်း')}
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
              <thead>
                <tr style="background:var(--color-surface-container-low);color:var(--color-on-surface-variant);border-bottom:1px solid var(--color-outline-variant);">
                  <th style="padding:8px 10px;font-weight:600;">${t('Period Start', 'စတင်ရက်')}</th>
                  <th style="padding:8px 10px;font-weight:600;">${t('Period End', 'ပြီးဆုံးရက်')}</th>
                  <th style="padding:8px 10px;font-weight:600;">${t('Plan', 'အစီအစဉ်')}</th>
                  <th style="padding:8px 10px;font-weight:600;">${t('Status', 'အခြေအနေ')}</th>
                  <th style="padding:8px 10px;font-weight:600;">${t('Note', 'မှတ်ချက်')}</th>
                </tr>
              </thead>
              <tbody>
                ${(ownerData.subscription_plan_periods || []).map(pp => `
                  <tr style="border-bottom:1px solid var(--color-surface-container);">
                    <td style="padding:8px 10px;font-family:monospace;font-weight:600;">${pp.period_start || '—'}</td>
                    <td style="padding:8px 10px;font-family:monospace;">${pp.period_end || t('Ongoing', 'ဆက်လက်')}</td>
                    <td style="padding:8px 10px;font-weight:600;color:var(--color-primary);">${planLabel(pp.plan)}</td>
                    <td style="padding:8px 10px;">
                      ${pp.status === 'current'
                        ? renderBadge('success', 'check', t('Current', 'လက်ရှိ'))
                        : pp.status === 'scheduled'
                          ? renderBadge('info', 'calendar', t('Scheduled', 'ကြိုတင်'))
                          : renderBadge('neutral', 'clock', t('Past', 'ယခင်'))}
                    </td>
                    <td style="padding:8px 10px;color:var(--color-outline);">${pp.note || '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Bill Confirmation Preview Card (r262 UI 7) -->
        ${(() => {
          const usages = ownerData.subscription_usages || [];
          const finalizedList = usages.filter(u => u.is_finalized).sort((a, b) => (b.usage_month || '').localeCompare(a.usage_month || ''));
          const priorFinalized = finalizedList[0] || null;
          const spec = planSpecs[ownerData.plan] || planSpecs.trial;
          const isCancelled = curSubStatus === 'cancelled';
          const fixedBase = isCancelled ? 0 : (spec.base || 0);
          const extraShops = isCancelled ? 0 : Math.max(0, (ownerData.held_count || 1) - 1);
          const extraShopFee = extraShops * (spec.extraShop || 0);
          const priorOverage = priorFinalized ? (priorFinalized.excess_amount || 0) : 0;
          const subtotal = fixedBase + extraShopFee + priorOverage;
          const taxAmount = Math.round(subtotal * 0.05);
          const totalPayable = subtotal + taxAmount;
          return `
            <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                <div style="font-size:13px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
                  ${getIcon('fileText', 15)} ${t('Bill Confirmation Preview (Monthly Invoice)', 'Bill အတည်ပြုချက် အစမ်းကြည့်ရှုမှု')}
                </div>
                <span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:${isCancelled ? 'var(--color-error-container)' : 'var(--color-primary-container)'};color:${isCancelled ? 'var(--color-error)' : 'var(--color-primary)'};">
                  ${isCancelled ? t('Post-Cancellation (Base Fee: 0 MMK)', 'ရပ်စဲပြီးနောက်လ (ပုံသေကြေး 0 MMK)') : t('Active Billing Cycle', 'လက်ရှိ ငွေတောင်းခံမှု စက်ဝန်း')}
                </span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(150px, 1fr));gap:10px;background:var(--color-surface-container-low);border-radius:10px;padding:12px 14px;border:1px solid var(--color-outline-variant);">
                <div>
                  <div style="font-size:11px;color:var(--color-outline);font-weight:600;">${t('Current Fixed Base Fee', 'ဒီလ ပုံသေအခြေခံကြေး')}</div>
                  <div style="font-size:14px;font-weight:700;color:var(--color-on-surface);margin-top:2px;">${fmtMMK(fixedBase)}</div>
                </div>
                <div>
                  <div style="font-size:11px;color:var(--color-outline);font-weight:600;">${t(`Extra Shops (${extraShops})`, `အပိုဆိုင်ခွဲကြေး (${extraShops} ဆိုင်)`)}</div>
                  <div style="font-size:14px;font-weight:700;color:var(--color-on-surface);margin-top:2px;">${fmtMMK(extraShopFee)}</div>
                </div>
                <div>
                  <div style="font-size:11px;color:var(--color-outline);font-weight:600;">${t(`Prior Overage (${priorFinalized ? priorFinalized.usage_month : '—'})`, `အရင်လ ကျော်ကြေး (${priorFinalized ? priorFinalized.usage_month : '—'})`)}</div>
                  <div style="font-size:14px;font-weight:700;color:${priorOverage > 0 ? 'var(--color-warning)' : 'var(--color-on-surface)'};margin-top:2px;">${fmtMMK(priorOverage)}</div>
                </div>
                <div>
                  <div style="font-size:11px;color:var(--color-outline);font-weight:600;">${t('Commercial Tax (5%)', 'အခွန် (5%)')}</div>
                  <div style="font-size:14px;font-weight:700;color:var(--color-on-surface);margin-top:2px;">${fmtMMK(taxAmount)}</div>
                </div>
                <div>
                  <div style="font-size:11px;color:var(--color-primary);font-weight:700;">${t('Total Payable', 'စုစုပေါင်း ပေးသွင်းငွေ')}</div>
                  <div style="font-size:16px;font-weight:800;color:var(--color-primary);margin-top:2px;">${fmtMMK(totalPayable)}</div>
                </div>
              </div>
              <div style="font-size:11.5px;color:var(--color-outline);margin-top:8px;">
                ${t('Combines current-month fixed fee + extra-shop monthly fee (no proration) + prior month finalized overage + tax.', 'ဒီလ ပုံသေကြေး + အပိုဆိုင်ခွဲကြေး (လစဉ်အပြည့်) + အရင်လ အတည်ဖြစ်ပြီးသား ကျော်ကြေး + အခွန် ကို ပေါင်းစပ်ပြသထားပါသည်။')}
              </div>
            </div>
          `;
        })()}

        <!-- Pending Billing Review Queue (r262 UI 8: Late-Synced Visits & Deferred Start-Month) -->
        ${(() => {
          const reviews = pendingBillingReviews.filter(r => r.owner_id === ownerData.owner_id);
          return `
            <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                <div style="font-size:12.5px;font-weight:700;color:var(--color-on-surface-variant);text-transform:uppercase;display:flex;align-items:center;gap:6px;">
                  ${getIcon('alertCircle', 14)} ${t('Pending Billing Review Queue', 'ပြန်စစ်ရန် စောင့်ဆိုင်းနေသော ငွေတွက်ချက်မှုများ')}
                </div>
                <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:9999px;background:${reviews.length ? 'var(--color-warning-container)' : 'var(--color-surface-container-low)'};color:${reviews.length ? 'var(--color-warning)' : 'var(--color-outline)'};">
                  ${reviews.length ? `${reviews.length} ${t('Pending · Not Auto-Confirmed', 'ခု စောင့်ဆိုင်းဆဲ · အလိုအလျောက် အတည်မပြုပါ')}` : t('0 Pending', '၀ ခု')}
                </span>
              </div>
              ${reviews.length ? `
                <div style="overflow-x:auto;">
                  <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
                    <thead>
                      <tr style="background:var(--color-surface-container-low);color:var(--color-on-surface-variant);border-bottom:1px solid var(--color-outline-variant);">
                        <th style="padding:8px 10px;">${t('Month', 'လ')}</th>
                        <th style="padding:8px 10px;">${t('Category', 'အမျိုးအစား')}</th>
                        <th style="padding:8px 10px;">${t('Visits', 'လာရောက်မှု')}</th>
                        <th style="padding:8px 10px;">${t('Pending Amount', 'စောင့်ဆိုင်းငွေ')}</th>
                        <th style="padding:8px 10px;">${t('Reason', 'အကြောင်းပြချက်')}</th>
                        <th style="padding:8px 10px;">${t('Status', 'အခြေအနေ')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${reviews.map(rv => `
                        <tr style="border-bottom:1px solid var(--color-surface-container);">
                          <td style="padding:8px 10px;font-family:monospace;font-weight:600;">${rv.month}</td>
                          <td style="padding:8px 10px;font-weight:600;">${rv.type === 'late_synced_visit' ? t('Late-Synced Visit', 'နောက်ကျရောက် လာရောက်မှု') : t('Deferred Start-Month', 'စလ မဆုံးဖြတ်ရသေးငွေ')}</td>
                          <td style="padding:8px 10px;">${rv.visits}</td>
                          <td style="padding:8px 10px;font-weight:700;color:var(--color-warning);">${fmtMMK(rv.estimated_mmk)}</td>
                          <td style="padding:8px 10px;color:var(--color-on-surface-variant);">${rv.reason}</td>
                          <td style="padding:8px 10px;">${renderBadge('warning', 'clock', t('Pending Review', 'စစ်ဆေးရန်'))}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : `
                <div style="font-size:12px;color:var(--color-outline);padding:8px 2px;">
                  ${t('No late-synced visits or deferred start-month charges waiting for review.', 'ပြန်စစ်ရန် စောင့်ဆိုင်းနေသော နောက်ကျလာရောက်မှု သို့မဟုတ် စလငွေ မရှိပါ။')}
                </div>
              `}
            </div>
          `;
        })()}

        <!-- Monthly Usages & Billing History Table (BD §3.36 ③ DISP-016) -->
        <div style="background:var(--color-surface);border:1px solid var(--color-outline-variant);border-radius:12px;padding:16px;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid var(--color-outline-variant);flex-wrap:wrap;gap:8px;">
            <div style="font-size:13px;font-weight:700;font-family:'Outfit',sans-serif;color:var(--color-on-surface);display:flex;align-items:center;gap:6px;">
              ${getIcon('barChart', 15)} ${lang === 'mm' ? `လစဉ် ငွေတောင်းခံမှု အသေးစိတ် (${ownerData.subscription_usages.length} လ)` : `Monthly Billing Breakdown (${ownerData.subscription_usages.length} Months)`}
            </div>
            <button onclick="ScreenAD04.exportUsageCsv('${repShop.id}')" style="font-size:12px;font-weight:700;font-family:'Inter',sans-serif;background:var(--color-secondary-container);color:var(--color-primary);border:none;border-radius:8px;padding:6px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(170,244,87,0.35);">
              ${getIcon('download', 13)} ${t('Export Monthly Usages CSV', 'လစဉ်အသုံးပြုမှု CSV ထုတ်ယူမည်')}
            </button>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
              <thead>
                <tr style="background:var(--color-surface-container-low);color:var(--color-on-surface-variant);border-bottom:1px solid var(--color-outline-variant);">
                  <th style="padding:10px 10px;font-weight:600;">${t('Usage Month', 'အသုံးပြုသည့်လ')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Plan', 'အစီအစဉ်')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Shops', 'ဆိုင်အရေအတွက်')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Extra Shops', 'အပိုဆိုင်အရေအတွက်')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Visits / Quota', 'လာရောက်မှု / သတ်မှတ်နှုန်း')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Excess', 'ကျော်လွန်မှု')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Base (MMK)', 'အခြေခံကြေး')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Extra Shop Fee', 'ဆိုင်ခွဲအပိုကြေး')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Excess Fee', 'ကျော်လွန်ကြေး')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Total (Excl. Tax)', 'စုစုပေါင်း (အခွန်မပါ)')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Tax Rate', 'အခွန်နှုန်း')}</th>
                  <th style="padding:10px 10px;font-weight:600;">${t('Status', 'အခြေအနေ')}</th>
                </tr>
              </thead>
              <tbody>
                ${(ownerData.subscription_usages || []).map((u, idx) => {
                  const extraCount = Math.max(0, (u.shop_count || 1) - 1);
                  const isFinalMonth = Boolean((ownerData.ended_on && u.usage_month === ownerData.ended_on.slice(0, 7)) || (curSubStatus === 'cancelled' && idx === 0));
                  return `
                  <tr style="border-bottom:1px solid var(--color-surface-container);${isFinalMonth ? 'background:var(--color-error-container);' : ''}">
                    <td style="padding:10px 10px;font-family:monospace;font-weight:600;color:var(--color-on-surface);white-space:nowrap;">
                      ${u.usage_month}
                      ${isFinalMonth ? `<span style="margin-left:6px;font-size:10px;font-weight:700;padding:1px 6px;border-radius:9999px;background:var(--color-error);color:#fff;">${t('Final Month', 'နောက်ဆုံးလ')}</span>` : ''}
                    </td>
                    <td style="padding:10px 10px;">${planLabel(u.plan)}</td>
                    <td style="padding:10px 10px;">${u.shop_count}</td>
                    <td style="padding:10px 10px;" title="${t('Monthly billing per extra shop — no proration', 'အပိုဆိုင်တစ်ဆိုင်လျှင် လစဉ်အပြည့် (ရက်အချိုးကျ မတွက်ပါ)')}">${extraCount}</td>
                    <td style="padding:10px 10px;font-weight:600;">${u.completed_visits} / ${u.quota_visits !== null ? u.quota_visits : '∞'}</td>
                    <td style="padding:10px 10px;color:${u.excess_visits > 0 ? 'var(--color-warning)' : 'var(--color-outline)'};">${u.excess_visits > 0 ? '+' + u.excess_visits : '0'}</td>
                    <td style="padding:10px 10px;">${fmtMMK(u.base_amount)}</td>
                    <td style="padding:10px 10px;">${fmtMMK(u.extra_shop_fee || 0)}</td>
                    <td style="padding:10px 10px;">${fmtMMK(u.excess_amount || 0)}</td>
                    <td style="padding:10px 10px;font-weight:700;color:var(--color-primary);">${fmtMMK(u.total_amount)}</td>
                    <td style="padding:10px 10px;color:var(--color-outline);">${u.tax_rate || '5%'}</td>
                    <td style="padding:10px 10px;">
                      ${u.is_finalized
                        ? renderBadge('success', 'check', t('Finalized', 'အတည်ပြုပြီး'))
                        : renderBadge('warning', 'clock', t('Provisional', 'ယာယီတွက်ချက်မှု'))}
                    </td>
                  </tr>
                `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button onclick="ScreenAD04.closeOwnerContractDrawer()" style="padding:10px 22px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:13px;font-weight:600;cursor:pointer;">
            ${t('Close Drawer', 'ပိတ်မည်')}
          </button>
        </div>
      </div>`;
    document.body.appendChild(el);
  }

  function mkSel(handler, cur, opts, customId) {
    return Components.customSelect({
      id: customId || ('ad04-sel-' + Math.random().toString(36).substring(2, 7)),
      value: cur,
      options: opts.map(o => ({ value: o[0], label: o[1] })),
      onChange: `${handler}(value)`
    });
  }

  // ── View & Filter Handlers ─────────────────────────────────────
  function switchTopLevelView(v) {
    topLevelView = v;
    selectedShopId = '';
    render();
  }

  function updateShopResetBtn() {
    const container = document.getElementById('ad04-shop-reset-btn-container');
    if (!container) return;
    const hasActive = Boolean(
      searchQuery.trim() ||
      filterStatus !== 'all' ||
      filterPlan !== 'all' ||
      filterArea !== 'all'
    );
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    container.innerHTML = hasActive ? `
      <button type="button" class="ad04-action-btn" onclick="ScreenAD04.resetFilters()"
        style="height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:12px;font-weight:600;font-family:'Inter',sans-serif;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all 0.15s ease;"
        title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
        ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
      </button>
    ` : '';
  }

  function updateOwnerResetBtn() {
    const container = document.getElementById('ad04-owner-reset-btn-container');
    if (!container) return;
    const hasActive = Boolean(
      ownerSearchQuery.trim() ||
      ownerFilterStatus !== 'all'
    );
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    container.innerHTML = hasActive ? `
      <button type="button" class="ad04-action-btn" onclick="ScreenAD04.resetOwnerFilters()"
        style="height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--color-outline-variant);background:var(--color-surface);color:var(--color-on-surface-variant);font-size:12px;font-weight:600;font-family:'Inter',sans-serif;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all 0.15s ease;"
        title="${lang === 'mm' ? 'ရှာဖွေမှု အားလုံး ရှင်းလင်းမည်' : 'Clear all filters'}">
        ${getIcon('refresh', 13)} ${lang === 'mm' ? 'မူလအတိုင်းပြန်ထားမည်' : 'Reset'}
      </button>
    ` : '';
  }

  function setShopPage(p) {
    const list = getFiltered();
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (p < 1 || p > totalPages) return;
    currentShopPage = p;
    renderList();
  }

  function setOwnerPage(p) {
    const list = getFilteredOwners();
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (p < 1 || p > totalPages) return;
    currentOwnerPage = p;
    renderOwnerList();
  }

  function resetFilters() {
    searchQuery = '';
    filterStatus = 'all';
    filterPlan = 'all';
    filterArea = 'all';
    currentShopPage = 1;
    const lang = getLang();
    showToast('info', t('Filters Reset', 'စစ်ထုတ်ချက်များ ပြန်လည်သတ်မှတ်ပြီး'), lang === 'mm' ? 'ရှာဖွေမှုနှင့် စစ်ထုတ်ချက်များကို မူလအတိုင်း ပြန်ထားပါပြီ။' : 'Search filters restored to default.');
    render();
  }

  function resetOwnerFilters() {
    ownerSearchQuery = '';
    ownerFilterStatus = 'all';
    currentOwnerPage = 1;
    const lang = getLang();
    showToast('info', t('Filters Reset', 'စစ်ထုတ်ချက်များ ပြန်လည်သတ်မှတ်ပြီး'), lang === 'mm' ? 'ပိုင်ရှင်နှင့် စာချုပ် စစ်ထုတ်ချက်များကို မူလအတိုင်း ပြန်ထားပါပြီ။' : 'Owner & contract filters restored to default.');
    render();
  }

  function handleSearch(v)            { searchQuery = v;       currentShopPage = 1; updateShopResetBtn();  renderList(); }
  function handleFilterStatus(v)      { filterStatus = v;      currentShopPage = 1; updateShopResetBtn();  renderList(); }
  function handleFilterPlan(v)        { filterPlan = v;        currentShopPage = 1; updateShopResetBtn();  renderList(); }
  function handleFilterArea(v)        { filterArea = v;        currentShopPage = 1; updateShopResetBtn();  renderList(); }
  function handleOwnerSearch(v)       { ownerSearchQuery = v;  currentOwnerPage = 1; updateOwnerResetBtn(); renderOwnerList(); }
  function handleOwnerFilterStatus(v) { ownerFilterStatus = v; currentOwnerPage = 1; updateOwnerResetBtn(); renderOwnerList(); }

  // ── Floating State Dock Presets ────────────────────────────────
  let currentScenario = 'active_shops_overview';

  const demoStates = {
    title: 'AD-04 Shop Management',
    defaultTab: 'presets',
    currentState: () => currentScenario,
    actions: [
      {
        label: 'New Shop Onboarding',
        icon: 'store',
        primary: true,
        helpMm: 'ဆိုင်အသစ်စာရင်းသွင်းမည့် Onboarding Modal ဖွင့်ခြင်း',
        action: () => {
          showNewShopOnboardingModal();
        }
      },
      {
        label: () => `Role: ${(currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? 'Switch to Operator' : 'Switch to System Admin'}`,
        icon: 'userCheck',
        helpMm: 'အုပ်ချုပ်သူ အခန်းကဏ္ဍ (system_admin ↔ operator) အပြန်အလှန်ပြောင်းလဲခြင်း',
        action: () => {
          const targetRole = currentAdminRole === 'operator' ? 'system_admin' : 'operator';
          setAdminRole(targetRole);
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        label: 'Export Usages CSV',
        icon: 'download',
        helpMm: 'လစဉ် အသုံးပြုမှုဒေတာအားလုံးကို CSV ဖိုင်အဖြစ် ဒေါင်းလုဒ်ရယူခြင်း',
        action: () => {
          exportUsageCsv();
        }
      },
      {
        label: 'Reset Filters & View',
        icon: 'refresh',
        helpMm: 'ရှာဖွေမှုနှင့် စစ်ထုတ်မှုအားလုံးကို မူလအခြေအနေသို့ ပြန်လည်ထားရှိခြင်း',
        action: () => {
          searchQuery = '';
          filterStatus = 'all';
          filterPlan = 'all';
          filterArea = 'all';
          currentShopPage = 1;
          ownerSearchQuery = '';
          ownerFilterStatus = 'all';
          currentOwnerPage = 1;
          selectedShopId = '';
          currentScenario = 'active_shops_overview';
          const lang = getLang();
          showToast('info', t('Filters Reset', 'စစ်ထုတ်ချက်များ ပြန်လည်သတ်မှတ်ပြီး'), lang === 'mm' ? 'ရှာဖွေမှုနှင့် စစ်ထုတ်ချက်များကို မူလအတိုင်း ပြန်ထားပါပြီ။' : 'Search filters restored to default.');
          render();
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      }
    ],
    states: [
      {
        id: 'owner_portfolio_view',
        label: '[Owner Portfolio] Cross-Store Subscriptions Table',
        icon: 'users',
        helpMm: 'ပိုင်ရှင်အလိုက် ဆိုင်ခွဲများနှင့် စာချုပ်များအားလုံးကို ဇယားဖြင့် ကြည့်ရှုခြင်း',
        apply: () => {
          currentScenario = 'owner_portfolio_view';
          switchTopLevelView('owners');
          ownerFilterStatus = 'all';
          ownerSearchQuery = '';
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'trial_ended_contracts',
        label: '[Billing Priority] Trial-Ended Subscriptions (Consent Waiting)',
        icon: 'alertTriangle',
        helpMm: '၆၀ ရက် စမ်းသပ်ကာလ ကုန်ဆုံးပြီး အခပေးစာချုပ်သဘောတူညီချက် စောင့်ဆိုင်းနေသော ပိုင်ရှင်များ',
        apply: () => {
          currentScenario = 'trial_ended_contracts';
          switchTopLevelView('owners');
          ownerFilterStatus = 'trial_ended';
          ownerSearchQuery = '';
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'active_shops_overview',
        label: '[Shop Governance] Active Shops Portfolio',
        icon: 'store',
        helpMm: 'တက်ကြွစွာ ဖွင့်လှစ်ထားသော ဆိုင်များအားလုံးကို ကြည့်ရှုခြင်း',
        apply: () => {
          currentScenario = 'active_shops_overview';
          selectedShopId = '';
          searchQuery = '';
          filterPlan = 'all';
          filterArea = 'all';
          filterStatus = 'active';
          render();
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'multi_shop_owner',
        label: '[Multi-Shop] Owner with Multiple Restaurants',
        icon: 'users',
        helpMm: 'Ko Aung Myat ၏ ဆိုင်ခွဲများ (Glass Pavilion & Lounge) ကြည့်ရှုခြင်း',
        apply: () => {
          currentScenario = 'multi_shop_owner';
          selectShop('shop-001');
          switchTab('accounts');
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'upgrade_suggested_shop',
        label: '[Billing Priority] Upgrade Suggested (Starter >= 190)',
        icon: 'trending',
        helpMm: 'Starter သတ်မှတ်ချက်ကျော်လွန်၍ အဆင့်မြှင့်တင်ရန် အကြံပြုထားသော ဆိုင် (Owners & Contracts Drawer)',
        apply: () => {
          currentScenario = 'upgrade_suggested_shop';
          switchTopLevelView('owners');
          showOwnerContractDrawer('own-002');
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'suspended_portfolio',
        label: '[Compliance] Suspended Restaurants Queue',
        icon: 'alertTriangle',
        helpMm: 'စည်းကမ်းဖောက်ဖျက်မှုကြောင့် ရပ်ဆိုင်းထားသော ဆိုင်များ စာရင်း စစ်ထုတ်ခြင်း',
        apply: () => {
          currentScenario = 'suspended_portfolio';
          selectedShopId = '';
          searchQuery = '';
          filterPlan = 'all';
          filterArea = 'all';
          filterStatus = 'suspended';
          render();
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'subscription_usage',
        label: '[Quota & Billing] Monthly Usages Table',
        icon: 'creditCard',
        helpMm: 'လစဉ် Booking ပမာဏနှင့် အပိုကြေးတွက်ချက်မှု ဇယား (Owners & Contracts Drawer)',
        apply: () => {
          currentScenario = 'subscription_usage';
          switchTopLevelView('owners');
          showOwnerContractDrawer('own-001');
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'operator_role_mode',
        label: '[RBAC] Operator Read-Only Privilege Mode',
        icon: 'user',
        helpMm: 'operator ၏ လုပ်ပိုင်ခွင့်ကန့်သတ်ချက် (ဆိုင်ဖွင့်/ပိတ်/Plan ပြင်ဆင်ခွင့် မရှိ) စစ်ဆေးခြင်း',
        apply: () => {
          currentScenario = 'operator_role_mode';
          setAdminRole('operator');
          selectShop('shop-001');
          switchTab('info');
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      },
      {
        id: 'audit_timeline_view',
        label: '[Audit Log] 90-Day Operation Timeline & AD-07 Link',
        icon: 'clipboard',
        helpMm: 'လွန်ခဲ့သော ၉၀ ရက်အတွင်း လည်ပတ်မှုမှတ်တမ်းများနှင့် AD-07 ချိတ်ဆက်မှု ကြည့်ရှုခြင်း',
        apply: () => {
          currentScenario = 'audit_timeline_view';
          selectShop('shop-001');
          switchTab('audit');
          if (typeof StateDock !== 'undefined' && StateDock.refresh) StateDock.refresh();
        }
      }
    ],
    get presets() { return this.states; },
    renderDiagnostics: () => {
      const activeCount = shops.filter(s => s.status === 'active').length;
      const suspendedCount = shops.filter(s => s.status === 'suspended').length;
      const closedCount = shops.filter(s => s.status === 'closed').length;
      const suspendedAccounts = shops.reduce((n, s) => n + s.accounts.filter(a => a.status === 'suspended').length, 0);
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-04 Shop Management</strong></div>
          <div>Active Role: <strong>${currentAdminRole}</strong></div>
          <div>Total Registered Shops: <strong>${shops.length}</strong></div>
          <div>Status: <strong style="color:var(--color-secondary-container);">${activeCount} Active</strong> | <strong style="color:var(--color-warning);">${suspendedCount} Suspended</strong> | ${closedCount} Closed</div>
          <div>Suspended Accounts: <strong style="${suspendedAccounts > 0 ? 'color:var(--color-warning);' : 'color:var(--color-secondary-container);'}">${suspendedAccounts} Accounts</strong></div>
          <div>Current View: <strong>${selectedShopId ? `Detail (${selectedShopId} - Tab: ${activeTab})` : `List (${filterStatus} / ${filterPlan})`}</strong></div>
          <div>Invariant: <strong>BD §3.36 (Shop Governance & Multi-tenant)</strong></div>
        </div>
      `;
    }
  };

  return {
    render, selectShop, backToList, switchTab, switchTopLevelView,
    setAdminRole, showRoleRestrictionToast,
    suspendAccount, activateAccount,
    lockAccount: suspendAccount, unlockAccount: activateAccount,
    resetPassword, forceLogoutAcc,
    changeStatus, changePlan, updateSubscriptionStatus, updateEndedOn,
    startReception, returnToPrep, resumeReception, showClosureModal, showContactCasesModal, exportUnnotifiedGuestsCsv,
    sendOwner2FAReset, sendStaff2FAReset, showTransitionToPaidModal, showScheduleCancellationModal, recomputeCancelMonthEnd,
    showConfirmDialog, confirmSuspendBilling, confirmResumeSubscription, confirmRevokeCancellation, confirmTerminateSubscription,
    toggleStaffActionMenu, closeStaffActionMenu,
    showSlugEditModal, showOwnerTransferModal, recordUpgradeProposal,
    copyShopLink,
    showNewShopOnboardingModal, submitOnboarding, onboardingPlanChange, updateSlugCandidate, geocodeAddress,
    exportUsageCsv, exportAllUsagesCsv,
    showOwnerContractDrawer, closeOwnerContractDrawer, refreshViews,
    handleSearch, handleFilterStatus, handleFilterPlan, handleFilterArea,
    handleOwnerSearch, handleOwnerFilterStatus,
    setShopPage, setOwnerPage,
    resetFilters, resetOwnerFilters,
    demoStates
  };
})();

window.ScreenAD04 = ScreenAD04;
window.ScreenAD17 = ScreenAD04;
window.ScreenAD04DemoStates = ScreenAD04.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-04', ScreenAD04.demoStates);
  StateDock.register('/admin/shop-management', ScreenAD04.demoStates);
}
