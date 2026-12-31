/* EzBookNow Shared Mock Data (in-memory demo fixtures for standalone Admin Console) */
const MockData = (() => {
  function formatMMK(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString('en-US') + ' MMK';
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toISOString().slice(0, 10);
  }

  function timeAgo(iso) {
    if (!iso) return '—';
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return String(iso);
    const diff = Math.max(0, Date.now() - t);
    const min = Math.floor(diff / 60000);
    if (min < 1) return 'Just now';
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const days = Math.floor(hr / 24);
    return `${days}d ago`;
  }

  const areas = [
    { id: 'area-01', code: 'YGN-BAHAN', name: 'Bahan', name_mm: 'ဗဟန်း', region: 'Yangon', zone: 'YGN', sort_order: 1, is_active: true, is_deleted: false, active_shop_count: 14, lat: 16.8176, lng: 96.1561, effective_from: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-07-01' },
    { id: 'area-02', code: 'YGN-KAMAYUT', name: 'Kamayut', name_mm: 'ကမာရွတ်', region: 'Yangon', zone: 'YGN', sort_order: 2, is_active: true, is_deleted: false, active_shop_count: 11, lat: 16.8266, lng: 96.1292, effective_from: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-07-01' },
    { id: 'area-03', code: 'YGN-SANCHAUNG', name: 'Sanchaung', name_mm: 'စမ်းချောင်း', region: 'Yangon', zone: 'YGN', sort_order: 3, is_active: true, is_deleted: false, active_shop_count: 9, lat: 16.8053, lng: 96.1369, effective_from: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-07-01' },
    { id: 'area-04', code: 'YGN-MAYANGONE', name: 'Mayangone', name_mm: 'မရမ်းကုန်း', region: 'Yangon', zone: 'YGN', sort_order: 4, is_active: true, is_deleted: false, active_shop_count: 7, lat: 16.8661, lng: 96.1394, effective_from: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-07-01' },
    { id: 'area-05', code: 'MDY-CHANAYE', name: 'Chanayethazan', name_mm: 'ချမ်းအေးသာဇံ', region: 'Mandalay', zone: 'MDY', sort_order: 5, is_active: true, is_deleted: false, active_shop_count: 8, lat: 21.9769, lng: 96.0869, effective_from: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-07-01' },
    { id: 'area-06', code: 'MDY-MAHAAUNG', name: 'Maha Aungmye', name_mm: 'မဟာအောင်မြေ', region: 'Mandalay', zone: 'MDY', sort_order: 6, is_active: true, is_deleted: false, active_shop_count: 5, lat: 21.9588, lng: 96.0891, effective_from: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-07-01' },
  ];

  const plans = [
    { id: 'plan-trial', code: 'trial', name: 'Trial', name_mm: 'အစမ်းသုံး အစီအစဉ်', price_mmk: 0, monthly_reservation_quota: null, overage_price_mmk: 0, shop_limit: 1, additional_shop_price_mmk: 0, max_staff: 3, max_menus: 30, is_trial: true, trial_days: 60, sort_order: 1, is_active: true, is_deleted: false, features: { online_booking: true, manual_booking: true, basic_dashboard: true }, created_at: '2026-01-01', updated_at: '2026-10-18' },
    { id: 'plan-starter', code: 'starter', name: 'Starter', name_mm: 'Starter အစီအစဉ်', price_mmk: 30000, monthly_reservation_quota: 75, overage_price_mmk: 350, shop_limit: 1, additional_shop_price_mmk: 30000, max_staff: 5, max_menus: 50, is_trial: false, trial_days: 0, sort_order: 2, is_active: true, is_deleted: false, features: { online_booking: true, manual_booking: true, basic_dashboard: true, coupons: true }, created_at: '2026-01-01', updated_at: '2026-10-18' },
    { id: 'plan-standard', code: 'standard', name: 'Standard', name_mm: 'Standard အစီအစဉ်', price_mmk: 70000, monthly_reservation_quota: null, overage_price_mmk: 0, shop_limit: 2, additional_shop_price_mmk: 50000, max_staff: null, max_menus: 150, is_trial: false, trial_days: 0, sort_order: 3, is_active: true, is_deleted: false, features: { online_booking: true, manual_booking: true, basic_dashboard: true, coupons: true, analytics: true, reviews: true, crm: true }, created_at: '2026-01-01', updated_at: '2026-10-18' },
  ];

  const planRates = [
    { id: 'pr-001', plan_code: 'trial', effective_from: '2026-01-01', price_mmk: 0, additional_shop_price_mmk: 0, monthly_reservation_quota: null, overage_price_mmk: 0, reason: 'Initial 2026 trial tier configuration', created_by: 'Ko Aung (System Admin)', created_at: '2026-01-01' },
    { id: 'pr-002', plan_code: 'starter', effective_from: '2026-01-01', price_mmk: 30000, additional_shop_price_mmk: 30000, monthly_reservation_quota: 75, overage_price_mmk: 350, reason: 'Initial 2026 Starter tier pricing (75 visits/mo)', created_by: 'Ko Aung (System Admin)', created_at: '2026-01-01' },
    { id: 'pr-003', plan_code: 'standard', effective_from: '2026-01-01', price_mmk: 70000, additional_shop_price_mmk: 50000, monthly_reservation_quota: null, overage_price_mmk: 0, reason: 'Initial 2026 Standard tier pricing', created_by: 'Ko Aung (System Admin)', created_at: '2026-01-01' },
    { id: 'pr-004', plan_code: 'starter', effective_from: '2027-02-01', price_mmk: 35000, additional_shop_price_mmk: 35000, monthly_reservation_quota: 75, overage_price_mmk: 400, reason: 'Scheduled Q1 2027 Starter monthly rate adjustment', created_by: 'Ko Aung (System Admin)', created_at: '2026-12-19' },
  ];

  const billingSettings = [
    { id: 'bill-001', effective_from: '2026-01-01', auto_complete_days: 7, invoice_day: 8, payment_due_day: 22, reminder_after_days: 7, suspend_after_days: 14, plan_change_deadline_day: 25, upgrade_suggest_avg_visits: 190, upgrade_suggest_months: 3, tax_rate_pct: 5.0, change_reason: 'Standard 2026 SaaS platform initial billing policy and dunning cycle', created_by: 'Ko Aung (Super Admin)', created_at: '2026-01-01', updated_at: '2026-01-01' },
    { id: 'bill-002', effective_from: '2026-11-01', auto_complete_days: 7, invoice_day: 8, payment_due_day: 22, reminder_after_days: 7, suspend_after_days: 14, plan_change_deadline_day: 25, upgrade_suggest_avg_visits: 190, upgrade_suggest_months: 3, tax_rate_pct: 5.0, change_reason: 'Scheduled review for Q4 billing cycle alignment', created_by: 'Ko Aung (Super Admin)', created_at: '2026-07-10', updated_at: '2026-07-10' },
  ];

  const restaurants = [
    { id: 'shop-001', name: 'The Glass Pavilion', area: 'Bahan', region: 'Yangon', status: 'active', plan: 'Standard', lat: 16.8195, lng: 96.1545, owner_id: 'own-01', rating: 4.8, total_bookings: 420 },
    { id: 'shop-002', name: 'Golden Mandalay', area: 'Chanayethazan', region: 'Mandalay', status: 'active', plan: 'Starter', lat: 21.9781, lng: 96.0882, owner_id: 'own-02', rating: 4.5, total_bookings: 198 },
    { id: 'shop-003', name: 'Sakura Garden', area: 'Kamayut', region: 'Yangon', status: 'active', plan: 'Enterprise', lat: 16.8279, lng: 96.1310, owner_id: 'own-03', rating: 4.9, total_bookings: 612 },
    { id: 'shop-004', name: 'Spice Route', area: 'Sanchaung', region: 'Yangon', status: 'suspended', plan: 'Starter', lat: 16.8065, lng: 96.1380, owner_id: 'own-04', rating: 4.2, total_bookings: 85 },
    { id: 'shop-005', name: 'Inya Breeze Bistro', area: 'Mayangone', region: 'Yangon', status: 'active', plan: 'Standard', lat: 16.8630, lng: 96.1412, owner_id: 'own-05', rating: 4.7, total_bookings: 304 },
    { id: 'shop-006', name: 'Mandalay Tea House', area: 'Maha Aungmye', region: 'Mandalay', status: 'active', plan: 'Standard', lat: 21.9598, lng: 96.0910, owner_id: 'own-06', rating: 4.6, total_bookings: 245 },
  ];

  const adminUsers = [
    { id: 'usr-1', name: 'Kyaw Zeya', email: 'alex@example.com', phone: '+95 9 123 456 789', status: 'active', registeredAt: '2026-01-15', lastLogin: '2026-07-15T08:30:00', auth_provider: 'email', no_show_count: 0, active_bookings: 2 },
    { id: 'usr-2', name: 'May Thet Hnin', email: 'maythet@gmail.com', phone: '+95 9 234 567 890', status: 'active', registeredAt: '2026-02-20', lastLogin: '2026-07-14T19:00:00', auth_provider: 'google', no_show_count: 1, active_bookings: 1 },
    { id: 'usr-3', name: 'Ko Zaw', email: 'kozaw@outlook.com', phone: '+95 9 345 678 901', status: 'suspended', registeredAt: '2026-03-10', lastLogin: '2026-06-01T12:00:00', auth_provider: 'email', no_show_count: 5, active_bookings: 0, suspend_reason: 'Frequent no-shows' },
    { id: 'usr-4', name: 'Su Su Lwin', email: 'susu@yahoo.com', phone: '+95 9 456 789 012', status: 'active', registeredAt: '2026-04-05', lastLogin: '2026-07-15T07:45:00', auth_provider: 'facebook', no_show_count: 0, active_bookings: 3 },
    { id: 'usr-5', name: 'Thiha Aung', email: 'thiha@gmail.com', phone: '+95 9 567 890 123', status: 'active', registeredAt: '2026-05-12', lastLogin: '2026-07-13T22:15:00', auth_provider: 'email', no_show_count: 2, active_bookings: 1 },
    { id: 'usr-6', name: 'Nandar Htay', email: 'nandar@outlook.com', phone: '+95 9 678 901 234', status: 'active', registeredAt: '2026-06-01', lastLogin: '2026-07-15T10:00:00', auth_provider: 'google', no_show_count: 0, active_bookings: 0 },
  ];

  const batchRuns = [
    { id: 9941, job_id: 'BAT-09', job_name: 'Nightly DB Backup Job', status: 'failed', started_at: '2026-07-21T02:00:00+06:30', error_msg: 'Primary Vault Timeout' },
    { id: 9940, job_id: 'BAT-12', job_name: 'Monthly Booking Aggregation', status: 'completed', started_at: '2026-07-01T06:00:00+06:30', finished_at: '2026-07-01T06:04:12+06:30' },
  ];

  const adminNotifications = [
    { id: 'ntf-01', type: 'batch_failed', severity: 'critical', status: 'open', summary: 'BAT-09 Nightly DB Backup Job failed (Primary Vault Timeout).', summary_mm: 'BAT-09 ညစဉ် DB အရန်သိမ်းဆည်းမှု ကျရှုံးခဲ့သည်။', created_at: '2026-07-21T02:05:00+06:30', mail_status: 'sent', mail_template: 'MAIL-SYS-01', target_url: '/admin/audit-log' },
    { id: 'ntf-02', type: 'trial_ending', severity: 'warning', status: 'open', summary: 'Golden Mandalay trial expires in 5 days — suggest Standard plan.', summary_mm: 'Golden Mandalay စမ်းသပ်ကာလ ၅ ရက်အတွင်း ပြီးဆုံးမည်။', shop_id: 'shop-002', created_at: '2026-07-20T09:30:00+06:30', mail_status: 'sent', mail_template: 'MAIL-BIL-02', target_url: '/admin/shop-management' },
    { id: 'ntf-03', type: 'shop_setup_stalled', severity: 'info', status: 'open', summary: 'Spice Route has not updated operating hours for 14 days.', summary_mm: 'Spice Route သည် ဆိုင်ဖွင့်ချိန် မပြင်ဆင်ရသေးသည်မှာ ၁၄ ရက်ရှိပြီ။', shop_id: 'shop-004', created_at: '2026-07-19T14:20:00+06:30', mail_status: 'pending', target_url: '/admin/shop-management' },
    { id: 'ntf-04', type: 'usage_finalized', severity: 'info', status: 'resolved', summary: 'June 2026 monthly reservation usage finalized across 54 active shops.', resolved_at: '2026-07-15T10:00:00+06:30', resolved_by: 'Ko Aung', created_at: '2026-07-08T08:00:00+06:30', mail_status: 'sent', target_url: '/admin/reports' },
  ];

  const auditLogs = [
    { id: 'LOG-1001', timestamp: '2026-07-21T10:15:00+06:30', created_at: '2026-07-21T10:15:00+06:30', actor_type: 'admin', actor_id: 'adm-001', actor_name: 'Ko Aung', operator: 'Ko Aung', action: 'approve_shop_application', category: 'SHOPS', severity: 'info', target_type: 'shop', target: 'shop-001', target_name: 'The Glass Pavilion', shop_id: 'shop-001', shop_name: 'The Glass Pavilion', ip_address: '103.25.12.84', type: 'shop' },
    { id: 'LOG-1002', timestamp: '2026-07-21T09:42:00+06:30', created_at: '2026-07-21T09:42:00+06:30', actor_type: 'admin', actor_id: 'adm-002', actor_name: 'Kyaw Kyaw', operator: 'Kyaw Kyaw', action: 'suspend_user', category: 'SECURITY', severity: 'warning', target_type: 'user', target: 'usr-3', target_name: 'Ko Zaw', subject_user_id: 'usr-3', subject_user_name: 'Ko Zaw', ip_address: '103.25.12.90', type: 'user' },
    { id: 'LOG-1003', timestamp: '2026-07-21T02:05:00+06:30', created_at: '2026-07-21T02:05:00+06:30', actor_type: 'system', actor_id: 'sys-bat', actor_name: 'BAT-09 Scheduler', operator: 'System', action: 'batch_job_failed', category: 'EMERGENCY', severity: 'critical', target_type: 'batch', target: 'BAT-09', target_name: 'Nightly DB Backup Job', ip_address: '127.0.0.1', type: 'system' },
    { id: 'LOG-1004', timestamp: '2026-07-20T16:12:00+06:30', created_at: '2026-07-20T16:12:00+06:30', actor_type: 'admin', actor_id: 'adm-001', actor_name: 'Ko Aung', operator: 'Ko Aung', action: 'update_billing_settings', category: 'SYSTEM', severity: 'info', target_type: 'billing', target: 'bill-002', target_name: 'Q4 Billing Policy', ip_address: '103.25.12.84', type: 'system' },
    { id: 'LOG-1005', timestamp: '2026-07-19T11:30:00+06:30', created_at: '2026-07-19T11:30:00+06:30', actor_type: 'admin', actor_id: 'adm-001', actor_name: 'Ko Aung', operator: 'Ko Aung', action: 'publish_announcement', category: 'EMERGENCY', severity: 'warning', target_type: 'announcement', target: 'ann-01', target_name: 'Scheduled Maintenance Notice', ip_address: '103.25.12.84', type: 'system' },
  ];

  const shopApplications = [
    { id: 'app-2026-01', refCode: 'APP-2026-001', shopName: 'Blue Mountain Coffee', shopName_mm: 'ဘလူးမောင်တိန် ကော်ဖီ', applicant: 'Ma Thin', email: 'thin@bluemountain.mm', phone: '+95 9 451 223 119', area: 'Bahan', status: 'pending', submittedAt: '2026-07-18', emailVerified: true, description: 'Specialty coffee roastery and brunch bistro in Bahan Township.' },
    { id: 'app-2026-02', refCode: 'APP-2026-002', shopName: 'Riverfront Kitchen', shopName_mm: 'မြစ်ကမ်းဘေး မီးဖိုချောင်', applicant: 'U Min Thu', email: 'minthu@riverfront.mm', phone: '+95 9 778 901 224', area: 'Sanchaung', status: 'pending', submittedAt: '2026-07-19', emailVerified: true, description: 'Contemporary Myanmar fusion dining overlooking the river.' },
    { id: 'app-2026-03', refCode: 'APP-2026-003', shopName: 'Jade Garden Dim Sum', shopName_mm: 'ကျောက်စိမ်းဥယျာဉ် ဒင်ဆမ်း', applicant: 'Daw Aye Myat', email: 'ayemyat@jadegarden.mm', phone: '+95 9 250 112 344', area: 'Chanayethazan', status: 'approved', submittedAt: '2026-07-12', emailVerified: true, description: 'Traditional Cantonese dim sum house in central Mandalay.' },
  ];

  const coupons = [
    { id: 'cpn-01', code: 'EZWELCOME15', name: 'New Diner Welcome', type: 'percentage', value: 15, minOrder: 20000, validUntil: '2026-12-31', claimed: false },
    { id: 'cpn-02', code: 'YGNFEAST5K', name: 'Yangon Weekend Feast', type: 'fixed', value: 5000, minOrder: 35000, validUntil: '2026-09-30', claimed: false },
    { id: 'cpn-03', code: 'MDYLAUNCH', name: 'Mandalay Partner Promo', type: 'percentage', value: 10, minOrder: 15000, validUntil: '2026-06-30', claimed: true },
  ];

  const refunds = [
    { id: 'REF-2026-011', reservationId: 'RES-88412', shopName: 'The Glass Pavilion', userName: 'Kyaw Zeya', amount: 30000, status: 'requested', requestedAt: '2026-07-20' },
    { id: 'REF-2026-010', reservationId: 'RES-88309', shopName: 'Sakura Garden', userName: 'May Thet Hnin', amount: 45000, status: 'completed', requestedAt: '2026-07-17' },
    { id: 'REF-2026-009', reservationId: 'RES-88240', shopName: 'Golden Mandalay', userName: 'Thiha Aung', amount: 15000, status: 'requested', requestedAt: '2026-07-19' },
  ];

  const announcements = [
    { id: 'ann-01', title: 'Scheduled Maintenance — July 28', title_mm: 'စနစ်ပြုပြင်ထိန်းသိမ်းမှု — ဇူလိုင် ၂၈', body: 'Brief read-only window between 02:00 and 02:30 MMT for database indexing.', body_mm: 'ဇူလိုင် ၂၈ နံနက် ၀၂:၀၀ မှ ၀၂:၃၀ အထိ စနစ်အဆင့်မြှင့်တင်မှု ပြုလုပ်ပါမည်။', audience: 'all', severity: 'INFO', is_published: true, published_at: '2026-07-20T09:00:00+06:30' },
    { id: 'ann-02', title: 'Updated Q3 Invoice Schedule', title_mm: 'Q3 ငွေတောင်းခံလွှာ အချိန်ဇယားသစ်', body: 'Monthly invoices are now issued on the 8th of each month with payment due on the 22nd.', body_mm: 'လစဉ်ငွေတောင်းခံလွှာများကို လစဉ် ၈ ရက်နေ့တွင် ထုတ်ပြန်ပါမည်။', audience: 'shops', severity: 'INFO', is_published: true, published_at: '2026-07-12T10:30:00+06:30' },
  ];

  const reservations = [
    { id: 'RES-88412', shop_id: 'shop-001', user_id: 'usr-1', status: 'confirmed', party_size: 4, date: '2026-07-22' },
    { id: 'RES-88413', shop_id: 'shop-003', user_id: 'usr-2', status: 'confirmed', party_size: 2, date: '2026-07-22' },
    { id: 'RES-88414', shop_id: 'shop-002', user_id: 'usr-4', status: 'completed', party_size: 6, date: '2026-07-20' },
  ];

  const shopReservations = [...reservations];

  const platformMetrics = {
    totalBookings: 1842,
    activeShops: 54,
    totalUsers: 4820,
    monthlyRevenueMMK: 14850000,
    avgConfirmationRate: 94.2,
    noShowRate: 2.8,
  };

  return {
    areas,
    plans,
    planRates,
    billingSettings,
    restaurants,
    adminUsers,
    batchRuns,
    adminNotifications,
    auditLogs,
    operation_logs: auditLogs,
    shopApplications,
    coupons,
    refunds,
    announcements,
    reservations,
    shopReservations,
    platformMetrics,
    formatMMK,
    formatDate,
    timeAgo,
  };
})();
window.MockData = MockData;
