/* ============================================================
   EzBookNow Screen AD-01 — Operations Dashboard
   Fully aligned with prototype/DESIGN.md & AD-18 standard (Components.icon())
   Authoritative SSOT: docs/01_bd/EzBookNow_画面設計書.md §3.31 (Ver 2.8)
   - Colors: Deep Navy (var(--color-primary)), Vibrant Lime (var(--color-secondary-container)) CTAs, Crisp Off-white (var(--color-bg))
   - Typography: Outfit (Headlines & Display Numbers), Inter (Body, Labels & Controls)
   - Corner Radii: 12px Containers, 8px Buttons/Inputs, 9999px Status Chips/Badges
   ============================================================ */

const ScreenAD01 = (() => {
  // System & Filter states
  let batchAlertActive = true; // BAT-09 failure alert state
  let isRerunningBatch = false; // Simulated rerun progress state
  let ipWhitelisted = true; // Security IP Whitelist simulation state
  let auditFilterCategory = 'ALL'; // Audit log filter tab state: ALL, EMERGENCY, SHOPS, SECURITY
  let selectedRegionZone = 'ALL'; // Regional density zone filter: ALL, YGN, MDY
  let isRunningDiagnostic = false; // System diagnostic scan state
  let lastDiagnosticResult = null; // Core services diagnostic result strip (Pkg 1)
  let leafletMapInstance = null; // Active Leaflet map instance

  // Section ⑦ Admin Notification States (BD §3.31 ⑦, Ver 2.8: admin_notifications)
  let notifFilterCategory = 'ALL'; // ALL, CONTRACTS, SHOPS, SYSTEM
  let notifShowResolved = false; // Toggle: show resolved in last 30 days
  let notifShowAll = false; // Toggle: show all vs top 10 pagination
  let notifSectionExpanded = false; // Toggle: manual expand/collapse when 0 open items (BD §3.31 ⑦)
  let resolvingNotifId = null; // ID of notification being resolved in modal

  // Anchor reference timestamp for deterministic prototype date comparisons
  const ANCHOR_DATE_STR = '2026-07-21';
  const ANCHOR_REF_MS = new Date('2026-07-21T12:00:00+06:30').getTime();
  const ANCHOR_EOD_MS = new Date('2026-07-21T23:59:59+06:30').getTime();
  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

  // ── Localization Helper (EN / MM / JA) ──────────────────────────
  function t3(lang, en, mm, ja) {
    if (lang === 'mm') return mm || en;
    if (lang === 'ja') return ja || en;
    return en;
  }

  // ── Icon Helper (AD-18 Standard) ──────────────────────────────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size);
    }
    return '';
  }

  // Helper: Format admin notification type labels (BD §3.31 ⑦ / Code §1.3 (34))
  function formatNotifTypeLabel(type, lang) {
    const map = {
      'trial_ending': { en: 'Trial Ending (Suggest Plan)', mm: 'စမ်းသပ်ကာလပြီးဆုံးတော့မည် (အစီအစဉ်အကြံပြုရန်)', ja: 'トライアル終了間近（プラン案内）' },
      'trial_ended': { en: 'Trial Ended (Awaiting Consent)', mm: 'စမ်းသပ်ကာလပြီးဆုံးပါပြီ (သဘောတူညီချက်စောင့်ဆိုင်း)', ja: 'トライアル終了（同意待ち）' },
      'contract_ending': { en: 'Cancellation Date Approaching', mm: 'စာချုပ်ဖျက်သိမ်းမည့်ရက် နီးကပ်နေသည်', ja: '解約予定日間近' },
      'contract_end_overdue': { en: 'Cancellation Date Overdue', mm: 'စာချုပ်ဖျက်သိမ်းမည့်ရက် ကျော်လွန်နေသည်', ja: '解約予定日超過' },
      'usage_finalized': { en: 'Monthly Usage Finalized', mm: 'လစဉ်အသုံးပြုမှုပမာဏ အတည်ပြုပြီး', ja: '月次利用実績確定' },
      'usage_finalize_delayed': { en: 'Usage Finalization Delayed', mm: 'အသုံးပြုမှုပမာဏ အတည်ပြုချက် နှောင့်နှေး', ja: '利用実績確定遅延' },
      'upgrade_suggested': { en: 'Plan Upgrade Recommended', mm: 'အဆင့်မြှင့်တင်ရန် သင့်လျော်သော အစီအစဉ်', ja: '上位プラン推奨' },
      'shop_setup_stalled': { en: 'Shop Setup Stalled', mm: 'ဆိုင်ပြင်ဆင်မှု ရပ်တန့်နေသည်', ja: '店舗初期設定停滞' },
      'owner_not_activated': { en: 'Owner Not Activated', mm: 'ဆိုင်ပိုင်ရှင် အကောင့်မဖွင့်ရသေးပါ', ja: 'オーナーアカウント未有効化' },
      'closed_shop_open_reservations': { en: 'Closed Shop With Open Bookings', mm: 'ဆိုင်ပိတ်ထားသော်လည်း ဘွတ်ကင်ကျန်ရှိနေသည်', ja: '閉店店舗に残予約あり' },
      'mail_delivery_failed': { en: 'Mail Delivery Failed', mm: 'အီးမေးလ်ပေးပို့မှု ကျရှုံးသည်', ja: 'メール送信失敗' },
      'batch_failed': { en: 'Batch Job Failed', mm: 'Batch လုပ်ငန်းစဉ် ကျရှုံးသည်', ja: 'バッチ実行失敗' },
      'admin_account_locked': { en: 'Admin Account Locked', mm: 'စီမံခန့်ခွဲသူ အကောင့် Lock ကျသွားသည်', ja: '管理者アカウントロック' },
      'app_error_new': { en: 'New Application Error', mm: 'Application Error အသစ်', ja: '新規アプリエラー検知' },
      'app_error_spike': { en: 'Application Error Spike', mm: 'Application Error များပြားလာသည်', ja: 'アプリエラー急増' },
      'api_latency_high': { en: 'High API Latency', mm: 'API တုံ့ပြန်ချိန် မြင့်မားနေသည်', ja: 'API応答遅延検知' }
    };
    if (map[type]) return t3(lang, map[type].en, map[type].mm, map[type].ja);
    return (type || 'Notice').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  // Helper: Format due deadline badges (BD §3.31 ⑦: 「あと N 日」「N 日超過」)
  function formatDueBadge(dueOn, lang) {
    if (!dueOn) return '<span style="color:var(--color-outline); white-space:nowrap; flex-shrink:0;">—</span>';
    const anchor = new Date(ANCHOR_DATE_STR + 'T00:00:00+06:30').getTime();
    const dueTime = new Date(dueOn + 'T00:00:00+06:30').getTime();
    const diffDays = Math.round((dueTime - anchor) / (24 * 60 * 60 * 1000));
    if (diffDays < 0) {
      const overdue = Math.abs(diffDays);
      return `<span class="ad01-due-pill ad01-due-pill--overdue">${t3(lang, `${overdue} d overdue`, `${overdue} ရက် ကျော်လွန်`, `${overdue} 日超過`)}</span>`;
    }
    if (diffDays === 0) {
      return `<span class="ad01-due-pill ad01-due-pill--today">${t3(lang, 'Due today', 'ယနေ့နောက်ဆုံး', '本日期限')}</span>`;
    }
    return `<span class="ad01-due-pill ad01-due-pill--normal">${t3(lang, `${diffDays} d left`, `${diffDays} ရက်ကျန်`, `あと ${diffDays} 日`)}</span>`;
  }

  // Helper: Format snake_case action names to clean readable labels
  function formatActionLabel(action, lang) {
    const map = {
      'register_shop': { en: 'Shop Registered', mm: 'ဆိုင်အသစ် မှတ်ပုံတင်', ja: '店舗登録' },
      'suspend_shop': { en: 'Shop Suspended', mm: 'ဆိုင် ယာယီရပ်ဆိုင်း', ja: '店舗一時停止' },
      'resume_shop': { en: 'Shop Resumed', mm: 'ဆိုင် ပြန်လည်ဖွင့်လှစ်', ja: '店舗受付再開' },
      'close_shop': { en: 'Shop Closed', mm: 'ဆိုင် အပြီးပိတ်သိမ်း', ja: '店舗閉店処理' },
      'suspend_user': { en: 'User Suspended', mm: 'အကောင့် ရပ်ဆိုင်း', ja: 'ユーザー停止' },
      'unsuspend_user': { en: 'User Unsuspended', mm: 'အကောင့် ပြန်လည်ဖွင့်', ja: 'ユーザー停止解除' },
      'update_master': { en: 'Master Updated', mm: 'ပင်မဒေတာ ပြင်ဆင်', ja: 'マスタ更新' },
      'rerun_batch': { en: 'Batch Job Rerun', mm: 'Batch ပြန်လည်လည်ပတ်', ja: 'バッチ再実行' },
      'request_batch_rerun': { en: 'Batch Job Rerun Requested', mm: 'Batch ပြန်လည်လည်ပတ်ရန် တောင်းဆို', ja: 'バッチ再実行指示' },
      'resolve_admin_notification': { en: 'Notification Resolved', mm: 'အသိပေးချက် ပြီးပြတ်ပြီး', ja: '通知対応完了' },
      'cancel_reservation': { en: 'Booking Cancelled', mm: 'ဘွတ်ကင် ဖျက်သိမ်း', ja: '予約キャンセル' },
      'export_operation_logs': { en: 'Audit Logs Exported', mm: 'စာရင်းစစ် မှတ်တမ်း ထုတ်ယူ', ja: '監査ログCSV出力' },
      'archive_logs': { en: 'Logs Archived', mm: 'မှတ်တမ်းများ သိမ်းဆည်း', ja: 'ログアーカイブ' },
      'login_2fa_failed': { en: '2FA Failed (Locked)', mm: '2FA အတည်ပြုချက် ကျရှုံး (Lock)', ja: '2FA認証失敗（ロック）' },
      'login_failed': { en: 'Login Failed', mm: 'လော့ဂ်အင် ကျရှုံးမှု', ja: 'ログイン失敗' },
      'login_blocked_ip': { en: 'IP Access Blocked', mm: 'ခွင့်မပြုသော IP ပိတ်ဆို့', ja: '未許可IPアクセス遮断' },
      'notification_failed': { en: 'Notification Failed', mm: 'အကြောင်းကြားစာ ပို့မှု ကျရှုံး', ja: '通知送信失敗' },
      'cancel_guest_reservation': { en: 'Guest Booking Cancelled', mm: 'ဧည့်သည် ဘွတ်ကင် ဖျက်သိမ်း', ja: 'ゲスト予約キャンセル' }
    };
    if (map[action]) {
      return t3(lang, map[action].en, map[action].mm, map[action].ja);
    }
    return (action || 'Operation').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  // Helper: Get styled semantic action badges
  function getActionBadge(action, lang) {
    const label = formatActionLabel(action, lang);
    const act = (action || '').toLowerCase();

    if (act.includes('suspend') || act.includes('close') || act.includes('emergency') || act.includes('locked') || act.includes('blocked')) {
      return `<span style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; padding:4px 12px; border-radius:9999px; background:var(--color-error-container); color:var(--color-on-error-container); border:1px solid var(--color-error); display:inline-flex; align-items:center; gap:4px; white-space:nowrap;">${getIcon('alertCircle', 12)} ${label}</span>`;
    }
    if (act.includes('register') || act.includes('resume') || act.includes('approve') || act.includes('completed') || act.includes('resolve')) {
      return `<span style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; padding:4px 12px; border-radius:9999px; background:var(--color-success-container); color:var(--color-success); border:1px solid var(--color-success-container); display:inline-flex; align-items:center; gap:4px; white-space:nowrap;">${getIcon('check', 12)} ${label}</span>`;
    }
    if (act.includes('cancel')) {
      return `<span style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; padding:4px 12px; border-radius:9999px; background:var(--color-warning-container); color:var(--color-warning); border:1px solid var(--color-warning-container); display:inline-flex; align-items:center; gap:4px; white-space:nowrap;">${getIcon('refresh', 12)} ${label}</span>`;
    }
    if (act.includes('master') || act.includes('rerun') || act.includes('archive')) {
      return `<span style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; padding:4px 12px; border-radius:9999px; background:var(--color-primary-container); color:var(--color-primary); border:1px solid var(--color-outline-variant); display:inline-flex; align-items:center; gap:4px; white-space:nowrap;">${getIcon('shield', 12)} ${label}</span>`;
    }
    return `<span style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; padding:4px 12px; border-radius:9999px; background:var(--color-info-container); color:var(--color-info); border:1px solid var(--color-info-container); display:inline-flex; align-items:center; gap:4px; white-space:nowrap;">${getIcon('fileText', 12)} ${label}</span>`;
  }

  // Helper: Severity Badge (BD §3.31 ⑥)
  function getSeverityBadge(severity, lang) {
    const sev = (severity || 'info').toLowerCase();
    if (sev === 'critical') {
      return `<span class="ad01-badge-dot ad01-badge-dot--critical">${t3(lang, 'Critical', 'အရေးပေါ်', '緊急')}</span>`;
    }
    if (sev === 'warning') {
      return `<span class="ad01-badge-dot ad01-badge-dot--warning">${t3(lang, 'Warning', 'သတိပေး', '警告')}</span>`;
    }
    return `<span class="ad01-badge-dot ad01-badge-dot--info">${t3(lang, 'Info', 'ပုံမှန်', '通常')}</span>`;
  }

  // Helper: Format actor role/type (EN / MM / JA localized per I18N-001)
  function formatActorType(type, lang) {
    const map = {
      'system_admin': { en: 'System Admin', mm: 'စနစ်စီမံခန့်ခွဲသူ', ja: 'システム管理者' },
      'super_admin': { en: 'System Admin', mm: 'စနစ်စီမံခန့်ခွဲသူ', ja: 'システム管理者' },
      'operator': { en: 'Operator', mm: 'အော်ပရေတာ', ja: '運用オペレーター' },
      'shop_owner': { en: 'Shop Owner', mm: 'ဆိုင်ပိုင်ရှင်', ja: '店舗オーナー' },
      'shop_staff': { en: 'Shop Staff', mm: 'ဆိုင်ဝန်ထမ်း', ja: '店舗スタッフ' },
      'user': { en: 'End User', mm: 'သုံးစွဲသူ', ja: '一般ユーザー' },
      'guest': { en: 'Guest User', mm: 'ဧည့်သည်', ja: 'ゲスト' },
      'system': { en: 'System', mm: 'စနစ်', ja: 'システム' }
    };
    const item = map[type];
    if (item) return t3(lang, item.en, item.mm, item.ja);
    return type || t3(lang, 'System', 'စနစ်', 'システム');
  }

  // Helper: Format timestamp in Asia/Yangon timezone with standard presentation
  function formatYangonTime(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleString('en-GB', {
        timeZone: 'Asia/Yangon',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }) + ' (Asia/Yangon)';
    } catch (e) {
      return dateStr;
    }
  }

  // Helper: Get shop name by ID from MockData.restaurants (DB-002 / DISP-011)
  function getShopName(shopId) {
    if (!shopId) return '—';
    const legacyShopAlias = {
      'shop-001': 'r1',
      'shop-002': 'r2',
      'shop-003': 'r3',
      'shop-004': 'r4',
      'shop-005': 'r5',
      'shop-006': 'r6',
      'shop-007': 'r7'
    };
    const normalizedId = legacyShopAlias[shopId] || shopId;
    const restaurants = (typeof MockData !== 'undefined' && MockData.restaurants) ? MockData.restaurants : [];
    const found = restaurants.find(r => r.id === normalizedId || r.id === shopId);
    return found ? found.name : shopId;
  }

  // Helper: Get current active admin role (syncs sessionStorage + Router auth)
  function getCurrentRole() {
    try {
      if (typeof sessionStorage !== 'undefined') {
        const stored = sessionStorage.getItem('ez_admin_role');
        if (stored === 'operator' || stored === 'system_admin') return stored;
      }
      if (typeof Router !== 'undefined' && Router.getAuth && Router.getAuth()) {
        const r = Router.getAuth().role;
        if (r === 'super_admin' || r === 'system_admin') return 'system_admin';
        return r;
      }
    } catch (e) {}
    return 'system_admin';
  }

  // Helper: 30-day window check for resolved notifications (ACTN-010)
  function isWithinLast30Days(isoStr) {
    if (!isoStr) return false;
    const t = new Date(isoStr).getTime();
    if (isNaN(t)) return false;
    if (t > new Date('2026-08-01T00:00:00Z').getTime()) {
      const nowMs = Date.now();
      return (nowMs - t) <= THIRTY_DAYS_MS;
    }
    return (ANCHOR_EOD_MS - t) <= THIRTY_DAYS_MS && t <= ANCHOR_EOD_MS;
  }

  function render() {
    const lang = I18n.getLang();
    const currentRole = getCurrentRole();
    const isSystemAdmin = currentRole === 'system_admin';

    // 1. Security Check: IP Whitelist Enforcement (403 Blocked State - Kinetic Glassmorphism)
    if (!ipWhitelisted) {
      const blockedCopy = I18n.t('auth_ip_not_allowed', { ip: '198.51.100.44' });
      const blockedHtml = `
        <div class="ad01-dashboard ad01-blocked-container" style="max-width:680px; margin:48px auto;">
          <div class="ad01-card ad01-blocked-card" style="padding:40px; text-align:center; background:var(--color-error-container); border-color:var(--color-error);">
            <div style="width:68px; height:68px; border-radius:50%; background:var(--color-surface-container-lowest); color:var(--color-error); display:flex; align-items:center; justify-content:center; margin:0 auto 20px auto; box-shadow:var(--shadow-sm);">
              ${getIcon('shield', 36)}
            </div>
            <h2 style="font-family:'Outfit', sans-serif; font-size:24px; font-weight:700; color:var(--color-on-error-container); margin:0 0 12px 0;">
              ${t3(lang, '403 Access Denied: IP Whitelist Security Policy', '၄၀၃ ခွင့်ပြုချက်မရှိပါ: IP Whitelist လုံခြုံရေးမူဝါဒ', '403 アクセス拒否: IPホワイトリスト制限')}
            </h2>
            <p style="font-size:14px; color:var(--color-on-surface-variant); line-height:1.6; margin:0 0 24px 0;">
              ${blockedCopy} <code style="font-size:12px;">(AUTH_IP_NOT_ALLOWED)</code>
            </p>
            <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
              <button class="btn btn-primary" style="background:var(--color-primary); color:var(--color-on-primary); padding:12px 24px; font-size:13px; font-weight:700;" onclick="ScreenAD01.toggleIpWhitelist(true)">
                ${getIcon('shield', 16)} ${t3(lang, 'Switch to Whitelisted IP (192.168.1.120)', 'ကော်ပိုရိတ် IP သို့ ပြန်ပြောင်းမည် (192.168.1.120)', '許可IP（192.168.1.120）へ切替')}
              </button>
            </div>
          </div>
        </div>
      `;
      App.renderAdminPage('admin', t3(lang, 'System Admin', 'စနစ်စီမံခန့်ခွဲမှု', 'システム管理'), blockedHtml);
      return;
    }

    // 2. Batch Failure Alert Banner (DB-005: reads MockData.batchRuns; PERM-003: masks error_msg for operator)
    const batchRuns = (typeof MockData !== 'undefined' && MockData.batchRuns) ? MockData.batchRuns : [];
    const failedBatch = batchRuns.find(b => b.status === 'failed') || {
      id: 9941,
      job_id: 'BAT-09',
      job_name: 'Nightly DB Backup Job',
      started_at: '2026-07-21T02:00:00+06:30',
      error_msg: 'Primary Vault Timeout'
    };
    const batchTimeLabel = formatYangonTime(failedBatch.started_at);
    const batchErrorDetailHtml = isSystemAdmin
      ? `<code style="background:var(--color-error-container); color:var(--color-on-error-container); padding:2px 7px; border-radius:5px; font-weight:700; border:1px solid var(--color-outline-variant);">${failedBatch.error_msg}</code>
         <span style="color:var(--color-error); font-family:'Inter',monospace; font-size:12px; margin-left:4px;">(batch_runs ID: #${failedBatch.id})</span>`
      : `<span style="font-weight:600;">${t3(lang, 'Storage backup timeout (Full error detail restricted to System Admin)', 'သိမ်းဆည်းမှု ချိတ်ဆက်ချိန် ကျော်လွန်သည် (အသေးစိတ်ကို System Admin သာ ကြည့်နိုင်သည်)', 'バックアップタイムアウト発生（詳細エラーはSystem Adminのみ閲覧可能）')}</span>`;

    const batchFailureBannerHtml = batchAlertActive ? `
      <div class="ad01-alert-banner animate-fade-in">
        <div style="display:flex; align-items:center; gap:14px;">
          <div style="width:36px; height:36px; border-radius:50%; background:var(--color-error-container); border:1px solid var(--color-error); display:flex; align-items:center; justify-content:center; color:var(--color-error); flex-shrink:0;">
            ${getIcon('alertCircle', 20)}
          </div>
          <div>
            <div style="font-weight:700; font-family:'Outfit', sans-serif; font-size:14.5px; color:var(--color-on-error-container); letter-spacing:0.02em;">
              ${t3(lang, `Critical Batch Failure Alert: ${failedBatch.job_name}`, `အရေးပေါ် Batch ကျရှုံးမှု သတိပေးချက်: ${failedBatch.job_name}`, `緊急バッチ失敗アラート: ${failedBatch.job_name}`)}
            </div>
            <div style="font-size:12.5px; color:var(--color-on-error-container); margin-top:3px; line-height:1.4;">
              ${t3(lang, `Batch Job failed at ${batchTimeLabel}:`, `Batch Job သည် ${batchTimeLabel} တွင် ကျရှုံးခဲ့သည်:`, `バッチ失敗時刻 ${batchTimeLabel}:`)}
              ${batchErrorDetailHtml}
            </div>
          </div>
        </div>
        <div class="ad01-alert-banner__actions" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <button class="btn btn-sm btn-primary-incident" style="font-size:12px; font-weight:700; font-family:'Inter',sans-serif; background:var(--color-primary); color:var(--color-on-primary); border:none; border-radius:8px; padding:10px 18px; box-shadow:var(--shadow-sm); cursor:pointer; display:inline-flex; align-items:center; gap:6px;" onclick="ScreenAD01.promptRerunBatch('${failedBatch.job_id}', ${failedBatch.id})" ${isRerunningBatch ? 'disabled' : ''}>
            ${isRerunningBatch
              ? `${getIcon('refresh', 14)} ${t3(lang, 'Rerunning...', 'လည်ပတ်နေသည်...', '再実行中...')}`
              : `${getIcon('refresh', 14)} ${t3(lang, 'Rerun Backup Job', 'Backup လုပ်ငန်းစဉ် ပြန်လည်စတင်မည်', 'バックアップ再実行')}`}
          </button>
          <button class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:600; font-family:'Inter',sans-serif; color:var(--color-on-surface-variant); background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:8px; padding:10px 16px; cursor:pointer;" onclick="ScreenAD01.dismissBatchAlert()">
            ${t3(lang, 'Dismiss', 'ပိတ်မည်', '閉じる')}
          </button>
        </div>
      </div>
    ` : '';

    // 7. Section ⑦ Action Required Notifications (BD §3.31 ⑦, placed between ② and ③)
    const allNotifs = (typeof MockData !== 'undefined' && MockData.adminNotifications)
      ? MockData.adminNotifications
      : [];

    const contractTypes = ['trial_ending', 'trial_ended', 'contract_ending', 'contract_end_overdue', 'usage_finalized', 'usage_finalize_delayed', 'upgrade_suggested'];
    const shopTypes = ['shop_setup_stalled', 'owner_not_activated', 'closed_shop_open_reservations'];
    const systemTypes = ['mail_delivery_failed', 'batch_failed', 'admin_account_locked', 'app_error_new', 'app_error_spike', 'api_latency_high'];
    const systemErrorMaskedTypes = ['batch_failed', 'app_error_new', 'app_error_spike', 'api_latency_high'];
    const noLinkTypes = ['app_error_new', 'app_error_spike', 'api_latency_high'];

    function getNotifSummary(n) {
      if (!isSystemAdmin && systemErrorMaskedTypes.includes(n.type)) {
        return t3(
          lang,
          'System incident detected — detailed error message is restricted to System Administrators.',
          'စနစ်ဖြစ်ရပ် သတိပေးချက် — အသေးစိတ် error_msg ကို System Admin သာ ကြည့်ရှုနိုင်ပါသည်။',
          'システム異常を検知しました（詳細なエラー内容はSystem Adminのみ閲覧可能）。'
        );
      }
      if (lang === 'mm') return n.summary_mm || n.summary;
      if (lang === 'ja') return n.summary_ja || n.summary;
      return n.summary;
    }

    function renderMailStatusBadge(n) {
      if (n.mail_status === 'sent') {
        return `<span style="color:var(--color-success); font-weight:600; display:inline-flex; align-items:center; gap:4px;" title="${n.mail_template || ''}">${getIcon('mail', 12)} ${t3(lang, 'Sent', 'ပေးပို့ပြီး', '送信済')}</span>`;
      }
      if (n.mail_status === 'failed') {
        return `<span style="color:var(--color-error); font-weight:700; display:inline-flex; align-items:center; gap:4px;">${getIcon('alertCircle', 12)} ${t3(lang, 'Failed', 'ကျရှုံး', '失敗')}</span>`;
      }
      return '<span style="color:var(--color-outline);">—</span>';
    }

    function renderNotificationOpenButton(notification, compact = false) {
      if (!notification.target_url || noLinkTypes.includes(notification.type)) return '';
      const style = compact
        ? 'font-size:12px; min-height:40px; padding:8px 14px; border-radius:8px; color:var(--color-primary); border:1px solid var(--color-outline-variant); display:inline-flex; align-items:center; gap:6px;'
        : 'font-size:12px; padding:6px 10px; border-radius:6px; color:var(--color-primary); border:1px solid var(--color-outline-variant); display:inline-flex; align-items:center; gap:4px;';
      return `
        <button class="btn btn-ghost btn-sm" style="${style}" onclick="event.stopPropagation(); Router.navigate('${notification.target_url}')">
          ${getIcon('arrowRight', 12)} ${t3(lang, 'Open', 'ဖွင့်မည်', '開く')}
        </button>
      `;
    }

    const openNotifs = allNotifs.filter(n => n.status === 'open');
    const openContractsCount = openNotifs.filter(n => contractTypes.includes(n.type)).length;
    const openShopsCount = openNotifs.filter(n => shopTypes.includes(n.type)).length;
    const openSystemCount = openNotifs.filter(n => systemTypes.includes(n.type)).length;
    const hasCriticalNotif = openNotifs.some(n => n.severity === 'critical');

    // Filter displayed items based on category pill & 30-day resolved_at window (ACTN-010)
    const displayedNotifs = allNotifs.filter(n => {
      if (n.status === 'resolved') {
        if (!notifShowResolved) return false;
        if (!isWithinLast30Days(n.resolved_at || n.created_at)) return false;
      } else if (n.status !== 'open') {
        return false;
      }
      if (notifFilterCategory === 'CONTRACTS') return contractTypes.includes(n.type);
      if (notifFilterCategory === 'SHOPS') return shopTypes.includes(n.type);
      if (notifFilterCategory === 'SYSTEM') return systemTypes.includes(n.type);
      return true;
    });

    // 3-tier Sort: critical (0) -> warning (1) -> info (2), then due_on ASC, then newest created_at DESC
    const severityRank = { critical: 0, warning: 1, info: 2 };
    displayedNotifs.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
      const sDiff = (severityRank[a.severity] ?? 3) - (severityRank[b.severity] ?? 3);
      if (sDiff !== 0) return sDiff;
      if (a.due_on && b.due_on) {
        return new Date(a.due_on).getTime() - new Date(b.due_on).getTime();
      }
      if (a.due_on && !b.due_on) return -1;
      if (!a.due_on && b.due_on) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    // Default 10-item cap + Show More pagination (DISP-020)
    const totalMatchedNotifs = displayedNotifs.length;
    const visibleNotifs = notifShowAll ? displayedNotifs : displayedNotifs.slice(0, 10);

    const notifRowsHtml = visibleNotifs.length > 0 ? visibleNotifs.map(n => {
      const isResolved = n.status === 'resolved';
      const isSystemAlert = systemTypes.includes(n.type);
      const canResolve = !isSystemAlert || isSystemAdmin;
      const resolvedMeta = isResolved
        ? I18n.t('ad01_resolved_by_at', {
            actor: n.resolved_by || 'System Admin',
            time: formatYangonTime(n.resolved_at)
          })
        : '';

      return `
        <tr class="ad01-table-row" style="border-bottom:1px solid var(--color-surface-container); ${isResolved ? 'opacity:0.82; background:var(--color-surface-container-low);' : ''}">
          <td style="padding:14px 16px; vertical-align:middle; white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:8px;">
              ${getSeverityBadge(n.severity, lang)}
              <span style="font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface); font-size:13px;">
                ${formatNotifTypeLabel(n.type, lang)}
              </span>
            </div>
          </td>

          <td style="padding:14px 16px; vertical-align:middle;">
            <div style="font-weight:600; color:var(--color-primary); font-size:13px; font-family:'Outfit',sans-serif; margin-bottom:2px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span>${n.target_name || '—'}</span>
              ${n.rerun_completed ? `
                <span style="background:var(--color-success-container); color:var(--color-success); border:1px solid var(--color-outline-variant); padding:2px 7px; border-radius:6px; font-weight:700; display:inline-flex; align-items:center; gap:3px; font-size:12px;">
                  ${getIcon('checkCircle', 12)} ${t3(lang, 'Rerun Completed', 'ပြန်လည်စတင်ပြီး', '再実行完了')}
                </span>
              ` : ''}
            </div>
            <div style="font-size:12px; color:var(--color-on-surface-variant); line-height:1.4;">
              ${getNotifSummary(n)}
            </div>
            ${isResolved ? `
              <div style="font-size:11.5px; color:var(--color-success); margin-top:4px; line-height:1.4;">
                <strong>${resolvedMeta}</strong>
                ${n.resolution_note ? `<div style="color:var(--color-on-surface-variant); margin-top:2px;">${t3(lang, 'Note:', 'မှတ်ချက်:', 'メモ:')} ${n.resolution_note}</div>` : ''}
              </div>
            ` : ''}
          </td>

          <td style="padding:14px 16px; vertical-align:middle; white-space:nowrap;">
            ${formatDueBadge(n.due_on, lang)}
          </td>

          <td style="padding:14px 16px; vertical-align:middle; font-size:12px; white-space:nowrap;">
            ${renderMailStatusBadge(n)}
          </td>

          <td style="padding:14px 16px; vertical-align:middle; font-size:12px; color:var(--color-outline); white-space:nowrap;" title="${formatYangonTime(n.created_at)}">
            <span style="border-bottom:1px dotted var(--color-outline); cursor:help;">
              ${MockData.timeAgo ? MockData.timeAgo(n.created_at) : n.created_at}
            </span>
          </td>

          <td style="padding:14px 16px; vertical-align:middle; text-align:right; white-space:nowrap;">
            <div style="display:inline-flex; align-items:center; gap:8px;">
              ${n.type === 'batch_failed' ? (
                `${!n.rerun_completed ? `
                    <button class="btn btn-ghost btn-sm" style="font-size:12px; padding:6px 10px; border-radius:6px; color:var(--color-primary); border:1px solid var(--color-outline-variant); display:inline-flex; align-items:center; gap:5px;" onclick="ScreenAD01.promptRerunBatch('${n.batch_job || 'BAT-09'}', ${n.batch_run_id || 9941})" ${isRerunningBatch ? 'disabled' : ''}>
                      ${isRerunningBatch
                        ? `${getIcon('refresh', 12)} ${t3(lang, 'Rerunning...', 'လည်ပတ်နေသည်...', '再実行中...')}`
                        : `${getIcon('refresh', 12)} ${t3(lang, 'Rerun', 'ပြန်လည်စတင်မည်', '再実行')}`}
                    </button>
                  ` : ''}${renderNotificationOpenButton(n)}`
              ) : (
                renderNotificationOpenButton(n)
              )}
              ${!isResolved ? (
                canResolve ? `
                  <button class="btn btn-sm" style="font-size:12px; padding:6px 12px; border-radius:6px; background:var(--color-primary); color:var(--color-surface); font-weight:600; display:inline-flex; align-items:center; gap:4px; box-shadow:var(--shadow-sm);" onclick="ScreenAD01.openResolveModal('${n.id}')">
                    ${getIcon('check', 12)} ${t3(lang, 'Resolve', 'ဆောင်ရွက်ပြီး', '対応完了')}
                  </button>
                ` : `
                  <button class="btn btn-sm" style="font-size:12px; padding:6px 12px; border-radius:6px; background:var(--color-surface-container-high); color:var(--color-outline); font-weight:600; display:inline-flex; align-items:center; gap:4px; cursor:not-allowed; border:1px solid var(--color-outline-variant);" disabled title="${t3(lang, 'System alerts require System Administrator permission', 'စနစ်သတိပေးချက်များကို System Admin သာ ပြီးပြတ်နိုင်ပါသည်', 'システム通知の対応完了はSystem Admin権限が必要です')}">
                    ${getIcon('lock', 12)} ${t3(lang, 'Resolve', 'ဆောင်ရွက်ပြီး', '対応完了')}
                  </button>
                `
              ) : `
                <span style="font-size:12px; color:var(--color-success); font-weight:600; display:inline-flex; align-items:center; gap:3px;" title="${resolvedMeta}">
                  ${getIcon('checkCircle', 12)} ${t3(lang, 'Resolved', 'ပြီးပြတ်ပြီး', '対応済')}
                </span>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('') : `
      <tr>
        <td colspan="6" style="padding:32px 20px; text-align:center; color:var(--color-on-surface-variant); font-size:13.5px; background:var(--color-bg);">
          <div style="color:var(--color-outline); margin-bottom:6px;">${getIcon('clipboard', 24)}</div>
          <span>${I18n.t('msg_empty_queue')}</span>
        </td>
      </tr>
    `;

    // Mobile Card List for Section ⑦ (includes mail_status & resolved_at/by)
    const mobileNotifCardsHtml = visibleNotifs.length > 0 ? visibleNotifs.map(n => {
      const isResolved = n.status === 'resolved';
      const isSystemAlert = systemTypes.includes(n.type);
      const canResolve = !isSystemAlert || isSystemAdmin;
      const resolvedMeta = isResolved
        ? I18n.t('ad01_resolved_by_at', {
            actor: n.resolved_by || 'System Admin',
            time: formatYangonTime(n.resolved_at)
          })
        : '';

      return `
        <div class="ad01-log-card" style="${isResolved ? 'opacity:0.82; background:var(--color-surface-container-low);' : ''} padding:14px; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; width:100%; margin-bottom:2px; gap:8px;">
            ${getSeverityBadge(n.severity, lang)}
            ${formatDueBadge(n.due_on, lang)}
          </div>
          <div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:2px;">
              <h4 style="font-size:13.5px; font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface); line-height:1.3; margin:0;">
                ${n.target_name || formatNotifTypeLabel(n.type, lang)}
              </h4>
              ${n.rerun_completed ? `
                <span style="background:var(--color-success-container); color:var(--color-success); border:1px solid var(--color-outline-variant); padding:1px 6px; border-radius:5px; font-weight:700; display:inline-flex; align-items:center; gap:2px; font-size:12px;">
                  ${getIcon('checkCircle', 10)} ${t3(lang, 'Rerun Completed', 'ပြန်လည်စတင်ပြီး', '再実行完了')}
                </span>
              ` : ''}
            </div>
            <div style="font-size:12px; font-weight:600; color:var(--color-outline); line-height:1.2;">
              ${formatNotifTypeLabel(n.type, lang)}
            </div>
          </div>
          <div style="font-size:12px; color:var(--color-on-surface-variant); line-height:1.45;">
            ${getNotifSummary(n)}
          </div>
          ${isResolved ? `
            <div style="font-size:11.5px; color:var(--color-success); background:var(--color-bg); border:1px solid var(--color-surface-container); padding:8px 10px; border-radius:8px;">
              <strong>${resolvedMeta}</strong>
              ${n.resolution_note ? `<div style="color:var(--color-on-surface-variant); margin-top:2px;">${n.resolution_note}</div>` : ''}
            </div>
          ` : ''}
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; border-top:1px dashed var(--color-outline-variant); padding-top:10px; margin-top:4px; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span style="color:var(--color-outline);" title="${formatYangonTime(n.created_at)}">
                ${MockData.timeAgo ? MockData.timeAgo(n.created_at) : n.created_at}
              </span>
              <span>${renderMailStatusBadge(n)}</span>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              ${n.type === 'batch_failed' ? (
                `${!n.rerun_completed ? `
                    <button class="btn btn-ghost btn-sm" style="font-size:12px; min-height:40px; padding:8px 14px; border-radius:8px; color:var(--color-primary); border:1px solid var(--color-outline-variant); display:inline-flex; align-items:center; gap:6px;" onclick="ScreenAD01.promptRerunBatch('${n.batch_job || 'BAT-09'}', ${n.batch_run_id || 9941})" ${isRerunningBatch ? 'disabled' : ''}>
                      ${isRerunningBatch
                        ? `${getIcon('refresh', 12)} ${t3(lang, 'Rerunning...', 'လည်ပတ်နေသည်...', '再実行中...')}`
                        : `${getIcon('refresh', 12)} ${t3(lang, 'Rerun', 'ပြန်လည်စတင်မည်', '再実行')}`}
                    </button>
                  ` : ''}${renderNotificationOpenButton(n, true)}`
              ) : (
                renderNotificationOpenButton(n, true)
              )}
              ${!isResolved ? (
                canResolve ? `
                  <button class="btn btn-sm" style="font-size:12px; min-height:40px; padding:8px 16px; border-radius:8px; background:var(--color-primary); color:var(--color-surface); font-weight:600; display:inline-flex; align-items:center; gap:6px; box-shadow:var(--shadow-sm);" onclick="ScreenAD01.openResolveModal('${n.id}')">
                    ${getIcon('check', 12)} ${t3(lang, 'Resolve', 'ပြီးပြတ်', '対応完了')}
                  </button>
                ` : `
                  <button class="btn btn-sm" style="font-size:12px; min-height:40px; padding:8px 16px; border-radius:8px; background:var(--color-surface-container-high); color:var(--color-outline); font-weight:600; cursor:not-allowed; border:1px solid var(--color-outline-variant); display:inline-flex; align-items:center; gap:6px;" disabled title="${t3(lang, 'System Admin required', 'System Admin သာ ပြီးပြတ်နိုင်ပါသည်', 'System Admin権限が必要')}">
                    ${getIcon('lock', 12)} ${t3(lang, 'Resolve', 'ပြီးပြတ်', '対応完了')}
                  </button>
                `
              ) : `
                <span style="font-size:12px; color:var(--color-success); font-weight:600; display:inline-flex; align-items:center; gap:4px;">
                  ${getIcon('checkCircle', 14)} ${t3(lang, 'Resolved', 'ပြီးပြတ်ပြီး', '対応済')}
                </span>
              `}
            </div>
          </div>
        </div>
      `;
    }).join('') : `
      <div style="padding:24px 16px; text-align:center; color:var(--color-on-surface-variant); font-size:13px; background:var(--color-bg); border-radius:8px;">
        <div style="color:var(--color-outline); margin-bottom:6px;">${getIcon('clipboard', 24)}</div>
        <span>${I18n.t('msg_empty_queue')}</span>
      </div>
    `;

    const isCollapsedEmptyState = (openNotifs.length === 0 && !notifShowResolved && !notifSectionExpanded);
    const openBadgeStyle = hasCriticalNotif
      ? 'background:var(--color-error-container); color:var(--color-on-error-container); border:1px solid var(--color-error);'
      : 'background:var(--color-warning-container); color:var(--color-warning); border:1px solid var(--color-warning);';

    const notifPaginationHtml = totalMatchedNotifs > 10 ? `
      <div class="ad01-notif-pagination">
        <span style="font-size:12px; color:var(--color-outline); font-family:'Inter',sans-serif;">
          ${t3(lang, `Showing ${visibleNotifs.length} of ${totalMatchedNotifs} notifications`, `အသိပေးချက် ${totalMatchedNotifs} ခုအနက် ${visibleNotifs.length} ခု ဖော်ပြထားသည်`, `${totalMatchedNotifs} 件中 ${visibleNotifs.length} 件を表示中`)}
        </span>
        <button class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:700; color:var(--color-primary); border:1px solid var(--color-outline-variant); border-radius:8px; padding:6px 14px; display:inline-flex; align-items:center; gap:6px; cursor:pointer;" onclick="ScreenAD01.toggleNotifShowAll()">
          ${getIcon(notifShowAll ? 'chevronUp' : 'chevronDown', 14)}
          ${notifShowAll ? I18n.t('ad01_show_less') : I18n.t('ad01_show_more', { n: totalMatchedNotifs - 10 })}
        </button>
      </div>
    ` : '';

    const adminNotificationsHtml = isCollapsedEmptyState ? `
      <div class="ad01-table-wrapper" style="padding:16px 20px; display:flex; justify-content:space-between; align-items:center; background:var(--color-surface); border:1px solid var(--color-surface-container); border-radius:12px; flex-wrap:wrap; gap:12px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="width:36px; height:36px; border-radius:8px; background:var(--color-surface-container); color:var(--color-on-surface-variant); display:flex; align-items:center; justify-content:center;">
            ${getIcon('bell', 20)}
          </div>
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-family:'Outfit', sans-serif; font-size:16px; font-weight:700; color:var(--color-on-surface);">
                ${t3(lang, 'Action Required Notifications', 'တာဝန်ရှိသူ ဆောင်ရွက်ရန် အသိပေးချက်များ', '要対応通知キュー')}
              </span>
              <span style="font-size:12px; font-weight:700; padding:3px 10px; border-radius:9999px; background:var(--color-surface-container-high); color:var(--color-on-surface-variant); white-space:nowrap; flex-shrink:0; line-height:1.4; display:inline-flex; align-items:center;">
                0 ${t3(lang, 'open', 'ခု', '件')}
              </span>
            </div>
            <div style="font-size:12px; color:var(--color-outline); margin-top:2px;">
              • ${I18n.t('msg_empty_queue')}
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
          <button class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:600; padding:6px 14px; border:1px solid var(--color-outline-variant); border-radius:8px; color:var(--color-primary); display:inline-flex; align-items:center; gap:6px; cursor:pointer;" onclick="ScreenAD01.toggleNotifSectionExpand()">
            ${getIcon('chevronDown', 14)} ${t3(lang, 'Expand / History', 'အသေးစိတ်ကြည့်မည် / မှတ်တမ်း', '履歴を展開')}
          </button>
        </div>
      </div>
    ` : `
      <div class="ad01-table-wrapper">
        <div class="ad01-section-header" style="display:flex; justify-content:space-between; align-items:center; padding:18px 24px; border-bottom:1px solid var(--color-surface-container); flex-wrap:wrap; gap:12px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <div style="width:36px; height:36px; border-radius:8px; background:var(--color-primary-container); color:var(--color-primary); display:flex; align-items:center; justify-content:center;">
              ${getIcon('bell', 20)}
            </div>
            <div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h2 style="font-family:'Outfit', sans-serif; font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0; line-height:1.3;">
                  ${t3(lang, 'Action Required Notifications', 'တာဝန်ရှိသူ ဆောင်ရွက်ရန် အသိပေးချက်များ', '要対応通知キュー')}
                </h2>
                <span style="font-size:12px; font-weight:700; padding:2px 8px; border-radius:9999px; white-space:nowrap; flex-shrink:0; line-height:1.4; display:inline-flex; align-items:center; ${openBadgeStyle}">
                  ${openNotifs.length} ${t3(lang, 'open', 'ခု ဖွင့်ထား', '件 未対応')}
                </span>
              </div>
              <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:2px;">
                ${t3(lang, 'Platform governance alerts & manual intervention queue', 'တာဝန်ရှိသူများ လက်တွေ့ဝင်ရောက်ဖြေရှင်းရမည့် အရေးပေါ် လုပ်ငန်းစဉ်များ', '運営介入が必要な通知・アラート一覧')}
              </div>
            </div>
          </div>

          <div class="ad01-controls-row" style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <div class="ad01-pill-group">
              <button class="ad01-pill-btn ${notifFilterCategory === 'ALL' ? 'active' : ''}" onclick="ScreenAD01.setNotifFilter('ALL')">
                ${t3(lang, 'All', 'အားလုံး', 'すべて')} (${openNotifs.length})
              </button>
              <button class="ad01-pill-btn ${notifFilterCategory === 'CONTRACTS' ? 'active' : ''}" onclick="ScreenAD01.setNotifFilter('CONTRACTS')">
                ${t3(lang, 'Contracts', 'စာချုပ်/ငွေတောင်း', '契約・請求')} (${openContractsCount})
              </button>
              <button class="ad01-pill-btn ${notifFilterCategory === 'SHOPS' ? 'active' : ''}" onclick="ScreenAD01.setNotifFilter('SHOPS')">
                ${t3(lang, 'Shops', 'ဆိုင်များ', '店舗')} (${openShopsCount})
              </button>
              <button class="ad01-pill-btn ${notifFilterCategory === 'SYSTEM' ? 'active' : ''}" onclick="ScreenAD01.setNotifFilter('SYSTEM')">
                ${t3(lang, 'System', 'စနစ်', 'システム')} (${openSystemCount})
              </button>
            </div>

            <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:var(--color-on-surface-variant); cursor:pointer; user-select:none; font-family:'Inter',sans-serif;">
              <input type="checkbox" ${notifShowResolved ? 'checked' : ''} onchange="ScreenAD01.toggleShowResolved(this.checked)" style="accent-color:var(--color-primary); cursor:pointer;">
              <span>${t3(lang, 'Show Resolved (30d)', 'ပြီးပြတ်ပြီး ပြမည် (ရက် ၃၀)', '対応済を表示（過去30日）')}</span>
            </label>

            ${openNotifs.length === 0 ? `
              <button class="btn btn-ghost btn-sm" style="font-size:12px; padding:4px 8px; border:1px solid var(--color-outline-variant); border-radius:6px; color:var(--color-on-surface-variant); display:inline-flex; align-items:center; gap:4px; cursor:pointer;" onclick="ScreenAD01.toggleNotifSectionExpand()">
                ${getIcon('chevronUp', 12)} ${t3(lang, 'Collapse', 'ကျဉ်းမည်', '閉じる')}
              </button>
            ` : ''}
          </div>
        </div>

        <div class="ad01-table-container ad01-table-desktop">
          <table class="data-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg); border-bottom:1px solid var(--color-outline-variant); font-size:12px; text-align:left; color:var(--color-on-surface-variant); font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.02em;">
                <th style="padding:14px 16px;">${t3(lang, 'Severity / Type', 'အဆင့်အတန်း / အမျိုးအစား', '重要度 / 種別')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Target & Summary', 'ပစ်မှတ်နှင့် အနှစ်ချုပ်', '対象・概要')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Due Date', 'သတ်မှတ်ရက်', '対応期限')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Mail', 'အီးမေးလ်', 'メール送信')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Created', 'အချိန်', '発生日時')}</th>
                <th style="padding:14px 16px; text-align:right;">${t3(lang, 'Actions', 'လုပ်ဆောင်ချက်', '操作')}</th>
              </tr>
            </thead>
            <tbody>
              ${notifRowsHtml}
            </tbody>
          </table>
        </div>

        <div class="ad01-logs-mobile">
          ${mobileNotifCardsHtml}
        </div>
        ${notifPaginationHtml}
      </div>
    `;

    // 3. System KPI Cards (BD §3.31 ③ — Computed dynamically from MockData + platformMetrics baseline)
    const restaurants = (typeof MockData !== 'undefined' && MockData.restaurants) ? MockData.restaurants : [];
    const endUsers = (typeof MockData !== 'undefined' && MockData.adminUsers) ? MockData.adminUsers : [];
    const userResList = (typeof MockData !== 'undefined' && MockData.reservations) ? MockData.reservations : [];
    const shopResList = (typeof MockData !== 'undefined' && MockData.shopReservations) ? MockData.shopReservations : [];
    const pm = (typeof MockData !== 'undefined' && MockData.platformMetrics) ? MockData.platformMetrics : {
      activeShopsHistoricalOffset: 149,
      previousMonthActiveShops: 144,
      activeUsersHistoricalOffset: 14274,
      previousMonthActiveUsers: 12750,
      dailyBookingsHistoricalOffset: 1409,
      previousDayBookings: 1340,
      peakHoursOccupancyPct: 88
    };

    const activeShopsCount = pm.activeShopsHistoricalOffset + restaurants.filter(r => r.status === 'active').length;
    const shopsMomPct = pm.previousMonthActiveShops > 0
      ? Math.round(((activeShopsCount - pm.previousMonthActiveShops) / pm.previousMonthActiveShops) * 100)
      : 0;
    const shopsMomSign = shopsMomPct >= 0 ? `+${shopsMomPct}%` : `${shopsMomPct}%`;

    const activeUsersCount = pm.activeUsersHistoricalOffset + endUsers.filter(u => u.status === 'active' && !u.deleted_at).length;
    const usersMomPct = pm.previousMonthActiveUsers > 0
      ? Math.round(((activeUsersCount - pm.previousMonthActiveUsers) / pm.previousMonthActiveUsers) * 100)
      : 0;
    const usersMomSign = usersMomPct >= 0 ? `+${usersMomPct}%` : `${usersMomPct}%`;

    const todaySampleResCount = userResList.length + shopResList.filter(r => r.date === '2026-07-20').length;
    const dailyBookingsCount = pm.dailyBookingsHistoricalOffset + todaySampleResCount;
    const bookingsDodPct = pm.previousDayBookings > 0
      ? Math.round(((dailyBookingsCount - pm.previousDayBookings) / pm.previousDayBookings) * 100)
      : 0;
    const bookingsDodSign = bookingsDodPct >= 0 ? `+${bookingsDodPct}%` : `${bookingsDodPct}%`;

    const statsHtml = `
      <div class="ad01-kpi-grid">
        <div class="ad01-card ad01-kpi-card">
          <div class="ad01-kpi-header">
            <span class="ad01-kpi-label">${t3(lang, 'Active Shops', 'လည်ပတ်နေသော ဆိုင်များ', '稼働中店舗数')}</span>
            <span class="ad01-kpi-icon" style="background:var(--color-info-container); color:var(--color-info); padding:8px; border-radius:10px;">${getIcon('store', 20)}</span>
          </div>
          <div class="ad01-kpi-value">${activeShopsCount.toLocaleString()} <span style="font-size:16px; font-weight:600; color:var(--color-outline);">${t3(lang, 'Shops', 'ဆိုင်', '店舗')}</span></div>
          <div class="ad01-kpi-footer">
            <span style="background:var(--color-success-container); color:var(--color-success); border:1px solid var(--color-outline-variant); padding:2px 7px; border-radius:6px; font-weight:700; display:inline-flex; align-items:center; gap:2px; font-size:12px;">
              ${getIcon('trending', 12)} ${shopsMomSign}
            </span>
            <span style="font-size:12px; color:var(--color-on-surface-variant); margin-left:4px;">${t3(lang, 'MoM (Active shops only)', 'လအလိုက် တိုးတက်မှု (တက်ကြွဆိုင်များသာ)', '前月比（稼働店舗）')}</span>
          </div>
        </div>

        <div class="ad01-card ad01-kpi-card">
          <div class="ad01-kpi-header">
            <span class="ad01-kpi-label">${t3(lang, 'Total Users', 'စုစုပေါင်း သုံးစွဲသူများ', '総会員ユーザー数')}</span>
            <span class="ad01-kpi-icon" style="background:var(--color-success-container); color:var(--color-success); padding:8px; border-radius:10px;">${getIcon('users', 20)}</span>
          </div>
          <div class="ad01-kpi-value">${activeUsersCount.toLocaleString()} <span style="font-size:16px; font-weight:600; color:var(--color-outline);">${t3(lang, 'Users', 'ဦး', '名')}</span></div>
          <div class="ad01-kpi-footer">
            <span style="background:var(--color-success-container); color:var(--color-success); border:1px solid var(--color-outline-variant); padding:2px 7px; border-radius:6px; font-weight:700; display:inline-flex; align-items:center; gap:2px; font-size:12px;">
              ${getIcon('trending', 12)} ${usersMomSign}
            </span>
            <span style="font-size:12px; color:var(--color-on-surface-variant); margin-left:4px;">${t3(lang, 'MoM (Active users only)', 'လအလိုက် တိုးတက်မှု (တက်ကြွအကောင့်များသာ)', '前月比（有効会員のみ）')}</span>
          </div>
        </div>

        <div class="ad01-card ad01-kpi-card">
          <div class="ad01-kpi-header">
            <span class="ad01-kpi-label">${t3(lang, 'Daily Reservations', 'နေ့စဉ် ဘွတ်ကင်များ', '本日の予約数')}</span>
            <span class="ad01-kpi-icon" style="background:var(--color-warning-container); color:var(--color-warning); padding:8px; border-radius:10px;">${getIcon('calendar', 20)}</span>
          </div>
          <div class="ad01-kpi-value">${dailyBookingsCount.toLocaleString()} <span style="font-size:16px; font-weight:600; color:var(--color-outline);">${t3(lang, 'Bookings', 'ခု', '件')}</span></div>
          <div class="ad01-kpi-footer" style="flex-wrap:wrap; gap:6px;">
            <span style="background:var(--color-success-container); color:var(--color-success); border:1px solid var(--color-outline-variant); padding:2px 7px; border-radius:6px; font-weight:700; display:inline-flex; align-items:center; gap:2px; font-size:12px;">
              ${getIcon('trending', 12)} ${bookingsDodSign} ${t3(lang, 'DoD', 'ယမန်နေ့ထက်', '前日比')}
            </span>
            <span style="font-size:12px; color:var(--color-on-surface-variant); font-weight:500;">
              ${t3(lang, 'Peak:', 'သိပ်သည်းဆ:', 'ピーク稼働:')} <strong style="color:var(--color-primary);">${pm.peakHoursOccupancyPct}%</strong>
            </span>
          </div>
        </div>

        <div class="ad01-card ad01-kpi-card">
          <div class="ad01-kpi-header">
            <span class="ad01-kpi-label">${t3(lang, 'Pending Approvals', 'စိစစ်ဆဲ ဆိုင်လျှောက်လွှာများ', '審査待ち店舗数')}</span>
            <span class="ad01-kpi-icon" style="background:var(--color-secondary-container); color:var(--color-secondary); padding:8px; border-radius:10px;">${getIcon('clock', 20)}</span>
          </div>
          <div class="ad01-kpi-value">0 <span style="font-size:16px; font-weight:600; color:var(--color-outline);">${t3(lang, 'Shops', 'ဆိုင်', '店舗')}</span></div>
          <div class="ad01-kpi-footer">
            <span style="font-size:12px; color:var(--color-outline); font-weight:500;">
              ${t3(lang, 'Direct onboarding active', 'တိုက်ရိုက် စာရင်းသွင်းစနစ် အသုံးပြုနေသည်', '運営代行登録モード運用中')}
            </span>
          </div>
        </div>
      </div>
    `;

    // 4. Regional Distribution Analytics & Leaflet Map Data (BD §3.31 ④: MockData.areas + active restaurants lat/lng)
    const areasMaster = (typeof MockData !== 'undefined' && MockData.areas) ? MockData.areas : [];
    const activeAreas = areasMaster.filter(a => a.is_active && (a.active_shop_count || 0) > 0);
    const totalAllAreaShops = activeAreas.reduce((sum, a) => sum + (a.active_shop_count || 0), 0) || activeShopsCount;

    const filteredRegions = selectedRegionZone === 'ALL'
      ? activeAreas
      : activeAreas.filter(a => a.zone === selectedRegionZone || (selectedRegionZone === 'YGN' && a.region === 'Yangon') || (selectedRegionZone === 'MDY' && a.region === 'Mandalay'));
    const zoneTotalShops = filteredRegions.reduce((sum, a) => sum + (a.active_shop_count || 0), 0);

    const regionRowsHtml = filteredRegions.map(area => {
      const count = area.active_shop_count || 0;
      const sharePct = totalAllAreaShops > 0 ? Math.round((count / totalAllAreaShops) * 100) : 0;
      const areaLabel = t3(lang, area.name, area.name_mm, area.name_ja);
      return `
        <div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-weight:500; font-size:13px; font-family:'Inter',sans-serif; color:var(--color-on-surface-variant);">
            <span>${areaLabel}</span>
            <strong style="color:var(--color-on-surface); font-family:'Outfit',sans-serif;">${count} ${t3(lang, 'Shops', 'ဆိုင်', '店舗')} (${sharePct}%)</strong>
          </div>
          <div style="background:var(--color-surface-container); height:7px; border-radius:9999px; overflow:hidden;">
            <div style="background:${area.color || 'var(--color-primary)'}; width:${sharePct}%; height:100%; border-radius:9999px; transition:width 0.5s ease;"></div>
          </div>
        </div>
      `;
    }).join('');

    const zoneBadgeText = selectedRegionZone === 'ALL'
      ? t3(lang, 'All Clusters (Yangon & Mandalay)', 'ဇုန်အားလုံး (ရန်ကုန်နှင့် မန္တလေး)', '全エリア（ヤンゴン・マンダレー）')
      : selectedRegionZone === 'YGN'
      ? t3(lang, 'Yangon Metropolitan Hub', 'ရန်ကုန် မြို့ပြဇုန်', 'ヤンゴン都市圏')
      : t3(lang, 'Mandalay Hub', 'မန္တလေးဇုန်', 'マンダレー圏');

    const geoHtml = `
      <div class="ad01-card" style="padding:24px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:10px;">
          <div>
            <h2 style="font-family:'Outfit', sans-serif; font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
              <span style="color:var(--color-primary);">${getIcon('mapPin', 20)}</span>
              ${t3(lang, 'Geographic Density & Area Analytics', 'ဒေသအလိုက် ဆိုင်နှင့် ဘွတ်ကင် သိပ်သည်းဆ', 'エリア別店舗・予約分布')}
            </h2>
            <p style="font-size:12.5px; color:var(--color-on-surface-variant); margin:4px 0 0 0;">
              ${t3(lang, 'Interactive Leaflet map plotting active restaurant coordinates and township shares', 'တက်ကြွဆိုင်တည်နေရာများနှင့် မြို့နယ်အလိုက် ခွဲခြမ်းစိတ်ဖြာမှု', '稼働店舗の位置情報とエリア別構成比')}
            </p>
          </div>

          <div class="ad01-pill-group">
            <button class="ad01-pill-btn ${selectedRegionZone === 'ALL' ? 'active' : ''}" onclick="ScreenAD01.setRegionZone('ALL')">
              ${I18n.t('ad01_all_zones')}
            </button>
            <button class="ad01-pill-btn ${selectedRegionZone === 'YGN' ? 'active' : ''}" onclick="ScreenAD01.setRegionZone('YGN')">
              ${I18n.t('ad01_yangon')}
            </button>
            <button class="ad01-pill-btn ${selectedRegionZone === 'MDY' ? 'active' : ''}" onclick="ScreenAD01.setRegionZone('MDY')">
              ${I18n.t('ad01_mandalay')}
            </button>
          </div>
        </div>

        <div class="ad01-geo-grid">
          <div id="admin-geo-map-wrapper" class="ad01-map-container">
            <div id="admin-geo-map" class="ad01-map-canvas"></div>
            <button type="button" class="ad01-map-reset-btn" onclick="ScreenAD01.resetMapView()" title="${t3(lang, 'Reset Map View', 'မြေပုံအစနေရာပြန်ထားရန်', '表示をリセット')}">
              ${getIcon('refresh', 13)} ${t3(lang, 'Reset', 'ပြန်စ', 'リセット')}
            </button>
            <div class="ad01-map-status-pill">
              <span style="color:var(--color-secondary); display:inline-flex; flex-shrink:0;">${getIcon('mapPin', 12)}</span>
              <span style="overflow:hidden; text-overflow:ellipsis;">${zoneBadgeText} • ${filteredRegions.length} ${t3(lang, filteredRegions.length === 1 ? 'Township' : 'Townships', 'မြို့နယ်', 'エリア')} • ${zoneTotalShops} ${t3(lang, zoneTotalShops === 1 ? 'Shop' : 'Shops', 'ဆိုင်', '店舗')}</span>
            </div>
          </div>

          <div class="ad01-region-panel">
            <div style="font-family:'Outfit', sans-serif; font-weight:700; color:var(--color-on-surface); margin-bottom:14px; border-bottom:1px solid var(--color-surface-container); padding-bottom:8px; font-size:14px; display:flex; justify-content:space-between; align-items:center;">
              <span>${t3(lang, 'Regional Density Breakdown', 'ဒေသအလိုက် သိပ်သည်းဆ', 'エリア別内訳')}</span>
              <span style="font-size:12px; color:var(--color-on-surface-variant); font-weight:500; font-family:'Inter',sans-serif;">${zoneTotalShops} ${t3(lang, 'Total Shops', 'စုစုပေါင်းဆိုင်', '店舗合計')}</span>
            </div>

            <div style="display:flex; flex-direction:column; gap:12px;">
              ${regionRowsHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    // 5. System Health Summary (BD §3.31 ⑤: Pkg 1 status badge + diagnostic scan with compact result strip)
    const healthBadgeHtml = batchAlertActive
      ? `<span class="ad01-badge-dot ad01-badge-dot--warning" style="padding:6px 14px; font-size:12px;">
          ${t3(lang, 'Operational (1 Background Warning)', 'ပင်မဝန်ဆောင်မှုများ ပုံမှန် (နောက်ခံသတိပေးချက် ၁ ခု ရှိ)', '一部警告あり（1件のバッチ警告）')}
        </span>`
      : `<span class="ad01-badge-dot ad01-badge-dot--success" style="padding:6px 14px; font-size:12px;">
          ${t3(lang, 'All Systems Operational', 'စနစ်အားလုံး ပုံမှန်လည်ပတ်နေသည်', '全システム正常稼働中')}
        </span>`;

    const diagResultStripHtml = lastDiagnosticResult ? `
      <div class="ad01-diag-strip animate-fade-in">
        <div class="ad01-diag-chips">
          ${lastDiagnosticResult.services.map(svc => `
            <span class="ad01-diag-chip">
              ${getIcon('checkCircle', 13)} ${t3(lang, svc.en, svc.mm, svc.ja)}
            </span>
          `).join('')}
        </div>
        <span style="font-size:12px; color:var(--color-on-surface-variant); font-family:'Inter',sans-serif;">
          ${I18n.t('ad01_diag_checked_at', { time: lastDiagnosticResult.checkedAt })}
        </span>
      </div>
    ` : '';

    const healthSummaryHtml = `
      <div class="ad01-card" style="padding:24px;">
        <div class="ad01-section-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <h2 style="font-family:'Outfit', sans-serif; font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
              <span style="color:var(--color-primary);">${getIcon('shield', 20)}</span>
              ${t3(lang, 'System Health Summary', 'စနစ်ကျန်းမာရေးနှင့် လည်ပတ်မှုအခြေအနေ', 'システム稼働状況サマリー')}
            </h2>
            <div style="font-size:12.5px; color:var(--color-on-surface-variant); margin-top:4px;">
              ${t3(lang, 'Overall service operational status and connectivity checks · Monitoring: Uptime Kuma (Pkg1 shows batch alert banner & overall status badge only)', 'အလုံးစုံအခြေအနေကို စစ်ဆေးခြင်း · Monitoring: Uptime Kuma (Pkg1 တွင် batch သတိပေးဘန်နာနှင့် ခြုံငုံအခြေအနေ badge သာ ပါဝင်သည်)', '全体稼働ステータスおよび接続診断チェック · 監視元: Uptime Kuma（Pkg1はバッチ警告バナーと全体バッジのみ）')}
            </div>
          </div>

          <div class="ad01-health-actions" style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" style="font-size:12px; font-weight:600; font-family:'Inter',sans-serif; border-radius:8px; background:var(--color-surface); color:var(--color-primary); border:1px solid var(--color-outline-variant); padding:8px 16px; cursor:pointer; display:inline-flex; align-items:center; gap:6px;" onclick="ScreenAD01.runHealthDiagnostic()" ${isRunningDiagnostic ? 'disabled' : ''}>
              ${isRunningDiagnostic
                ? `${getIcon('refresh', 14)} ${t3(lang, 'Running Diagnostic...', 'စစ်ဆေးနေပါသည်...', '診断実行中...')}`
                : `${getIcon('refresh', 14)} ${t3(lang, 'Run Diagnostic Scan', 'စနစ်စစ်ဆေးမည်', '接続診断を実行')}`}
            </button>
            ${healthBadgeHtml}
          </div>
        </div>
        ${diagResultStripHtml}
      </div>
    `;

    // 6. Recent Audit Logs Table (BD §3.31 ⑥: Severity -> Operator -> Action -> Target -> Shop -> Timestamp)
    const auditLogs = (typeof MockData !== 'undefined' && MockData.auditLogs) ? MockData.auditLogs : [];
    const oneDayMs = 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    const emergency24hCount = auditLogs.filter(log => {
      if (log.severity !== 'critical') return false;
      const logTime = new Date(log.created_at || log.timestamp).getTime();
      return Math.abs(ANCHOR_REF_MS - logTime) <= oneDayMs;
    }).length;

    const recent7DaysLogs = auditLogs.filter(log => {
      const logTime = new Date(log.created_at || log.timestamp).getTime();
      return Math.abs(ANCHOR_REF_MS - logTime) <= sevenDaysMs;
    });

    const filteredLogs = recent7DaysLogs.filter(log => {
      if (auditFilterCategory === 'ALL') return true;
      if (auditFilterCategory === 'EMERGENCY') return log.severity === 'critical';
      if (auditFilterCategory === 'SHOPS') return log.category === 'shop' || log.category === 'billing';
      if (auditFilterCategory === 'SECURITY') return log.category === 'auth' || log.category === 'data_access' || log.target_type === 'admin_users';
      return true;
    });

    const pagedRecentLogs = filteredLogs.slice(0, 10);

    // Desktop 6-Column Table Rows (BD §3.31 ⑥ column order: Severity -> Operator -> Action -> Target Entity -> Shop -> Timestamp)
    const activityRows = pagedRecentLogs.length > 0 ? pagedRecentLogs.map(log => `
      <tr class="ad01-table-row" onclick="ScreenAD01.navigateToLogDetail('${log.id}')" style="border-bottom:1px solid var(--color-surface-container); transition:background 0.15s ease;" title="${t3(lang, 'Click to inspect detail drawer', 'အသေးစိတ်ကြည့်ရန် နှိပ်ပါ', 'クリックして詳細を表示')}">
        <td style="padding:14px 16px; vertical-align:middle;">
          ${getSeverityBadge(log.severity, lang)}
        </td>

        <td style="padding:14px 16px; vertical-align:middle;">
          <div style="font-weight:700; font-family:'Outfit',sans-serif; color:var(--color-on-surface); font-size:13.5px; line-height:1.3;">
            ${log.actor_name || log.operator || t3(lang, 'System', 'စနစ်', 'システム')}
          </div>
          <div style="font-size:12px; color:var(--color-outline); font-family:'Inter',sans-serif; margin-top:2px;">
            ${formatActorType(log.actor_type, lang)}
          </div>
        </td>

        <td style="padding:14px 16px; vertical-align:middle;">
          ${getActionBadge(log.action || log.type, lang)}
        </td>

        <td style="padding:14px 16px; vertical-align:middle; font-size:13px; color:var(--color-on-surface-variant); font-family:'Inter',sans-serif;">
          <div style="font-weight:600; color:var(--color-on-surface); line-height:1.3;">
            ${log.target_name || log.target || '—'}
          </div>
        </td>

        <td style="padding:14px 16px; vertical-align:middle; font-size:12.5px; font-family:'Inter',sans-serif; color:var(--color-on-surface-variant);">
          ${log.shop_id ? `<span style="font-weight:600; color:var(--color-primary); background:var(--color-surface-container); padding:3px 8px; border-radius:6px; font-size:12px;">${getShopName(log.shop_id)}</span>` : '<span style="color:var(--color-outline);">—</span>'}
        </td>

        <td style="padding:14px 16px; vertical-align:middle; font-size:12px; color:var(--color-outline); font-family:'Inter',sans-serif; white-space:nowrap;" title="${formatYangonTime(log.created_at || log.timestamp)}">
          <span style="border-bottom:1px dotted var(--color-outline); cursor:help;">
            ${MockData.timeAgo ? MockData.timeAgo(log.created_at || log.timestamp) : (log.created_at || log.timestamp)}
          </span>
        </td>
      </tr>
    `).join('') : `
      <tr>
        <td colspan="6" style="padding:36px 20px; text-align:center; color:var(--color-on-surface-variant); font-family:'Inter',sans-serif; font-size:14px; background:var(--color-bg);">
          <div style="color:var(--color-outline); margin-bottom:8px;">${getIcon('clipboard', 28)}</div>
          <span>${t3(lang, 'No operation logs found for this category.', 'ဤအမျိုးအစားအတွက် မှတ်တမ်းများ မရှိပါ။', '該当する操作ログはありません。')}</span>
        </td>
      </tr>
    `;

    // Mobile Responsive Card List
    const mobileCardsHtml = pagedRecentLogs.length > 0 ? pagedRecentLogs.map(log => `
      <div class="ad01-log-card" onclick="ScreenAD01.navigateToLogDetail('${log.id}')">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          ${getSeverityBadge(log.severity, lang)}
          <span style="font-size:12px; color:var(--color-outline); font-family:'Inter',sans-serif;" title="${formatYangonTime(log.created_at || log.timestamp)}">
            ${MockData.timeAgo ? MockData.timeAgo(log.created_at || log.timestamp) : (log.created_at || log.timestamp)}
          </span>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; margin:4px 0;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div>${getActionBadge(log.action || log.type, lang)}</div>
            ${log.shop_id ? `<span style="font-weight:600; color:var(--color-primary); font-size:12px; background:var(--color-surface-container); padding:3px 8px; border-radius:6px;">${getShopName(log.shop_id)}</span>` : ''}
          </div>
          <div style="font-size:13px; font-weight:600; color:var(--color-on-surface); line-height:1.4; word-break:break-word;">
            ${log.target_name || log.target || '—'}
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--color-on-surface-variant); border-top:1px dashed var(--color-outline-variant); padding-top:8px; margin-top:2px;">
          <span>
            <strong>${log.actor_name || log.operator || t3(lang, 'System', 'စနစ်', 'システム')}</strong>
            <span style="color:var(--color-outline);">(${formatActorType(log.actor_type, lang)})</span>
          </span>
          ${!log.shop_id ? '<span style="color:var(--color-outline);">—</span>' : ''}
        </div>
      </div>
    `).join('') : `
      <div style="padding:28px 16px; text-align:center; color:var(--color-on-surface-variant); font-size:13.5px; background:var(--color-bg); border-radius:8px;">
        <div style="color:var(--color-outline); margin-bottom:8px;">${getIcon('clipboard', 28)}</div>
        <span>${t3(lang, 'No operation logs found for this category.', 'ဤအမျိုးအစားအတွက် မှတ်တမ်းများ မရှိပါ။', '該当する操作ログはありません。')}</span>
      </div>
    `;

    // Category Query Mapping for "View Full Audit Trail" deep link (ACTN-008)
    const fullAuditUrl = auditFilterCategory === 'EMERGENCY'
      ? '#/admin/audit-log?severity=critical'
      : auditFilterCategory === 'SHOPS'
      ? '#/admin/audit-log?category=shop'
      : auditFilterCategory === 'SECURITY'
      ? '#/admin/audit-log?category=security'
      : '#/admin/audit-log';

    const activityTableHtml = `
      <div class="ad01-table-wrapper">
        <div class="ad01-section-header" style="display:flex; justify-content:space-between; align-items:center; padding:20px 24px; border-bottom:1px solid var(--color-surface-container); flex-wrap:wrap; gap:10px;">
          <div>
            <h2 style="font-family:'Outfit', sans-serif; font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0; display:flex; align-items:center; gap:8px;">
              <span style="color:var(--color-primary);">${getIcon('clipboard', 20)}</span>
              ${t3(lang, 'Recent Audit Logs & System Operations', 'လတ်တလော စီမံခန့်ခွဲမှု မှတ်တမ်းများ', '直近の運用・監査ログ')}
            </h2>
            <div style="font-size:12px; color:var(--color-on-surface-variant); margin-top:4px;">
              ${t3(lang, 'Real-time platform governance and security audit trail (Last 7 Days)', 'လတ်တလော စီမံခန့်ခွဲမှုနှင့် လုံခြုံရေးဆိုင်ရာ လုပ်ဆောင်ချက် မှတ်တမ်းများ (ရက် ၇ ရက်အတွင်း)', 'プラットフォーム運用・セキュリティ操作履歴（直近7日間）')}
            </div>
          </div>

          <div class="ad01-pill-group">
            <button class="ad01-pill-btn ${auditFilterCategory === 'ALL' ? 'active' : ''}" onclick="ScreenAD01.setAuditFilter('ALL')">
              ${t3(lang, 'All', 'အားလုံး', 'すべて')}
            </button>
            <button class="ad01-pill-btn ${auditFilterCategory === 'EMERGENCY' ? 'active' : ''}" onclick="ScreenAD01.setAuditFilter('EMERGENCY')">
              ${t3(lang, 'Emergency', 'အရေးပေါ်', '緊急')}
              ${emergency24hCount > 0 ? `<span style="background:var(--color-error); color:var(--color-surface); font-size:11px; padding:1px 6px; border-radius:9999px; margin-left:4px; font-weight:700;">${emergency24hCount}</span>` : ''}
            </button>
            <button class="ad01-pill-btn ${auditFilterCategory === 'SHOPS' ? 'active' : ''}" onclick="ScreenAD01.setAuditFilter('SHOPS')">
              ${t3(lang, 'Shops', 'ဆိုင်များ', '店舗')}
            </button>
            <button class="ad01-pill-btn ${auditFilterCategory === 'SECURITY' ? 'active' : ''}" onclick="ScreenAD01.setAuditFilter('SECURITY')">
              ${t3(lang, 'Security', 'လုံခြုံရေး', 'セキュリティ')}
            </button>
          </div>
        </div>

        <div class="ad01-table-container ad01-table-desktop">
          <table class="data-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg); border-bottom:1px solid var(--color-outline-variant); font-size:12px; text-align:left; color:var(--color-on-surface-variant); font-weight:600; font-family:'Inter',sans-serif; letter-spacing:0.02em;">
                <th style="padding:14px 16px;">${t3(lang, 'Severity', 'အရေးကြီးမှု', '重要度')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Operator', 'လုပ်ဆောင်သူ', '操作者')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Action', 'လုပ်ဆောင်မှု', '操作内容')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Target Entity', 'ပစ်မှတ်', '対象')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Shop', 'ဆိုင်', '店舗')}</th>
                <th style="padding:14px 16px;">${t3(lang, 'Timestamp', 'အချိန်', '日時')}</th>
              </tr>
            </thead>
            <tbody>
              ${activityRows}
            </tbody>
          </table>
        </div>

        <div class="ad01-logs-mobile">
          ${mobileCardsHtml}
        </div>

        <div class="ad01-table-footer" style="padding:14px 24px; background:var(--color-bg); border-top:1px solid var(--color-surface-container); display:flex; justify-content:space-between; align-items:center; font-size:12.5px;">
          <span style="color:var(--color-outline); font-family:'Inter',sans-serif;">
            ${t3(lang, `Showing top ${Math.min(filteredLogs.length, 10)} of ${auditLogs.length} audit entries`, `လတ်တလော မှတ်တမ်း ${Math.min(filteredLogs.length, 10)} ခု ဖော်ပြထားသည်`, `全 ${auditLogs.length} 件中 上位 ${Math.min(filteredLogs.length, 10)} 件を表示`)}
          </span>
          <a href="${fullAuditUrl}" style="font-weight:700; color:var(--color-primary); text-decoration:none; display:inline-flex; align-items:center; gap:4px;">
            ${t3(lang, 'View Full Audit Trail', 'မှတ်တမ်းအားလုံး ကြည့်ရှုမည်', 'すべての監査ログを見る')} ${getIcon('arrowRight', 14)}
          </a>
        </div>
      </div>
    `;

    // Modal for Marking Notification as Resolved (BD §3.31 ⑦ + ACTN-009 fixed close icon)
    const activeResolvingNotif = resolvingNotifId
      ? allNotifs.find(n => n.id === resolvingNotifId)
      : null;

    const resolveModalHtml = activeResolvingNotif ? `
      <div style="position:fixed; inset:0; z-index:9600; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.5); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); padding:16px;" onclick="ScreenAD01.closeResolveModal()">
        <div class="ad01-card ad01-modal-card" style="width:100%; max-width:520px; background:var(--color-surface); box-shadow:var(--shadow-xl); border:1px solid var(--color-outline-variant); padding:28px;" onclick="event.stopPropagation()">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--color-surface-container); padding-bottom:12px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="color:var(--color-primary);">${getIcon('checkCircle', 24)}</span>
              <div>
                <h3 style="font-family:'Outfit',sans-serif; font-size:18px; font-weight:700; color:var(--color-on-surface); margin:0;">
                  ${t3(lang, 'Resolve Notification', 'ဆောင်ရွက်ပြီးစီးကြောင်း မှတ်တမ်းတင်ခြင်း', '通知を対応完了にする')}
                </h3>
                <div style="font-size:12px; color:var(--color-outline); margin-top:2px;">
                  ${formatNotifTypeLabel(activeResolvingNotif.type, lang)}
                </div>
              </div>
            </div>
            <button class="btn btn-ghost btn-sm" aria-label="${t3(lang, 'Close', 'ပိတ်မည်', '閉じる')}" onclick="ScreenAD01.closeResolveModal()" style="border:none; background:transparent; cursor:pointer; color:var(--color-on-surface-variant);">
              ${getIcon('x', 20)}
            </button>
          </div>

          <div style="margin-bottom:16px;">
            <div style="font-size:13px; font-weight:700; color:var(--color-primary); margin-bottom:4px;">
              ${activeResolvingNotif.target_name}
            </div>
            <div style="font-size:12.5px; color:var(--color-on-surface-variant); background:var(--color-bg); padding:10px 12px; border-radius:8px; border:1px solid var(--color-surface-container);">
              ${getNotifSummary(activeResolvingNotif)}
            </div>
          </div>

          <div style="margin-bottom:20px;">
            <label style="display:block; font-size:12.5px; font-weight:700; color:var(--color-on-surface); margin-bottom:6px;">
              ${t3(lang, 'Resolution Note (Required)', 'ဆောင်ရွက်မှု မှတ်ချက် (မဖြစ်မနေ ဖြည့်သွင်းရန်)', '対応メモ（必須）')} <span style="color:var(--color-error);">*</span>
            </label>
            <textarea id="ad01-resolve-note-input" rows="3" placeholder="${t3(lang, 'e.g. Contacted owner on 11/20, agreed on Standard Plan upgrade.', 'ဥပမာ - ဆိုင်ပိုင်ရှင်ထံ ဖုန်းဖြင့်ဆက်သွယ်ပြီး Standard Plan ဖြင့် သဘောတူညီမှု ရယူပြီးပါပြီ။', '例：オーナーへ電話連絡し、Standardプランへの移行を確認済み。')}" style="width:100%; box-sizing:border-box; border:1px solid var(--color-outline); border-radius:8px; padding:10px 12px; font-family:'Inter',sans-serif; font-size:13px; outline:none; resize:vertical;"></textarea>
            <div style="font-size:12px; color:var(--color-outline); margin-top:4px;">
              ${t3(lang, 'Logged automatically to operation audit trail.', 'ဤလုပ်ဆောင်ချက်ကို operation_logs သို့ အလိုအလျောက် မှတ်တမ်းတင်ပါမည်။', 'この操作は監査ログ（resolve_admin_notification）に自動記録されます。')}
            </div>
          </div>

          <div class="ad01-modal-actions" style="display:flex; justify-content:flex-end; gap:10px; padding-top:14px; border-top:1px solid var(--color-surface-container);">
            <button class="btn btn-secondary btn-sm" onclick="ScreenAD01.closeResolveModal()">
              ${t3(lang, 'Cancel', 'မလုပ်တော့ပါ', 'キャンセル')}
            </button>
            <button class="btn btn-primary btn-sm" style="background:var(--color-primary); color:var(--color-surface); font-weight:700; padding:10px 18px;" onclick="ScreenAD01.submitResolveNotification('${activeResolvingNotif.id}')">
              ${getIcon('check', 14)} ${t3(lang, 'Confirm Resolution', 'ပြီးပြတ်ကြောင်း အတည်ပြုမည်', '対応完了を確定')}
            </button>
          </div>
        </div>
      </div>
    ` : '';

    const pageTitle = I18n.t('ad01_title');
    const pageSubtitle = I18n.t('ad01_subtitle');

    // BD §3.31 Authoritative Section Order: ① Header -> ② Batch Banner -> ⑦ Notifications -> ③ KPIs -> ④ Geo -> ⑤ Health -> ⑥ Audit Logs
    const content = `
      <div class="ad01-dashboard animate-fade-in">
        ${Components.pageHeader(pageTitle, pageSubtitle)}
        ${batchFailureBannerHtml}
        ${adminNotificationsHtml}
        ${statsHtml}
        ${geoHtml}
        ${healthSummaryHtml}
        ${activityTableHtml}
        ${resolveModalHtml}
      </div>
    `;

    App.renderAdminPage('admin', t3(lang, 'System Admin', 'စနစ်စီမံခန့်ခွဲမှု', 'システム管理'), content);

    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }

    setTimeout(() => ScreenAD01.initGeoMap(), 60);
  }

  function toggleIpWhitelist(status) {
    if (typeof status === 'undefined') {
      status = !ipWhitelisted;
    }
    ipWhitelisted = status;
    const lang = I18n.getLang();
    showToast(
      ipWhitelisted ? 'success' : 'error',
      ipWhitelisted
        ? t3(lang, 'IP Whitelisted', 'IP Whitelist ခွင့်ပြုပြီး', '許可IP確認済み')
        : t3(lang, 'IP Access Denied', 'IP ဝင်ရောက်ခွင့် ကန့်သတ်ထားသည်', 'IPアクセス拒否'),
      ipWhitelisted
        ? t3(lang, 'Corporate network 192.168.1.120 verified.', 'ကော်ပိုရိတ် IP (192.168.1.120) ကို အတည်ပြုပြီးပါပြီ။', '社内IP（192.168.1.120）が認証されました。')
        : t3(lang, 'IP 198.51.100.44 rejected by security policy.', 'IP 198.51.100.44 ကို လုံခြုံရေးမူဝါဒအရ ပိတ်ဆို့ထားပါသည်။', 'IP（198.51.100.44）はセキュリティポリシーにより拒否されました。')
    );
    render();
  }

  function isIpWhitelisted() {
    return ipWhitelisted;
  }

  function setAuditFilter(cat) {
    auditFilterCategory = cat;
    render();
  }

  function setRegionZone(zone) {
    selectedRegionZone = zone;
    const lang = I18n.getLang();
    const zoneName = zone === 'ALL'
      ? I18n.t('ad01_all_zones')
      : zone === 'YGN'
      ? I18n.t('ad01_yangon')
      : I18n.t('ad01_mandalay');
    showToast('info', I18n.t('ad01_zone_filtered'), I18n.t('ad01_zone_displaying', { zone: zoneName }));
    render();
  }

  // BD §3.31 ⑤: Core services connectivity scan (Pkg 1 compliant, no Pkg 2 metric tiles)
  function runHealthDiagnostic() {
    if (isRunningDiagnostic) return;
    isRunningDiagnostic = true;
    render();

    const lang = I18n.getLang();
    showToast(
      'info',
      t3(lang, 'Diagnostic Initialized', 'စနစ်စစ်ဆေးနေသည်', '接続診断を開始'),
      t3(lang, 'Checking NestJS API Server, PostgreSQL DB Cluster, and Auth & Mailer...', 'Core Services နှင့် Database ချိတ်ဆက်မှုများကို စစ်ဆေးနေပါသည်...', 'コアサービスとデータベースの接続を確認しています...')
    );

    setTimeout(() => {
      isRunningDiagnostic = false;
      lastDiagnosticResult = {
        checkedAt: formatYangonTime(new Date().toISOString()),
        services: [
          { en: 'NestJS API Server: Connected', mm: 'NestJS API Server: ချိတ်ဆက်ပြီး', ja: 'NestJS API: 接続正常' },
          { en: 'PostgreSQL DB Cluster: Healthy', mm: 'PostgreSQL DB: ကောင်းမွန်သည်', ja: 'PostgreSQL DB: 正常' },
          { en: 'Auth & Mailer: Operational', mm: 'Auth & Mailer: ပုံမှန်', ja: '認証・メール: 正常' }
        ]
      };
      showToast(
        'success',
        t3(lang, 'Diagnostic Complete', 'စနစ်စစ်ဆေးမှု ပြီးဆုံးပါသည်', '接続診断完了'),
        I18n.t('ad01_diag_services_ok')
      );
      render();
    }, 900);
  }

  // BD §3.31 ②: Prompt confirmation before re-running batch job
  function promptRerunBatch(jobName, runId) {
    const lang = I18n.getLang();
    const title = t3(lang, 'Confirm Batch Job Rerun', 'Batch လုပ်ငန်းစဉ် ပြန်လည်လည်ပတ်ရန် အတည်ပြုပါ', 'バッチ再実行の確認');
    const message = t3(
      lang,
      `Are you sure you want to re-execute failed job ${jobName} (Run ID: #${runId})? This administrative intervention will be recorded in operation_logs.`,
      `ကျရှုံးခဲ့သော DB Backup (${jobName} #${runId}) ကို ပြန်လည်လည်ပတ်ပါမည်လား? ဤအရေးပေါ် အုပ်ချုပ်ရေး လုပ်ဆောင်ချက်ကို operation_logs သို့ အလိုအလျောက် မှတ်တမ်းတင်ပါမည်။`,
      `失敗したバッチ ${jobName}（実行ID: #${runId}）を再実行しますか？この操作は監査ログに記録されます。`
    );
    const confirmLabel = t3(lang, 'Execute Rerun', 'ပြန်လည်လည်ပတ်မည်', '再実行する');

    if (typeof Components !== 'undefined' && typeof Components.confirmModal === 'function') {
      const confirmHtml = Components.confirmModal(
        `${getIcon('alertCircle', 18)} ${title}`,
        message,
        `ScreenAD01.executeRerunBatch('${jobName}', ${runId})`,
        `${getIcon('refresh', 14)} ${confirmLabel}`,
        false
      );
      const div = document.createElement('div');
      div.innerHTML = confirmHtml;
      document.body.appendChild(div.firstElementChild);
    } else {
      executeRerunBatch(jobName, runId);
    }
  }

  // BD §3.31 ②: Execute rerun with operation_logs audit record
  function executeRerunBatch(jobName, runId) {
    const lang = I18n.getLang();
    isRerunningBatch = true;
    render();

    const role = getCurrentRole();
    const rerunLog = {
      id: 'OPLOG-' + Date.now(),
      created_at: new Date().toISOString().slice(0, 19),
      actor_type: role,
      actor_id: role === 'system_admin' ? 'op-admin-1' : 'op-2',
      actor_name: role === 'system_admin' ? 'Ko Aung (System Admin)' : 'Min Thu (Operator)',
      action: 'request_batch_rerun',
      category: 'system',
      severity: 'warning',
      shop_id: null,
      target_type: 'batch_runs',
      target_id: String(runId),
      target_name: `${jobName} (Run #${runId})`,
      request_body: {
        job_id: jobName,
        batch_run_id: runId,
        initiated_by: 'dashboard_alert_action',
        timestamp: new Date().toISOString()
      }
    };
    if (typeof MockData !== 'undefined' && MockData.auditLogs) {
      MockData.auditLogs.unshift(rerunLog);
    }

    setTimeout(() => {
      batchAlertActive = false;
      isRerunningBatch = false;

      if (typeof MockData !== 'undefined' && MockData.batchRuns) {
        MockData.batchRuns.forEach(b => {
          if (b.id === runId || b.job_id === jobName) {
            b.status = 'completed';
            b.finished_at = new Date().toISOString();
          }
        });
      }

      if (typeof MockData !== 'undefined' && MockData.adminNotifications) {
        MockData.adminNotifications.forEach(notif => {
          if (notif.type === 'batch_failed' && (notif.batch_run_id === runId || (notif.target_name && notif.target_name.includes(jobName)))) {
            notif.rerun_completed = true;
          }
        });
      }

      showToast(
        'success',
        t3(lang, 'Batch Rerun Succeeded', 'ပြန်လည်လည်ပတ်မှု အောင်မြင်ပါသည်', 'バッチ再実行完了'),
        t3(lang, `${jobName} completed successfully and logged to audit trail.`, `${jobName} Backup လုပ်ငန်းစဉ် အောင်မြင်စွာ ပြီးဆုံးပြီး operation_logs သို့ မှတ်တမ်းတင်ပြီးပါပြီ။`, `${jobName} が正常に完了し、監査ログに記録されました。`)
      );
      render();
    }, 900);
  }

  // BD §3.31 ⑥: Deep-link to AD-07 detail drawer
  function navigateToLogDetail(logId) {
    if (!logId) return;
    Router.navigate('/admin/audit-log?log_id=' + encodeURIComponent(logId));
  }

  function setNotifFilter(category) {
    notifFilterCategory = category;
    notifShowAll = false;
    render();
  }

  function toggleShowResolved(show) {
    notifShowResolved = show;
    notifShowAll = false;
    render();
  }

  function toggleNotifShowAll() {
    notifShowAll = !notifShowAll;
    render();
  }

  function toggleNotifSectionExpand() {
    notifSectionExpanded = !notifSectionExpanded;
    render();
  }

  // BD §3.31 ⑦ + ACTN-009: Role guard across all system alert types
  function openResolveModal(notifId) {
    const notifs = (typeof MockData !== 'undefined' && MockData.adminNotifications) ? MockData.adminNotifications : [];
    const target = notifs.find(n => n.id === notifId);
    if (!target) return;

    const systemTypes = ['mail_delivery_failed', 'batch_failed', 'admin_account_locked', 'app_error_new', 'app_error_spike', 'api_latency_high'];
    const role = getCurrentRole();
    if (systemTypes.includes(target.type) && role !== 'system_admin') {
      const lang = I18n.getLang();
      showToast(
        'error',
        t3(lang, 'Permission Denied', 'ခွင့်ပြုချက်မရှိပါ', '権限不足'),
        t3(lang, 'Only System Administrators can resolve system alerts.', 'စနစ်ကျရှုံးမှု သတိပေးချက်များကို System Admin သာ ပြီးပြတ်ကြောင်း မှတ်သားနိုင်ပါသည်။', 'システム通知の対応完了は System Admin のみ実行可能です。')
      );
      return;
    }
    resolvingNotifId = notifId;
    render();
    setTimeout(() => {
      const el = document.getElementById('ad01-resolve-note-input');
      if (el) el.focus();
    }, 50);
  }

  function closeResolveModal() {
    resolvingNotifId = null;
    render();
  }

  // BD §3.31 ⑦: Submit resolution and write to operation_logs
  function submitResolveNotification(notifId) {
    const el = document.getElementById('ad01-resolve-note-input');
    const note = (el ? el.value : '').trim();
    const lang = I18n.getLang();
    if (!note) {
      showToast(
        'warning',
        t3(lang, 'Note Required', 'မှတ်ချက်လိုအပ်သည်', '対応メモが必要です'),
        t3(lang, 'Please provide a resolution note.', 'ဖြေရှင်းဆောင်ရွက်ခဲ့သည့် မှတ်ချက်ကို မဖြစ်မနေ ဖြည့်သွင်းပေးပါ။', '対応内容のメモを入力してください。')
      );
      if (el) el.focus();
      return;
    }
    const role = getCurrentRole();
    const resolverName = (typeof Router !== 'undefined' && Router.getAuth && Router.getAuth()?.name)
      ? `${Router.getAuth().name} (${role === 'system_admin' ? 'System Admin' : 'Operator'})`
      : (role === 'system_admin' ? 'Ko Aung (System Admin)' : 'Min Thu (Operator)');

    const notifs = (typeof MockData !== 'undefined' && MockData.adminNotifications) ? MockData.adminNotifications : [];
    const target = notifs.find(n => n.id === notifId);
    if (target) {
      target.status = 'resolved';
      target.resolved_at = new Date().toISOString();
      target.resolved_by = resolverName;
      target.resolution_note = note;
      if (target.type === 'batch_failed') {
        batchAlertActive = false;
      }

      const opLog = {
        id: 'OPLOG-' + Date.now(),
        created_at: new Date().toISOString().slice(0, 19),
        actor_type: role,
        actor_id: role === 'system_admin' ? 'op-admin-1' : 'op-2',
        actor_name: resolverName,
        action: 'resolve_admin_notification',
        category: 'system',
        severity: 'info',
        shop_id: target.shop_id || null,
        target_type: 'admin_notifications',
        target_id: target.id,
        target_name: target.target_name,
        request_body: {
          notification_id: target.id,
          notification_type: target.type,
          resolution_note: note,
          timestamp: new Date().toISOString()
        }
      };
      if (typeof MockData !== 'undefined' && MockData.auditLogs) {
        MockData.auditLogs.unshift(opLog);
      }
    }
    resolvingNotifId = null;
    showToast(
      'success',
      t3(lang, 'Notification Resolved', 'ပြီးပြတ်ကြောင်း မှတ်သားပြီး', '対応完了'),
      t3(lang, 'Notification marked as resolved and logged to audit trail.', 'အသိပေးချက်ကို ပြီးပြတ်ကြောင်း မှတ်တမ်းတင်ပြီး operation_logs သို့ မှတ်တမ်းတင်ပြီးပါပြီ။', '通知を対応済みにし、監査ログへ記録しました。')
    );
    render();
  }

  function dismissBatchAlert() {
    batchAlertActive = false;
    render();
  }

  function setBatchAlert(active) {
    batchAlertActive = active;
    render();
  }

  function resetMapView() {
    if (!leafletMapInstance) {
      initGeoMap();
      return;
    }
    if (selectedRegionZone === 'YGN') {
      leafletMapInstance.setView([16.818, 96.142], 12);
    } else if (selectedRegionZone === 'MDY') {
      leafletMapInstance.setView([21.9747, 96.0836], 13);
    } else {
      leafletMapInstance.fitBounds([[16.77, 96.10], [22.02, 96.12]], { padding: [26, 26] });
    }
  }

  // BD §3.31 ④: Leaflet + OpenStreetMap interactive shop coordinate map with graceful offline grid fallback
  function initGeoMap() {
    const mapEl = document.getElementById('admin-geo-map');
    const wrapperEl = document.getElementById('admin-geo-map-wrapper');
    if (!mapEl) return;

    if (leafletMapInstance) {
      try { leafletMapInstance.remove(); } catch (e) {}
      leafletMapInstance = null;
    }

    const lang = I18n.getLang();
    const restaurants = (typeof MockData !== 'undefined' && MockData.restaurants) ? MockData.restaurants : [];
    const activeShops = restaurants.filter(r =>
      r.status === 'active' &&
      typeof r.latitude === 'number' &&
      typeof r.longitude === 'number' &&
      (selectedRegionZone === 'ALL' || r.zone === selectedRegionZone)
    );

    if (typeof window.L === 'undefined' || !window.L.map) {
      if (wrapperEl) wrapperEl.classList.add('ad01-map-tile-fallback');
      mapEl.innerHTML = `
        <div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:16px; text-align:center; gap:10px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; max-width:92%;">
            ${activeShops.map(s => `
              <div style="background:var(--color-surface-container-lowest); border:1px solid var(--color-outline-variant); border-radius:10px; padding:8px 12px; font-size:12px; box-shadow:var(--shadow-sm); text-align:left;">
                <div style="font-weight:700; color:var(--color-primary);">${s.name}</div>
                <div style="color:var(--color-on-surface-variant);">${t3(lang, s.area, s.area_mm, s.area)} • ${s.monthly_bookings || 0} ${t3(lang, 'bookings', 'ဘွတ်ကင်', '件')}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      return;
    }

    const map = window.L.map(mapEl, {
      zoomControl: true,
      attributionControl: true
    });
    leafletMapInstance = map;

    const tileLayer = window.L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap'
    });
    tileLayer.on('tileerror', () => {
      if (wrapperEl) wrapperEl.classList.add('ad01-map-tile-fallback');
    });
    tileLayer.addTo(map);

    const rootStyles = (typeof window !== 'undefined' && window.getComputedStyle)
      ? window.getComputedStyle(document.documentElement)
      : null;
    const markerStroke = (rootStyles && rootStyles.getPropertyValue('--color-primary').trim()) || 'currentColor';
    const markerFill = (rootStyles && rootStyles.getPropertyValue('--color-secondary-container').trim()) || 'currentColor';

    const bounds = [];
    activeShops.forEach(shop => {
      const bookings = shop.monthly_bookings || 120;
      const radius = Math.max(8, Math.min(18, Math.round(bookings / 28)));
      const marker = window.L.circleMarker([shop.latitude, shop.longitude], {
        radius,
        color: markerStroke,
        weight: 2.5,
        fillColor: markerFill,
        fillOpacity: 0.88
      }).addTo(map);

      const areaLabel = t3(lang, shop.area, shop.area_mm, shop.area);
      const popupHtml = `
        <div style="font-family:'Inter',sans-serif; min-width:190px; padding:2px;">
          <div style="font-weight:700; font-family:'Outfit',sans-serif; font-size:14px; color:var(--color-primary); margin-bottom:2px;">${shop.name}</div>
          <div style="font-size:12px; color:var(--color-on-surface-variant); margin-bottom:6px;">${areaLabel} • ${shop.address || ''}</div>
          <div style="font-size:12px; font-weight:700; color:var(--color-secondary); border-top:1px dashed var(--color-outline-variant); padding-top:6px;">
            ${t3(lang, 'Bookings:', 'ဘွတ်ကင်ပမာဏ:', '予約数:')} ${bookings} ${t3(lang, 'Bookings', 'ခု', '件')}
          </div>
        </div>
      `;
      marker.bindPopup(popupHtml);
      bounds.push([shop.latitude, shop.longitude]);
    });

    if (selectedRegionZone === 'YGN') {
      map.setView([16.818, 96.142], 12);
    } else if (selectedRegionZone === 'MDY') {
      map.setView([21.9747, 96.0836], 13);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [30, 30] });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    } else {
      map.setView([16.818, 96.142], 12);
    }

    setTimeout(() => {
      try { map.invalidateSize(); } catch (e) {}
    }, 120);
  }

  // Helper to sync admin role cleanly with Router during StateDock simulation
  function syncRoleForSimulation(targetRole) {
    try {
      sessionStorage.setItem('ez_admin_role', targetRole);
      if (typeof Router !== 'undefined' && typeof Router.getAuth === 'function') {
        const auth = Router.getAuth();
        if (auth) {
          auth.role = targetRole;
          auth.name = targetRole === 'operator' ? 'Kyaw Kyaw' : 'Ko Aung';
        }
      }
    } catch (e) {}
  }

  // StateDock Scenarios & Presets (mockup-state-dock skill compliance)
  const demoStates = {
    screenId: 'AD-01',
    screenName: 'Management Dashboard',
    currentScenario: 'normal',
    quickActions: [
      {
        id: 'toggle_ip',
        label: 'Toggle IP Whitelist Status',
        icon: 'shield',
        action: () => toggleIpWhitelist()
      },
      {
        id: 'toggle_batch_alert',
        label: 'Toggle BAT-09 Backup Failure',
        icon: 'alertCircle',
        action: () => setBatchAlert(!batchAlertActive)
      },
      {
        id: 'run_diagnostic',
        label: 'Trigger Service Diagnostic',
        icon: 'refresh',
        action: () => runHealthDiagnostic()
      },
      {
        id: 'filter_emergency',
        label: 'Filter: Emergency Severity',
        icon: 'alertCircle',
        action: () => setAuditFilter(auditFilterCategory === 'EMERGENCY' ? 'ALL' : 'EMERGENCY')
      },
      {
        id: 'filter_security',
        label: 'Filter: Security & Access',
        icon: 'shield',
        action: () => setAuditFilter(auditFilterCategory === 'SECURITY' ? 'ALL' : 'SECURITY')
      }
    ],
    states: [
      {
        id: 'normal',
        label: '[Baseline] All Systems Operational',
        icon: 'checkCircle',
        helpMm: 'စနစ်အားလုံး ပုံမှန် အလုပ်လုပ်နေသည့် အခြေအနေ',
        apply: () => {
          ipWhitelisted = true;
          batchAlertActive = false;
          isRerunningBatch = false;
          selectedRegionZone = 'ALL';
          auditFilterCategory = 'ALL';
          notifFilterCategory = 'ALL';
          notifShowResolved = false;
          notifShowAll = false;
          notifSectionExpanded = false;
          syncRoleForSimulation('system_admin');
          if (typeof MockData !== 'undefined' && MockData.adminNotifications) {
            MockData.adminNotifications.forEach(n => {
              if (n.id !== 'an-13' && n.id !== 'an-14' && n.id !== 'an-15') {
                n.status = 'open';
                n.rerun_completed = false;
              }
            });
          }
          render();
        }
      },
      {
        id: 'notifs_empty',
        label: '[Section 7] Zero Notifications (Collapsed Banner)',
        icon: 'clipboard',
        helpMm: 'တာဝန်ရှိသူဆောင်ရွက်ရန် အသိပေးချက် 0 ခုဖြစ်၍ ဘန်နာအဖြစ် ကျဉ်းမြောင်းထားသည့် အခြေအနေ',
        apply: () => {
          ipWhitelisted = true;
          batchAlertActive = false;
          notifFilterCategory = 'ALL';
          notifShowResolved = false;
          notifShowAll = false;
          notifSectionExpanded = false;
          if (typeof MockData !== 'undefined' && MockData.adminNotifications) {
            MockData.adminNotifications.forEach(n => { n.status = 'resolved'; });
          }
          render();
        }
      },
      {
        id: 'notifs_critical',
        label: '[Section 7] Critical Action Required Alert',
        icon: 'alertCircle',
        helpMm: 'အရေးပေါ် Critical အသိပေးချက်ပါဝင်ပြီး အနီရောင် Badge ပြသထားသည့် အခြေအနေ',
        apply: () => {
          ipWhitelisted = true;
          batchAlertActive = false;
          notifFilterCategory = 'ALL';
          notifShowResolved = false;
          notifShowAll = false;
          notifSectionExpanded = true;
          syncRoleForSimulation('system_admin');
          if (typeof MockData !== 'undefined' && MockData.adminNotifications) {
            MockData.adminNotifications.forEach(n => {
              if (n.id !== 'an-13' && n.id !== 'an-14' && n.id !== 'an-15') {
                n.status = 'open';
                n.rerun_completed = false;
              }
            });
          }
          render();
        }
      },
      {
        id: 'role_operator',
        label: '[Role] Operator View (Masked Error & Restricted Actions)',
        icon: 'user',
        helpMm: 'Operator အဖြစ် ဝင်ရောက်ထားပြီး စနစ်သတိပေးချက်များတွင် ခွင့်ပြုချက်မရှိ၍ ခလုတ်ပိတ်ထားသည့် အခြေအနေ',
        apply: () => {
          ipWhitelisted = true;
          batchAlertActive = true;
          syncRoleForSimulation('operator');
          if (typeof MockData !== 'undefined' && MockData.adminNotifications) {
            MockData.adminNotifications.forEach(n => {
              if (n.id !== 'an-13' && n.id !== 'an-14' && n.id !== 'an-15') {
                n.status = 'open';
                n.rerun_completed = false;
              }
            });
          }
          render();
        }
      },
      {
        id: 'batch_failure',
        label: '[Alert] Critical Nightly DB Backup Failure',
        icon: 'clock',
        helpMm: 'ညစဉ် Backup ကျရှုံး၍ သတိပေးဘန်နာ တက်နေသည့် အခြေအနေ',
        apply: () => {
          ipWhitelisted = true;
          batchAlertActive = true;
          isRerunningBatch = false;
          syncRoleForSimulation('system_admin');
          if (typeof MockData !== 'undefined' && MockData.batchRuns) {
            MockData.batchRuns.forEach(b => { if (b.job_id === 'BAT-09') b.status = 'failed'; });
          }
          if (typeof MockData !== 'undefined' && MockData.adminNotifications) {
            MockData.adminNotifications.forEach(n => {
              if (n.type === 'batch_failed') {
                n.status = 'open';
                n.rerun_completed = false;
              }
            });
          }
          render();
        }
      },
      {
        id: 'ip_blocked',
        label: '[Security] 403 Forbidden Access (IP Denied)',
        icon: 'shield',
        helpMm: 'IP Whitelist မူဝါဒအရ ဝင်ရောက်ခွင့် ပိတ်ပင်ထားသည့် ၄၀၃ အခြေအနေ',
        apply: () => {
          ipWhitelisted = false;
          batchAlertActive = false;
          isRerunningBatch = false;
          render();
        }
      },
      {
        id: 'mandalay_zone',
        label: '[Regional Focus] Mandalay Cluster Density',
        icon: 'mapPin',
        helpMm: 'မန္တလေး ဇုန်အတွင်းရှိ ဆိုင်ခွဲများ သိပ်သည်းဆကို ဦးစားပေးကြည့်ရှုခြင်း',
        apply: () => {
          ipWhitelisted = true;
          batchAlertActive = false;
          selectedRegionZone = 'MDY';
          render();
        }
      }
    ],
    renderDiagnostics: () => {
      const role = getCurrentRole();
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-01 Operations Dashboard</strong></div>
          <div>IP Whitelist Status: <strong>${ipWhitelisted ? '<span style="color:var(--color-success); font-weight:700;">Active (192.168.1.120)</span>' : '<span style="color:var(--color-on-error-container); font-weight:700;">Blocked (198.51.100.44)</span>'}</strong></div>
          <div>Batch Health: <strong>${batchAlertActive ? '<span style="color:var(--color-on-error-container); font-weight:700;">DB Backup Failed (Critical)</span>' : '<span style="color:var(--color-success); font-weight:700;">All Batches Passing</span>'}</strong></div>
          <div>Active Role: <strong>${role === 'system_admin' ? 'System Admin' : 'Operator'}</strong></div>
          <div>Region Zone: <strong>${selectedRegionZone}</strong></div>
          <div>Table Order: <strong>Severity → Operator → Action → Target → Shop → Time</strong></div>
        </div>
      `;
    }
  };

  return {
    render,
    toggleIpWhitelist,
    isIpWhitelisted,
    setAuditFilter,
    setRegionZone,
    runHealthDiagnostic,
    promptRerunBatch,
    executeRerunBatch,
    navigateToLogDetail,
    dismissBatchAlert,
    setBatchAlert,
    initGeoMap,
    resetMapView,
    setNotifFilter,
    toggleShowResolved,
    toggleNotifShowAll,
    toggleNotifSectionExpand,
    openResolveModal,
    closeResolveModal,
    submitResolveNotification,
    demoStates
  };
})();

window.ScreenAD01 = ScreenAD01;
window.ScreenAD01DemoStates = ScreenAD01.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-01', ScreenAD01.demoStates);
  StateDock.register('/admin/dashboard', ScreenAD01.demoStates);
}
