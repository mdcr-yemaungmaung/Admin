/* EzBookNow Shared I18n Module — EN / MM / JA */
const I18n = (() => {
  const STORAGE_KEY = 'eza_lang';
  let currentLang = 'en';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'mm' || saved === 'ja') currentLang = saved;
  } catch (_) {}

  const EN = {
    // Navigation & sidebar
    sidebar_dashboard: 'Dashboard',
    sidebar_shop_approvals: 'Shop Approvals',
    sidebar_shops: 'Shop Management',
    sidebar_operators: 'Operator Accounts',
    sidebar_users: 'User Management',
    sidebar_master: 'Master Data',
    sidebar_audit_log: 'Audit Logs',
    sidebar_coupons: 'System Coupons',
    sidebar_billing_plans: 'Billing & Plans',
    sidebar_announcements: 'Announcements',
    sidebar_refunds: 'Refund Management',
    sidebar_invoices: 'Invoices',
    sidebar_ranking: 'Ranking Settings',
    sidebar_access_analytics: 'Access Analytics',
    sidebar_points: 'Points & Membership',
    reservation_reports: 'Booking Reports',

    // Common actions & labels
    actions: 'Actions',
    add_new: 'Add New',
    back: 'Back',
    cancel: 'Cancel',
    close: 'Close',
    code: 'Code',
    code_immutable_hint: 'Code cannot be changed after creation.',
    confirm: 'Confirm',
    continue_btn: 'Continue',
    create: 'Create',
    created_at: 'Created At',
    delete: 'Delete',
    drag_to_reorder: 'Drag to reorder',
    edit: 'Edit',
    email_address: 'Email Address',
    error: 'Error',
    features: 'Features',
    is_active: 'Active',
    max_menus: 'Max Menus',
    max_staff_label: 'Max Staff',
    monthly_price: 'Monthly Price',
    name_en: 'Name (EN)',
    name_mm: 'Name (MM)',
    password_label: 'Password',
    price_usd: 'Price (USD)',
    region: 'Region',
    save: 'Save',
    sort_order: 'Sort Order',
    target_audience: 'Target Audience',
    updated_at: 'Updated At',
    valid_until: 'Valid Until',
    msg_empty_logs: 'No logs found.',
    msg_empty_queue: 'No pending items in queue.',
    activate_confirm_title: 'Confirm Activation',
    activate_confirm_msg: 'Are you sure you want to activate this item?',
    deactivate_confirm_title: 'Confirm Deactivation',
    deactivate_confirm_msg: 'Are you sure you want to deactivate this item?',

    // AD-01 Dashboard
    ad01_title: 'Management Dashboard',
    ad01_subtitle: 'Platform operations, pending actions, regional distribution, and system health.',
    ad01_all_zones: 'All Zones',
    ad01_yangon: 'Yangon',
    ad01_mandalay: 'Mandalay',
    ad01_zone_filtered: 'Zone Filtered',
    ad01_zone_displaying: 'Displaying metrics for {zone}.',
    ad01_diag_checked_at: 'Last checked at {time}',
    ad01_diag_services_ok: 'All core platform services are operational.',
    ad01_resolved_by_at: 'Resolved by {by} at {at}',
    ad01_show_less: 'Show Less',
    ad01_show_more: 'Show {n} More',

    // AD-02 Login / Auth
    admin_login_title: 'Admin Console Sign In',
    admin_2fa_title: 'Two-Factor Verification',
    admin_2fa_subtitle: 'Enter the 6-digit code from your authenticator app.',
    btn_sign_in_portal: 'Sign In to Console',
    auth_access_granted_title: 'Access Granted',
    auth_access_granted_desc: 'Welcome back to EzBookNow Admin Console.',
    auth_account_locked: 'Account temporarily locked due to repeated failed attempts.',
    auth_account_locked_title: 'Account Locked',
    auth_account_locked_lifted_title: 'Lock Lifted',
    auth_account_locked_lifted_desc: 'Account lock has been cleared.',
    auth_account_suspended: 'This administrator account is currently suspended.',
    auth_email_invalid: 'Please enter a valid email address.',
    auth_email_required: 'Email address is required.',
    auth_invalid_credentials: 'Invalid email or password.',
    auth_ip_not_allowed: 'Access denied: IP {ip} is not on the administrator allowlist.',
    auth_mfa_invalid: 'Invalid verification code.',
    auth_mfa_required: 'Verification code is required.',
    auth_password_criteria: 'Password must be at least 8 characters.',
    auth_password_required: 'Password is required.',
    auth_rate_limited: 'Too many requests. Please wait before trying again.',
    auth_rate_limit_lifted_title: 'Rate Limit Cleared',
    auth_rate_limit_lifted_desc: 'You may attempt to sign in again.',
    auth_recovery_invalid: 'Invalid recovery code.',
    auth_recovery_required: 'Recovery code is required.',
    auth_recovery_subtitle: 'Enter one of your single-use recovery codes.',
    auth_totp_incomplete: 'Please enter all 6 digits.',
    auth_totp_rereg_success_title: '2FA Reset Complete',
    auth_totp_rereg_success_desc: 'Your authenticator app has been registered.',
    auth_validation_failed_title: 'Validation Failed',
    auth_validation_failed_desc: 'Please check the highlighted fields.',
    recovery_code_label: 'Recovery Code',
    recovery_code_placeholder: 'XXXX-XXXX',
    recovery_codes_regenerated: 'New recovery codes generated.',
    six_digits_required: '6 digits required',
    totp_code_label: 'Authenticator Code',
    totp_re_reg_cta: 'Re-register Authenticator',
    totp_re_reg_desc: 'Scan the QR code below with your authenticator app.',
    totp_re_reg_title: 'Set Up Two-Factor Authentication',
    use_recovery_code_link: 'Use a recovery code instead',
    use_totp_code_link: 'Use authenticator app code',

    // AD-03 Operators
    operator_mgmt_title: 'Operator Account Management',
    operator_mgmt_subtitle: 'Manage system administrators, operators, IP allowlists, and 2FA status.',
    operator_2fa_all_enabled: 'All Enabled',
    operator_2fa_pending_count: '{n} Pending',
    operator_action_menu: 'Actions',
    operator_btn_activate: 'Activate',
    operator_btn_change_role: 'Change Role',
    operator_btn_delete_menu: 'Delete',
    operator_btn_edit_ip_menu: 'Edit IP Allowlist',
    operator_btn_force_logout: 'Force Logout',
    operator_btn_invite: 'Invite Operator',
    operator_btn_lang_menu: 'Language Preference',
    operator_btn_reset: 'Reset Filters',
    operator_btn_save_ip: 'Save IP Allowlist',
    operator_btn_save_lang: 'Save Language',
    operator_btn_save_role: 'Save Role',
    operator_btn_send_invite: 'Send Invitation',
    operator_btn_suspend: 'Suspend',
    operator_col_2fa: '2FA',
    operator_col_actions: 'Actions',
    operator_col_email: 'Email',
    operator_col_ip: 'IP Allowlist',
    operator_col_role: 'Role',
    operator_col_status: 'Status',
    operator_col_user: 'Operator',
    operator_counts_summary: 'Showing {shown} of {total} operators',
    operator_field_email: 'Email Address',
    operator_field_fullname: 'Full Name',
    operator_field_role: 'Assigned Role',
    operator_filter_mfa_all: 'All 2FA States',
    operator_filter_mfa_enabled: '2FA Enabled',
    operator_filter_mfa_pending: '2FA Pending',
    operator_filter_role_all: 'All Roles',
    operator_filter_status_active: 'Active',
    operator_filter_status_all: 'All Statuses',
    operator_filter_status_suspended: 'Suspended',
    operator_kpi_2fa: '2FA Coverage',
    operator_kpi_active: 'Active Operators',
    operator_kpi_total: 'Total Operators',
    operator_lang_en: 'English',
    operator_lang_ja: 'Japanese',
    operator_lang_mm: 'Myanmar',
    operator_modal_invite_title: 'Invite New Operator',
    operator_modal_invite_subtitle: 'Send an onboarding invitation link with mandatory 2FA setup.',
    operator_modal_ip_title: 'Edit IP Allowlist',
    operator_modal_lang_title: 'Preferred Language',
    operator_modal_role_title: 'Change Operator Role',
    operator_modal_role_desc: 'Select the permission level for this administrator.',
    operator_role_cant_demote_last_admin: 'Cannot demote the last active System Admin.',
    operator_role_cant_demote_self: 'You cannot demote your own account.',
    operator_role_operator_title: 'Operator',
    operator_role_operator_desc: 'Standard governance access with masked system error details.',
    operator_role_sysadmin_title: 'System Admin',
    operator_role_sysadmin_desc: 'Full administrative access including master data, roles, and audit logs.',
    operator_role_updated_toast: 'Operator role updated.',
    operator_search_placeholder: 'Search by name, email, or ID...',
    operator_you_badge: 'You',

    // AD-04 Shop Management
    ad04_btn_close_shop: 'Close Shop',
    ad04_btn_close_shop_desc: 'Permanently close this shop and archive its listing.',
    ad04_btn_reactivate_reception: 'Reactivate Reception',
    ad04_btn_reactivate_reception_desc: 'Resume accepting online reservations.',
    ad04_btn_return_prep: 'Return to Preparation',
    ad04_btn_return_prep_desc: 'Move shop back to pre-launch preparation state.',
    ad04_btn_start_reception: 'Start Reception',
    ad04_btn_start_reception_desc: 'Publish shop and open reservation intake.',
    ad04_btn_suspend_shop: 'Suspend Shop',
    ad04_btn_suspend_shop_desc: 'Temporarily pause reception and hide from search.',
    ad04_status_shop_closed: 'Closed',

    // AD-05 / AD-06
    all_users: 'All Users',
    areas: 'Areas',
    billing_rules: 'Billing Rules',
    master_data: 'Master Data',
    plans: 'Plans',
    plan_rates: 'Plan Rates',
    shop_owners: 'Shop Owners',

    // AD-07 Audit Log
    audit_actor_all: 'All Actors',
    audit_actor_guest: 'Guest',
    audit_advanced_filters: 'Advanced Filters',
    audit_applied_filters: 'Applied Filters',
    audit_btn_exclude_cell: 'Exclude',
    audit_btn_export: 'Export CSV',
    audit_btn_exporting: 'Exporting...',
    audit_btn_reset: 'Reset',
    audit_btn_view_detail: 'View Detail',
    audit_chip_exclude: 'Exclude',
    audit_chip_search: 'Search',
    audit_chip_shop: 'Shop',
    audit_chip_user: 'User',
    audit_clear_all_filters: 'Clear All',
    audit_date_range_error_title: 'Invalid Date Range',
    audit_date_range_error_desc: 'Start date must be on or before end date.',
    audit_empty_title: 'No audit log entries match the current filters.',
    audit_export_ready: 'Audit log CSV export is ready.',
    audit_exporting_csv: 'Preparing CSV export...',
    audit_follow_actor_window: 'Actor Activity (±15m)',
    audit_follow_same_request: 'Same Request Trace',
    audit_follow_sequences_title: 'Follow Sequences',
    audit_follow_target_history: 'Target History',
    audit_label_actor: 'Actor Type',
    audit_label_partition: 'Period',
    audit_label_severity: 'Severity',
    audit_label_target_type: 'Target Type',
    audit_period_12_months: 'Last 12 Months',
    audit_period_3_months: 'Last 3 Months',
    audit_period_too_long_title: 'Period Too Long',
    audit_period_too_long_desca: 'Maximum query range is 12 months.',
    audit_period_too_long_desc: 'Please narrow the date range to 12 months or less.',
    audit_placeholder_integrated: 'Search actor, action, target, IP, or shop...',
    audit_results_breakdown: 'Results Breakdown',
    audit_results_count: '{count} events',
    audit_severity_all: 'All Severities',
    audit_suspicious_patterns_detected: '{n} suspicious patterns detected',
    audit_suspicious_title: 'Suspicious Activity Alert',
    audit_th_action: 'Action',
    audit_th_actor: 'Actor',
    audit_th_details: 'Details',
    audit_th_ip: 'IP Address',
    audit_th_related_user: 'Related User',
    audit_th_severity: 'Severity',
    audit_th_shop: 'Shop',
    audit_th_target: 'Target',
    audit_th_timestamp: 'Timestamp',

    // AD-53..AD-60
    access_analytics: 'Access Analytics',
    admin_coupon_management: 'System Coupon Management',
    bank_reconciliation: 'Bank Reconciliation',
    billing_plan_mgmt: 'Billing & Plan Management',
    create_announcement: 'Create Announcement',
    cross_shop_coupons: 'Cross-shop Coupons',
    execute_refund: 'Execute Refund',
    ga4_integration: 'GA4 Measurement ID',
    invoice_management: 'Invoice Management',
    issuance_overview: 'Issuance Overview',
    manual_payment: 'Record Manual Payment',
    meta_pixel: 'Meta Pixel ID',
    monthly_billing: 'Monthly Billing',
    plan_changes: 'Manage shop contracts, subscription tiers, and manual bank payments.',
    points_management: 'Points & Membership Management',
    ranking_settings: 'Ranking Settings',
    refund_management: 'Refund Management',
    refund_queue: 'Refund Queue',
    weight_logic: 'Ranking Weight Logic',
  };

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    if (lang === 'en' || lang === 'mm' || lang === 'ja') {
      currentLang = lang;
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
      if (typeof Router !== 'undefined' && Router.dispatch) {
        Router.dispatch();
      }
    }
  }

  function humanizeKey(key) {
    return String(key || '')
      .replace(/^(ad\d+|operator|audit|auth|sidebar)_/, '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  function t(key, params) {
    let str = EN[key] || humanizeKey(key);
    if (params && typeof params === 'object') {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      });
    }
    return str;
  }

  return {
    get currentLang() { return currentLang; },
    getLang,
    setLang,
    t,
  };
})();
window.I18n = I18n;
