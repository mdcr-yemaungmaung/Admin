/* ============================================================
   EzBookNow Screen AD-06 — Master Data Management (formerly AD-16)
   Authoritative Basic Design Implementation:
   - BD §1.4, §3.24: Role restriction to super_admin (403 Forbidden for operator)
   - BD §3.3, §3.24: 2026-10-18 Plan billing attributes & subscription tier alignment
   - BD §3.24, §3.37: 4th Tab Billing Rules (billing_settings) history & scheduling
   - BD §3.24 (L1269): Plan price change confirmation showing affected contracts
   - Design System: Lucide vector SVGs & CSS design tokens (var(--ez-*))
   ============================================================ */

const ScreenAD06 = (() => {
  // Register vector Lucide SVGs if not in Components.icons
  if (typeof Components !== 'undefined' && Components.icons) {
    if (!Components.icons.gripVertical) {
      Components.icons.gripVertical = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>';
    }
    if (!Components.icons.pencil) {
      Components.icons.pencil = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>';
    }
    if (!Components.icons.shieldAlert) {
      Components.icons.shieldAlert = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    }
    if (!Components.icons.trash2 && Components.icons.trash) {
      Components.icons.trash2 = Components.icons.trash;
    }
    if (!Components.icons.archive) {
      Components.icons.archive = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>';
    }
  }

  let activeTab = 'areas';
  let searchQuery = '';
  let showArchived = false;
  let currentPage = 1;
  const PAGE_SIZE = 10;
  let currentAdminRole = (typeof Router !== 'undefined' && Router.authState && Router.authState.admin && Router.authState.admin.role) || 'system_admin';
  let areas = [...(MockData.areas || [])];
  let plans = [...(MockData.plans || [])];
  let planRates = (typeof MockData !== 'undefined' && Array.isArray(MockData.planRates))
    ? MockData.planRates.map(r => ({ ...r }))
    : [
        { id: 'pr-001', plan_code: 'trial', effective_from: '2026-01-01', price_mmk: 0, additional_shop_price_mmk: 0, monthly_reservation_quota: null, overage_price_mmk: 0, reason: 'Initial 2026 trial tier configuration', created_by: 'Ko Aung (System Admin)', created_at: '2026-01-01' },
        { id: 'pr-002', plan_code: 'starter', effective_from: '2026-01-01', price_mmk: 30000, additional_shop_price_mmk: 30000, monthly_reservation_quota: 75, overage_price_mmk: 350, reason: 'Initial 2026 Starter tier pricing (75 visits/mo)', created_by: 'Ko Aung (System Admin)', created_at: '2026-01-01' },
        { id: 'pr-003', plan_code: 'standard', effective_from: '2026-01-01', price_mmk: 70000, additional_shop_price_mmk: 50000, monthly_reservation_quota: null, overage_price_mmk: 0, reason: 'Initial 2026 Standard tier pricing', created_by: 'Ko Aung (System Admin)', created_at: '2026-01-01' },
        { id: 'pr-004', plan_code: 'starter', effective_from: '2027-02-01', price_mmk: 35000, additional_shop_price_mmk: 35000, monthly_reservation_quota: 75, overage_price_mmk: 400, reason: 'Scheduled Q1 2027 Starter monthly rate adjustment', created_by: 'Ko Aung (System Admin)', created_at: '2026-12-19' }
      ];
  let ratePreviewMonth = '';
  let billingRules = (typeof MockData !== 'undefined' && MockData.billingSettings)
    ? [...MockData.billingSettings]
    : [
        {
          id: 'bill-001',
          effective_from: '2026-01-01',
          auto_complete_days: 7,
          invoice_day: 8,
          payment_due_day: 22,
          reminder_after_days: 7,
          suspend_after_days: 14,
          plan_change_deadline_day: 25,
          upgrade_suggest_avg_visits: 190,
          upgrade_suggest_months: 3,
          tax_rate_pct: 5.0,
          change_reason: 'Standard 2026 SaaS platform initial billing policy and dunning cycle',
          created_by: 'Ko Aung (Super Admin)',
          created_at: '2026-01-01',
          updated_at: '2026-01-01'
        },
        {
          id: 'bill-002',
          effective_from: '2026-11-01',
          auto_complete_days: 7,
          invoice_day: 8,
          payment_due_day: 22,
          reminder_after_days: 7,
          suspend_after_days: 14,
          plan_change_deadline_day: 25,
          upgrade_suggest_avg_visits: 190,
          upgrade_suggest_months: 3,
          tax_rate_pct: 5.0,
          change_reason: 'Post-monsoon operations renewal; aligned dunning reminder and upgrade threshold',
          created_by: 'Ko Aung (Super Admin)',
          created_at: '2026-10-18',
          updated_at: '2026-10-18'
        }
      ];
  let dragSrcIdx = null;
  let dragType = null;

  function isMm() {
    return typeof I18n !== 'undefined' && typeof I18n.getLang === 'function' && I18n.getLang() === 'mm';
  }

  function L(en, mm) {
    return isMm() ? mm : en;
  }

  const PLAN_FEATURES = [
    { key: 'online_booking', label: 'Online Booking', labelMm: 'အွန်လိုင်း ကြိုတင်မှာယူမှု' },
    { key: 'manual_booking', label: 'Manual Booking', labelMm: 'ကိုယ်တိုင် ကြိုတင်မှာယူမှု' },
    { key: 'basic_dashboard', label: 'Basic Dashboard', labelMm: 'အခြေခံ ဒိုင်ခွက်ဘုတ်' },
    { key: 'coupons', label: 'Coupons', labelMm: 'ကူပွန်များ' },
    { key: 'analytics', label: 'Analytics', labelMm: 'ခွဲခြမ်းစိတ်ဖြာမှု' },
    { key: 'online_payment', label: 'Online Payment', labelMm: 'အွန်လိုင်း ငွေပေးချေမှု' },
    { key: 'reviews', label: 'Reviews', labelMm: 'သုံးသပ်ချက်များ' },
    { key: 'crm', label: 'CRM', labelMm: 'ဖောက်သည်စီမံခန့်ခွဲမှု (CRM)' },
    { key: 'viber_broadcast', label: 'Viber Broadcast', labelMm: 'Viber အသိပေးချက်ပို့ခြင်း' },
    { key: 'sns', label: 'SNS', labelMm: 'လူမှုကွန်ရက် (SNS)' },
    { key: 'loyalty', label: 'Loyalty', labelMm: 'အမှတ်စုဆောင်းခြင်း' }
  ];

  function getFeatureLabel(feature) {
    return isMm() ? (feature.labelMm || feature.label) : feature.label;
  }

  function logAuditEvent(actionType, targetType, targetCode, details) {
    if (typeof MockData !== 'undefined' && MockData.auditLogs) {
      MockData.auditLogs.unshift({
        id: 'log-' + Date.now(),
        operator: 'Ko Aung (Super Admin)',
        type: actionType,
        target_type: targetType,
        target: targetCode,
        details: details,
        created_at: new Date().toISOString().substring(0, 19)
      });
    }
  }

  function formatDateShort(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  const billingDateFormatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Yangon', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  function getCurrentBillingMonth() {
    const [year, month] = billingDateFormatter.format(new Date()).split('-');
    return `${year}-${month}`;
  }

  function getNextBillingMonth() {
    const [year, month] = billingDateFormatter.format(new Date()).split('-').map(Number);
    return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
  }

  function getPlanRateStatus(effectiveFrom) {
    const currentMonthDate = `${getCurrentBillingMonth()}-01`;
    if (!effectiveFrom) return 'past';
    if (effectiveFrom > currentMonthDate) return 'future';
    return effectiveFrom === currentMonthDate ? 'current' : 'past';
  }

  function getEffectiveRateForMonth(planCode, monthStr) {
    const targetDate = `${monthStr}-01`;
    return planRates
      .filter(r => !r.is_deleted && r.plan_code === planCode && r.effective_from && r.effective_from <= targetDate)
      .reduce((best, r) => (!best || r.effective_from > best.effective_from ? r : best), null);
  }

  function setRatePreviewMonth(monthStr) {
    ratePreviewMonth = monthStr || getCurrentBillingMonth();
    render();
  }

  function getList(type) {
    if (type === 'areas') return areas;
    if (type === 'plans') return plans;
    return null;
  }

  function handleDragStart(e, type, idx) {
    dragSrcIdx = idx;
    dragType = type;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', idx);
    e.target.closest('tr').classList.add('ad16-dragging');
  }

  function handleDragEnd(e) {
    document.querySelectorAll('.ad16-dragging, .ad16-drag-over').forEach(el => {
      el.classList.remove('ad16-dragging', 'ad16-drag-over');
    });
    dragSrcIdx = null;
    dragType = null;
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function handleDragEnter(e) {
    e.preventDefault();
    const tr = e.target.closest('tr');
    if (tr && dragType) tr.classList.add('ad16-drag-over');
  }

  function handleDragLeave(e) {
    const tr = e.target.closest('tr');
    if (tr) tr.classList.remove('ad16-drag-over');
  }

  function handleDrop(e, type, targetIdx) {
    e.preventDefault();
    const tr = e.target.closest('tr');
    if (tr) tr.classList.remove('ad16-drag-over');

    if (dragSrcIdx === null || dragType !== type || dragSrcIdx === targetIdx) return;

    const list = getList(type);
    const srcItem = list?.[dragSrcIdx];
    const tgtItem = list?.[targetIdx];
    if (!srcItem || !tgtItem) return;

    const srcSort = srcItem.sort_order;
    const tgtSort = tgtItem.sort_order;

    srcItem.sort_order = tgtSort;
    tgtItem.sort_order = srcSort;

    const now = new Date().toISOString().split('T')[0];
    srcItem.updated_at = now;
    tgtItem.updated_at = now;

    logAuditEvent('update_master', 'master',
      srcItem.code, `Drag-reordered "${srcItem.code}" from #${srcSort} to #${tgtSort}`);

    render();
  }

  function toggleShowArchived() {
    showArchived = !showArchived;
    currentPage = 1;
    render();
  }

  function setPage(p) {
    currentPage = p;
    render();
  }

  function prevPage() {
    if (currentPage > 1) {
      currentPage--;
      render();
    }
  }

  function nextPage(totalPages) {
    if (currentPage < totalPages) {
      currentPage++;
      render();
    }
  }

  function buildPaginationFooter(totalFiltered, totalAll, itemLabel, totalPages, pageCount) {
    const lang = (typeof I18n !== 'undefined' && typeof I18n.getLang === 'function') ? I18n.getLang() : 'en';
    const isMm = lang === 'mm';
    const prevDisabled = currentPage <= 1;
    const nextDisabled = currentPage >= totalPages;

    const prevBtnStyle = prevDisabled
      ? 'height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-outline, var(--color-outline)); font-size:12px; font-family:\'Inter\',sans-serif; cursor:not-allowed; display:inline-flex; align-items:center; gap:4px; opacity:0.6;'
      : 'height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); font-size:12px; font-family:\'Inter\',sans-serif; cursor:pointer; display:inline-flex; align-items:center; gap:4px; transition:all 0.15s ease;';

    const nextBtnStyle = nextDisabled
      ? 'height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-outline, var(--color-outline)); font-size:12px; font-family:\'Inter\',sans-serif; cursor:not-allowed; display:inline-flex; align-items:center; gap:4px; opacity:0.6;'
      : 'height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-outline-variant, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); font-size:12px; font-family:\'Inter\',sans-serif; cursor:pointer; display:inline-flex; align-items:center; gap:4px; transition:all 0.15s ease;';

    const prevAction = prevDisabled ? '' : 'onclick="ScreenAD06.prevPage()"';
    const nextAction = nextDisabled ? '' : `onclick="ScreenAD06.nextPage(${totalPages})"`;

    const countText = totalFiltered === totalAll
      ? `${isMm ? 'ပြသနေသည်' : 'Showing'} <strong>${pageCount}</strong> / ${totalAll} ${itemLabel}`
      : `${isMm ? 'ပြသနေသည်' : 'Showing'} <strong>${pageCount}</strong> / ${totalFiltered} (${totalAll} ${isMm ? 'စုစုပေါင်း' : 'total'}) ${itemLabel}`;

    const pageText = totalPages > 1
      ? (isMm ? `စာမျက်နှာ ${currentPage} / ${totalPages}` : `Page ${currentPage} of ${totalPages}`)
      : (isMm ? `စာမျက်နှာ ${currentPage}` : `Page ${currentPage}`);

    return `
      <div class="ad06-table-footer">
        <div class="ad06-table-count" style="font-size:13px; color:var(--ez-text-secondary, var(--color-on-surface-variant)); font-family:'Inter',sans-serif;">
          ${countText}
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button class="ad06-action-btn" aria-label="${isMm ? 'ယခင်စာမျက်နှာ' : 'Previous Page'}" ${prevDisabled ? 'disabled' : ''} ${prevAction} style="${prevBtnStyle}">
            ${Components.icon('chevronLeft', 14)} ${isMm ? 'ယခင်' : 'Prev'}
          </button>
          <span style="font-size:12.5px; font-weight:600; font-family:'Inter',sans-serif; color:var(--ez-text, var(--color-on-surface));">
            ${pageText}
          </span>
          <button class="ad06-action-btn" aria-label="${isMm ? 'နောက်စာမျက်နှာ' : 'Next Page'}" ${nextDisabled ? 'disabled' : ''} ${nextAction} style="${nextBtnStyle}">
            ${isMm ? 'ရှေ့သို့' : 'Next'} ${Components.icon('chevronRight', 14)}
          </button>
        </div>
      </div>
    `;
  }

  function render() {
    if (typeof Router !== 'undefined' && Router.getAuth && Router.getAuth()?.role) {
      currentAdminRole = (Router.getAuth().role === 'super_admin' || Router.getAuth().role === 'system_admin') ? 'system_admin' : Router.getAuth().role;
    } else {
      currentAdminRole = sessionStorage.getItem('ez_admin_role') || 'system_admin';
    }
    const isSuperAdmin = (currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin');

    if (!isSuperAdmin) {
      const forbiddenContent = `
        <style>
          :root {
            --ez-primary: var(--color-primary);
            --ez-on-primary: var(--color-on-primary);
            --ez-primary-container: var(--color-primary-container);
            --ez-secondary: var(--color-secondary);
            --ez-secondary-container: var(--color-secondary-container);
            --ez-on-secondary-container: var(--color-on-secondary-container);
            --ez-surface: var(--color-surface);
            --ez-surface-container-low: var(--color-surface-container-low);
            --ez-border: var(--color-outline-variant);
            --ez-text-secondary: var(--color-outline);
            --ez-danger: var(--color-error);
            --ez-danger-bg: var(--color-error-container);
          }
        </style>
        <div class="card p-8 text-center" style="max-width:540px; margin:48px auto; border-radius:16px; border:1px solid var(--ez-border); background:var(--ez-surface); box-shadow:var(--shadow-md);">
          <div style="width:64px; height:64px; margin:0 auto 16px; border-radius:50%; background:var(--ez-danger-bg); display:flex; align-items:center; justify-content:center; color:var(--ez-danger);">
            ${Components.icon('shieldAlert', 32)}
          </div>
          <h2 style="font-size:22px; font-weight:700; color:var(--ez-primary); margin-bottom:8px;">${L('403 Forbidden — Access Denied', '403 ခွင့်ပြုချက်မရှိပါ — ဝင်ရောက်ခွင့် ငြင်းပယ်ထားသည်')}</h2>
          <p style="font-size:13.5px; color:var(--ez-text-secondary); margin-bottom:20px; line-height:1.6;">
            ${L('Master Data Management is strictly restricted to <strong>system_admin</strong> privileges per platform security policy. Operators cannot access or mutate master records.', 'ပလက်ဖောင်း လုံခြုံရေးမူဝါဒအရ မာစတာဒေတာ စီမံခန့်ခွဲမှုကို <strong>system_admin</strong> အခွင့်အာဏာရှိသူများအတွက်သာ တင်းကြပ်စွာ ကန့်သတ်ထားပါသည်။ အော်ပရေတာများသည် မာစတာမှတ်တမ်းများကို ဝင်ရောက်ကြည့်ရှုခြင်း သို့မဟုတ် ပြင်ဆင်ခြင်း မပြုလုပ်နိုင်ပါ။')}
          </p>
          <div style="display:flex; justify-content:center; gap:12px;">
            <button class="btn btn-secondary btn-sm" onclick="Router.navigate('/admin/dashboard')">
              ${Components.icon('chevronLeft', 14)} ${L('Return to Dashboard', 'ဒိုင်ခွက်ဘုတ်သို့ ပြန်သွားမည်')}
            </button>
          </div>
        </div>
      `;
      App.renderAdminPage('admin', I18n.t('sidebar_master'), forbiddenContent);
      return;
    }

    const dragHandleStyle = 'cursor:grab; color:var(--ez-text-secondary); font-size:14px; user-select:none; padding:12px 6px; width:36px; text-align:center; vertical-align:middle;';

    const searchPlaceholderText = activeTab === 'areas'
      ? L('Search areas by name, code, or region...', 'ဒေသအမည်၊ ကုဒ် သို့မဟုတ် တိုင်း/ပြည်နယ်ဖြင့် ရှာဖွေရန်...')
      : activeTab === 'plans'
        ? L('Search subscription plans by name or code...', 'အစီအစဉ်အမည် သို့မဟုတ် ကုဒ်ဖြင့် ရှာဖွေရန်...')
        : activeTab === 'plan_rates'
          ? L('Search plan rates by plan code, month, or reason...', 'အစီအစဉ်ကုဒ်၊ လ သို့မဟုတ် အကြောင်းရင်းဖြင့် ရှာဖွေရန်...')
          : L('Search billing rules by effective month or reason...', 'အသက်ဝင်မည့်လ သို့မဟုတ် အကြောင်းရင်းဖြင့် ရှာဖွေရန်...');

    const totalAreas = areas.filter(a => !a.is_deleted).length;
    const totalPlans = plans.filter(p => !p.is_deleted).length;
    const totalPlanRates = planRates.filter(r => !r.is_deleted).length;
    const activeAreas = areas.filter(a => !a.is_deleted && a.is_active).length;
    const activePlans = plans.filter(p => !p.is_deleted && p.is_active).length;
    const billingDate = billingDateFormatter.format(new Date());
    const activeBillingRule = billingRules
      .filter(rule => !rule.is_deleted && rule.effective_from && rule.effective_from <= billingDate)
      .reduce((current, rule) => (
        !current || rule.effective_from > current.effective_from ? rule : current
      ), null);
    const activeBillingRules = activeBillingRule ? 1 : 0;

    const addBtnAction = activeTab === 'billing_rules'
      ? 'ScreenAD06.showScheduleBillingModal()'
      : activeTab === 'plan_rates'
        ? 'ScreenAD06.showAddPlanRateModal()'
        : 'ScreenAD06.showAddModal()';
    const addBtnLabel = activeTab === 'plan_rates'
      ? L('Add Rate', 'နှုန်းထားအသစ်ထည့်မည်')
      : I18n.t('add_new');

    const tabsHtml = `
      <div class="ad06-sticky-tabs-bar">
        <div class="tabs" style="margin-bottom:0; display:flex; gap:8px; flex-wrap:wrap;">
          <button class="tab ${activeTab === 'areas' ? 'active' : ''}" onclick="ScreenAD06.setTab('areas')">
            ${I18n.t('areas')} <span style="font-size:12px; font-weight:600; opacity:0.75; margin-left:4px;">(${activeAreas}/${totalAreas})</span>
          </button>
          <button class="tab ${activeTab === 'plans' ? 'active' : ''}" onclick="ScreenAD06.setTab('plans')">
            ${I18n.t('plans')} <span style="font-size:12px; font-weight:600; opacity:0.75; margin-left:4px;">(${activePlans}/${totalPlans})</span>
          </button>
          ${isSuperAdmin ? `
          <button class="tab ${activeTab === 'plan_rates' ? 'active' : ''}" onclick="ScreenAD06.setTab('plan_rates')">
            ${typeof I18n !== 'undefined' && I18n.t ? I18n.t('plan_rates', 'Plan Rates') : 'Plan Rates'} <span style="font-size:12px; font-weight:600; opacity:0.75; margin-left:4px;">(${totalPlanRates})</span>
          </button>
          <button class="tab ${activeTab === 'billing_rules' ? 'active' : ''}" onclick="ScreenAD06.setTab('billing_rules')">
            ${I18n.t('billing_rules')} <span style="font-size:12px; font-weight:600; opacity:0.75; margin-left:4px;">(${activeBillingRules})</span>
          </button>
          ` : ''}
        </div>

        <div style="display:flex; align-items:center; gap:10px; flex:1; justify-content:flex-end; max-width:480px; min-width:260px;">
          <div style="position:relative; flex:1; max-width:280px; min-width:180px;">
            <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--ez-outline, var(--color-outline)); display:inline-flex; align-items:center; pointer-events:none;">
              ${Components.icon('search', 14)}
            </span>
            <input type="text" id="ad06-search-input" value="${searchQuery}"
                   placeholder="${searchPlaceholderText}"
                   style="width:100%; height:38px; padding:0 12px 0 36px; border:1px solid var(--ez-border, var(--color-outline-variant)); border-radius:8px; font-size:13px; font-family:'Inter',sans-serif; background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); outline:none; transition:border-color 0.15s ease;"
                   onfocus="this.style.borderColor='var(--ez-primary, var(--color-primary))'"
                   onblur="this.style.borderColor='var(--ez-border, var(--color-outline-variant))'">
          </div>
          <button class="btn btn-sm" id="ad06-btn-add" style="height:38px; padding:0 16px; border:none; border-radius:8px; background:var(--color-primary); color:var(--color-surface); font-size:13px; font-weight:700; font-family:'Inter',sans-serif; cursor:pointer; display:inline-flex; align-items:center; gap:6px; white-space:nowrap; box-shadow:0 4px 14px rgba(15,17,66,0.25); transition:all 0.15s ease;" onmouseenter="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 18px rgba(15,17,66,0.32)';" onmouseleave="this.style.transform='none'; this.style.boxShadow='0 4px 14px rgba(15,17,66,0.25)';" onclick="${addBtnAction}">${Components.icon('plus', 14)} ${addBtnLabel}</button>
        </div>
      </div>
    `;

    let tableHtml = '';

    if (activeTab === 'areas') {
      const sorted = [...areas].sort((a, b) => a.sort_order - b.sort_order);
      const filtered = sorted.filter(a => {
        if (a.is_deleted) return false;
        if (!searchQuery) return true;
        return (a.name && a.name.toLowerCase().includes(searchQuery)) ||
               (a.name_mm && a.name_mm.includes(searchQuery)) ||
               (a.code && a.code.toLowerCase().includes(searchQuery)) ||
               (a.region && a.region.toLowerCase().includes(searchQuery));
      });
      const totalFiltered = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      const startIndex = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

      const rowsHtml = pageItems.length ? pageItems.map((a) => {
        const realIdx = areas.indexOf(a);
        return `
        <tr class="ad06-table-row" draggable="true" data-idx="${realIdx}"
            ondragstart="ScreenAD06.handleDragStart(event, 'areas', ${realIdx})"
            ondragend="ScreenAD06.handleDragEnd(event)"
            ondragover="ScreenAD06.handleDragOver(event)"
            ondragenter="ScreenAD06.handleDragEnter(event)"
            ondragleave="ScreenAD06.handleDragLeave(event)"
            ondrop="ScreenAD06.handleDrop(event, 'areas', ${realIdx})">
          <td class="col-drag" style="${dragHandleStyle}" title="${I18n.t('drag_to_reorder')}"><span style="display:inline-flex; align-items:center; justify-content:center; vertical-align:middle;">${Components.icon('gripVertical', 14)}</span></td>
          <td style="font-weight:600; color:var(--ez-primary); font-family:monospace; font-size:12px;">${a.code}</td>
          <td style="font-weight:600;">${a.name}</td>
          <td>${a.name_mm || ''}</td>
          <td>${a.region}</td>
          <td style="text-align:center;">
            <span style="font-size:12px; font-weight:700; min-width:20px; display:inline-block;">${a.sort_order}</span>
          </td>
          <td>
            <label style="position:relative; display:inline-block; width:40px; height:22px; cursor:pointer;">
              <input type="checkbox" ${a.is_active ? 'checked' : ''} onchange="ScreenAD06.toggleActive('areas', ${realIdx})" style="opacity:0; width:0; height:0;">
              <span style="position:absolute; inset:0; background:${a.is_active ? 'var(--ez-secondary-container)' : 'var(--ez-border)'}; border-radius:11px; transition:0.3s;"></span>
              <span style="position:absolute; left:${a.is_active ? '19px' : '3px'}; top:3px; width:16px; height:16px; background:var(--ez-surface); border-radius:50%; transition:0.3s; box-shadow:0 1px 3px rgba(0,0,0,0.2);"></span>
            </label>
          </td>
          <td style="font-size:12px; color:var(--ez-text-secondary);">${formatDateShort(a.created_at)}</td>
          <td style="font-size:12px; color:var(--ez-text-secondary);">${formatDateShort(a.updated_at)}</td>
          <td class="col-actions">
            <div style="display:flex; align-items:center; gap:6px; justify-content:center;">
              <button class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:4px 8px; border-radius:6px; border:1px solid var(--ez-border, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); transition:all 0.15s ease;" onclick="ScreenAD06.showEditModal('areas', ${realIdx})">
                ${Components.icon('pencil', 12)} ${I18n.t('edit', 'Edit')}
              </button>
            </div>
          </td>
        </tr>
      `}).join('') : `<tr><td colspan="10" style="text-align:center; padding:32px; color:var(--ez-text-secondary);"><div style="display:flex; flex-direction:column; align-items:center; gap:8px;">${Components.icon('search', 22)}<span>${L('No matching areas found', 'ကိုက်ညီသော ဒေသများ မတွေ့ပါ')}</span></div></td></tr>`;

      tableHtml = `
        <div class="ad06-card" style="padding:0; overflow:hidden;">
          <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;" role="region" aria-label="${L('Areas table', 'ဒေသများ ဇယား')}">
            <table class="ad06-table" style="min-width:1050px; width:100%;">
              <thead>
                <tr style="background:var(--ez-surface-container-low, var(--color-surface-container-low)); border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant));">
                  <th scope="col" class="col-drag" style="width:36px; padding:12px 6px; text-align:center;"></th>
                  <th scope="col">${I18n.t('code')}</th>
                  <th scope="col">${I18n.t('name_en')}</th>
                  <th scope="col">${I18n.t('name_mm')}</th>
                  <th scope="col">${I18n.t('region')}</th>
                  <th scope="col" style="text-align:center;">${I18n.t('sort_order')}</th>
                  <th scope="col">${I18n.t('is_active')}</th>
                  <th scope="col">${I18n.t('created_at')}</th>
                  <th scope="col">${I18n.t('updated_at')}</th>
                  <th scope="col" class="col-actions">${I18n.t('actions') || 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
          ${buildPaginationFooter(totalFiltered, areas.filter(a => !a.is_deleted).length, (typeof I18n !== 'undefined' && I18n.getLang() === 'mm') ? 'နေရာဒေသ' : 'areas', totalPages, pageItems.length)}
        </div>
      `;

    } else if (activeTab === 'plans') {
      const sorted = [...plans].sort((a, b) => a.sort_order - b.sort_order);
      const filtered = sorted.filter(p => {
        if (p.is_deleted) return false;
        if (!searchQuery) return true;
        return (p.name && p.name.toLowerCase().includes(searchQuery)) ||
               (p.name_mm && p.name_mm.includes(searchQuery)) ||
               (p.code && p.code.toLowerCase().includes(searchQuery));
      });
      const totalFiltered = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      const startIndex = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

      const rowsHtml = pageItems.length ? pageItems.map((p) => {
        const realIdx = plans.indexOf(p);
        const featureCount = Object.values(p.features || {}).filter(v => v).length;
        const shopLimitText = p.shop_limit ? L(`${p.shop_limit} shop`, `${p.shop_limit} ဆိုင်`) : `<span style="color:var(--ez-text-secondary);">${L('Unlimited', 'အကန့်အသတ်မရှိ')}</span>`;
        const extraShopPriceText = p.additional_shop_price_mmk > 0 ? MockData.formatMMK(p.additional_shop_price_mmk) : '-';
        const quotaText = p.monthly_reservation_quota ? L(`${p.monthly_reservation_quota} resv`, `${p.monthly_reservation_quota} ကြိမ်`) : `<span style="color:var(--ez-text-secondary);">${L('Unlimited', 'အကန့်အသတ်မရှိ')}</span>`;
        const overageText = p.overage_price_mmk > 0 ? `${MockData.formatMMK(p.overage_price_mmk)}/${L('resv', 'ကြိမ်')}` : '-';
        const trialBadge = p.is_trial
          ? `<span style="font-size:12px; font-weight:700; background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); padding:2px 8px; border-radius:9999px;">${L(`Trial (${p.trial_days || 60}d)`, `အစမ်းသုံး (${p.trial_days || 60} ရက်)`)}</span>`
          : `<span style="font-size:12px; color:var(--ez-text-secondary);">${L('Standard Paid', 'ပုံမှန် အခပေး')}</span>`;

        return `
        <tr class="ad06-table-row" draggable="true" data-idx="${realIdx}"
            ondragstart="ScreenAD06.handleDragStart(event, 'plans', ${realIdx})"
            ondragend="ScreenAD06.handleDragEnd(event)"
            ondragover="ScreenAD06.handleDragOver(event)"
            ondragenter="ScreenAD06.handleDragEnter(event)"
            ondragleave="ScreenAD06.handleDragLeave(event)"
            ondrop="ScreenAD06.handleDrop(event, 'plans', ${realIdx})">
          <td class="col-drag" style="${dragHandleStyle}" title="${I18n.t('drag_to_reorder')}"><span style="display:inline-flex; align-items:center; justify-content:center; vertical-align:middle;">${Components.icon('gripVertical', 14)}</span></td>
          <td style="font-weight:600; color:var(--ez-primary); font-family:monospace; font-size:12px;">${p.code}</td>
          <td style="font-weight:600;">${p.name}</td>
          <td>${p.name_mm || ''}</td>
          <td style="font-weight:700; color:var(--ez-primary);">${MockData.formatMMK(p.price_mmk)}</td>
          <td>${shopLimitText}</td>
          <td>${extraShopPriceText}</td>
          <td>${quotaText}</td>
          <td>${overageText}</td>
          <td>${trialBadge}</td>
          <td style="text-align:center;">${p.max_menus}</td>
          <td style="text-align:center;">${p.max_staff !== null && p.max_staff !== undefined ? p.max_staff : `<span style="color:var(--ez-text-secondary);">${L('Unlimited', 'အကန့်အသတ်မရှိ')}</span>`}</td>
          <td>
            <span style="font-size:12px; background:var(--ez-primary-container); color:var(--ez-primary); padding:2px 8px; border-radius:12px; font-weight:600;">${L(`${featureCount} features`, `လုပ်ဆောင်ချက် ${featureCount} ခု`)}</span>
          </td>
          <td style="text-align:center;">
            <span style="font-size:12px; font-weight:700; min-width:20px; display:inline-block;">${p.sort_order}</span>
          </td>
          <td>
            <label style="position:relative; display:inline-block; width:40px; height:22px; cursor:pointer;">
              <input type="checkbox" ${p.is_active ? 'checked' : ''} onchange="ScreenAD06.toggleActive('plans', ${realIdx})" style="opacity:0; width:0; height:0;">
              <span style="position:absolute; inset:0; background:${p.is_active ? 'var(--ez-secondary-container)' : 'var(--ez-border)'}; border-radius:11px; transition:0.3s;"></span>
              <span style="position:absolute; left:${p.is_active ? '19px' : '3px'}; top:3px; width:16px; height:16px; background:var(--ez-surface); border-radius:50%; transition:0.3s; box-shadow:0 1px 3px rgba(0,0,0,0.2);"></span>
            </label>
          </td>
          <td style="font-size:12px; color:var(--ez-text-secondary);">${formatDateShort(p.created_at)}</td>
          <td style="font-size:12px; color:var(--ez-text-secondary);">${formatDateShort(p.updated_at)}</td>
          <td class="col-actions">
            <div style="display:flex; align-items:center; gap:6px; justify-content:center;">
              <button class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:4px 8px; border-radius:6px; border:1px solid var(--ez-border, var(--color-outline-variant)); background:var(--ez-surface, var(--color-surface)); color:var(--ez-text, var(--color-on-surface)); transition:all 0.15s ease;" onclick="ScreenAD06.showEditModal('plans', ${realIdx})">
                ${Components.icon('pencil', 12)} ${I18n.t('edit', 'Edit')}
              </button>
            </div>
          </td>
        </tr>
      `}).join('') : `<tr><td colspan="18" style="text-align:center; padding:32px; color:var(--ez-text-secondary);"><div style="display:flex; flex-direction:column; align-items:center; gap:8px;">${Components.icon('search', 22)}<span>${L('No matching plans found', 'ကိုက်ညီသော အစီအစဉ်များ မတွေ့ပါ')}</span></div></td></tr>`;

      tableHtml = `
        <div style="margin-bottom:12px; padding:12px 16px; border-radius:10px; border:1px solid var(--ez-border); background:var(--ez-info-container); color:var(--ez-primary); display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; font-size:12.5px; line-height:1.5;">
          <div style="display:flex; align-items:center; gap:8px; flex:1; min-width:260px;">
            <span style="flex-shrink:0; color:var(--ez-info);">${Components.icon('info', 16)}</span>
            <span>
              ${L(
                '<strong>Billing Policy:</strong> Extra-shop fees are billed <strong>monthly per additional shop (no proration)</strong>. Starter monthly quota is <strong>75 visits/month</strong>. Manage effective-dated price changes in the <strong>Plan Rates</strong> tab.',
                '<strong>ငွေတောင်းခံမှု မူဝါဒ:</strong> အပိုဆိုင်ခွဲကြေးကို <strong>အပိုဆိုင်တစ်ဆိုင်လျှင် လစဉ်အပြည့် (ရက်အချိုးကျ မတွက်ပါ)</strong> ကောက်ခံပါသည်။ Starter လစဉ်ခွဲတမ်းမှာ <strong>၇၅ ကြိမ်/လ</strong> ဖြစ်ပါသည်။ အသက်ဝင်မည့်ရက်အလိုက် နှုန်းထားပြင်ဆင်မှုများကို <strong>Plan Rates</strong> tab တွင် စီမံနိုင်ပါသည်။'
              )}
            </span>
          </div>
          <button type="button" class="btn btn-sm" style="height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--ez-primary); background:var(--ez-surface); color:var(--ez-primary); font-size:12px; font-weight:700; display:inline-flex; align-items:center; gap:6px; white-space:nowrap; cursor:pointer;" onclick="ScreenAD06.setTab('plan_rates')">
            ${Components.icon('calendar', 13)} ${L('Open Plan Rates', 'Plan Rates ဖွင့်မည်')}
          </button>
        </div>
        <div class="ad06-card" style="padding:0; overflow:hidden;">
          <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;" role="region" aria-label="${L('Plans table', 'အစီအစဉ်များ ဇယား')}">
            <table class="ad06-table" style="min-width:1450px; width:100%;">
              <thead>
                <tr style="background:var(--ez-surface-container-low, var(--color-surface-container-low)); border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant));">
                  <th scope="col" class="col-drag" style="width:36px; padding:12px 6px; text-align:center;"></th>
                  <th scope="col">${I18n.t('code')}</th>
                  <th scope="col">${I18n.t('name_en')}</th>
                  <th scope="col">${I18n.t('name_mm')}</th>
                  <th scope="col">${I18n.t('monthly_price')}</th>
                  <th scope="col">${L('Shop Limit', 'ဆိုင်အရေအတွက် ကန့်သတ်ချက်')}</th>
                  <th scope="col">${L('Extra Shop Price', 'အပိုဆိုင်ခွဲ စျေးနှုန်း')}</th>
                  <th scope="col">${L('Monthly Quota', 'လစဉ် ခွဲတမ်း')}</th>
                  <th scope="col">${L('Overage Price', 'ကျော်လွန်ခ စျေးနှုန်း')}</th>
                  <th scope="col">${L('Trial Conditions', 'အစမ်းသုံး သတ်မှတ်ချက်')}</th>
                  <th scope="col" style="text-align:center;">${L('Max Menus', 'အများဆုံး မီနူး')}</th>
                  <th scope="col" style="text-align:center;">${L('Max Staff', 'အများဆုံး ဝန်ထမ်း')}</th>
                  <th scope="col">${I18n.t('features')}</th>
                  <th scope="col" style="text-align:center;">${I18n.t('sort_order')}</th>
                  <th scope="col">${I18n.t('is_active')}</th>
                  <th scope="col">${I18n.t('created_at')}</th>
                  <th scope="col">${I18n.t('updated_at')}</th>
                  <th scope="col" class="col-actions">${I18n.t('actions') || 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
          ${buildPaginationFooter(totalFiltered, plans.filter(p => !p.is_deleted).length, (typeof I18n !== 'undefined' && I18n.getLang() === 'mm') ? 'အစီအစဉ်' : 'plans', totalPages, pageItems.length)}
        </div>
      `;

    } else if (activeTab === 'plan_rates') {
      const currentMonth = getCurrentBillingMonth();
      if (!ratePreviewMonth) ratePreviewMonth = currentMonth;
      const isFuturePreview = ratePreviewMonth > currentMonth;
      const activePlanList = plans.filter(p => !p.is_deleted && p.is_active).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

      const previewCardsHtml = activePlanList.map(p => {
        const eff = getEffectiveRateForMonth(p.code, ratePreviewMonth);
        const effStatus = eff ? getPlanRateStatus(eff.effective_from) : 'past';
        const badgeHtml = isFuturePreview
          ? `<span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:9999px; background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); white-space:nowrap;">${L('Scheduled Preview', 'ကြိုတင်သတ်မှတ်မှု အစမ်းကြည့်')}</span>`
          : `<span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:9999px; background:var(--ez-surface-container-low); border:1px solid var(--ez-border); color:var(--ez-text-secondary); white-space:nowrap; display:inline-flex; align-items:center; gap:4px;">${Components.icon('lock', 11)} ${L('Finalized · Read-Only', 'အတည်ပြုပြီး · ဖတ်ရုံသာ')}</span>`;
        if (!eff) {
          return `
            <div style="border:1px solid var(--ez-border); border-radius:10px; padding:14px; background:var(--ez-surface);">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
                <strong style="font-size:13.5px; color:var(--ez-primary);">${p.name} <span style="font-family:monospace; font-size:11.5px; color:var(--ez-text-secondary);">(${p.code})</span></strong>
                ${badgeHtml}
              </div>
              <div style="font-size:12px; color:var(--ez-text-secondary);">${L('No effective rate configured for this month.', 'ဤလအတွက် အသက်ဝင်မည့် နှုန်းထား မရှိသေးပါ။')}</div>
            </div>`;
        }
        const quotaLabel = eff.monthly_reservation_quota != null
          ? L(`${eff.monthly_reservation_quota} visits/mo`, `${eff.monthly_reservation_quota} ကြိမ်/လ`)
          : L('Unlimited', 'အကန့်အသတ်မရှိ');
        const overageLabel = eff.overage_price_mmk > 0
          ? `${MockData.formatMMK(eff.overage_price_mmk)}/${L('visit', 'ကြိမ်')}`
          : '—';
        const extraLabel = eff.additional_shop_price_mmk > 0
          ? `${MockData.formatMMK(eff.additional_shop_price_mmk)}/${L('shop/mo', 'ဆိုင်/လ')}`
          : '—';
        return `
          <div style="border:1px solid ${effStatus === 'future' ? 'var(--ez-secondary)' : 'var(--ez-border)'}; border-radius:10px; padding:14px; background:var(--ez-surface); display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:14px; color:var(--ez-primary);">${p.name} <span style="font-family:monospace; font-size:11.5px; color:var(--ez-text-secondary);">(${p.code})</span></strong>
              ${badgeHtml}
            </div>
            <div style="font-size:20px; font-weight:700; color:var(--ez-primary); letter-spacing:-0.01em;">
              ${MockData.formatMMK(eff.price_mmk)} <span style="font-size:12px; font-weight:500; color:var(--ez-text-secondary);">/ ${L('month', 'လ')}</span>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:12px; color:var(--ez-text-secondary); padding-top:6px; border-top:1px dashed var(--ez-border);">
              <div>${L('Extra Shop', 'အပိုဆိုင်ခွဲ')}: <strong style="color:var(--ez-text);">${extraLabel}</strong></div>
              <div>${L('Quota', 'ခွဲတမ်း')}: <strong style="color:var(--ez-text);">${quotaLabel}</strong></div>
              <div>${L('Overage', 'ကျော်လွန်ခ')}: <strong style="color:var(--ez-text);">${overageLabel}</strong></div>
              <div>${L('Applied Rule', 'အသုံးပြုသည့်နှုန်း')}: <strong style="font-family:monospace; color:var(--ez-primary);">${eff.effective_from}</strong></div>
            </div>
          </div>`;
      }).join('');

      const sortedRates = [...planRates]
        .filter(r => !r.is_deleted)
        .sort((a, b) => {
          const cmpDate = (b.effective_from || '').localeCompare(a.effective_from || '');
          return cmpDate !== 0 ? cmpDate : (a.plan_code || '').localeCompare(b.plan_code || '');
        });

      const filtered = sortedRates.filter(r => {
        if (!searchQuery) return true;
        return (r.plan_code && r.plan_code.toLowerCase().includes(searchQuery)) ||
               (r.effective_from && r.effective_from.includes(searchQuery)) ||
               (r.reason && r.reason.toLowerCase().includes(searchQuery)) ||
               (r.created_by && r.created_by.toLowerCase().includes(searchQuery));
      });
      const totalFiltered = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      const startIndex = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

      const rowsHtml = pageItems.length ? pageItems.map(r => {
        const planMeta = plans.find(p => p.code === r.plan_code);
        const status = getPlanRateStatus(r.effective_from);
        const isCurrentEffective = (() => {
          const eff = getEffectiveRateForMonth(r.plan_code, currentMonth);
          return eff && eff.id === r.id;
        })();
        const statusBadge = status === 'future'
          ? `<span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:9999px; background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); white-space:nowrap;">${L('Scheduled · Future', 'ကြိုတင်သတ်မှတ် · အနာဂတ်')}</span>`
          : isCurrentEffective
            ? `<span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:9999px; background:var(--ez-primary-container); color:var(--ez-primary); white-space:nowrap; display:inline-flex; align-items:center; gap:4px;">${Components.icon('lock', 10)} ${L('Current · Read-Only', 'လက်ရှိ · ဖတ်ရုံသာ')}</span>`
            : `<span style="font-size:11px; font-weight:600; padding:2px 8px; border-radius:9999px; background:var(--ez-surface-container-low); border:1px solid var(--ez-border); color:var(--ez-text-secondary); white-space:nowrap; display:inline-flex; align-items:center; gap:4px;">${Components.icon('lock', 10)} ${L('Past · Read-Only', 'ယခင် · ဖတ်ရုံသာ')}</span>`;
        const quotaText = r.monthly_reservation_quota != null
          ? L(`${r.monthly_reservation_quota} visits`, `${r.monthly_reservation_quota} ကြိမ်`)
          : `<span style="color:var(--ez-text-secondary);">${L('Unlimited', 'အကန့်အသတ်မရှိ')}</span>`;
        const overageText = r.overage_price_mmk > 0 ? `${MockData.formatMMK(r.overage_price_mmk)}/${L('visit', 'ကြိမ်')}` : '—';
        const extraShopText = r.additional_shop_price_mmk > 0 ? `${MockData.formatMMK(r.additional_shop_price_mmk)}/${L('shop/mo', 'ဆိုင်/လ')}` : '—';
        const actionHtml = status === 'future'
          ? `<div style="display:flex; align-items:center; gap:6px; justify-content:center;">
              <button type="button" class="btn btn-ghost btn-sm" style="font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:4px 8px; border-radius:6px; border:1px solid var(--ez-border); background:var(--ez-surface); color:var(--ez-text);" onclick="ScreenAD06.showEditPlanRateModal('${r.id}')">
                ${Components.icon('pencil', 12)} ${I18n.t('edit', 'Edit')}
              </button>
              <button type="button" class="btn btn-ghost btn-sm" aria-label="${L('Delete scheduled rate', 'ကြိုတင်သတ်မှတ်နှုန်းထား ဖျက်မည်')}" style="font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:4px; padding:4px 8px; border-radius:6px; border:1px solid var(--ez-danger); background:var(--ez-surface); color:var(--ez-danger);" onclick="ScreenAD06.deletePlanRate('${r.id}')">
                ${Components.icon('trash2', 12)}
              </button>
            </div>`
          : `<span style="font-size:11.5px; color:var(--ez-text-secondary); display:inline-flex; align-items:center; gap:4px; font-weight:600;">${Components.icon('lock', 12)} ${L('Read-Only', 'ဖတ်ရုံသာ')}</span>`;
        return `
          <tr class="ad06-table-row" style="${isCurrentEffective ? 'background:var(--ez-surface-container-low);' : ''}">
            <td style="white-space:nowrap;">
              <div style="font-weight:700; color:var(--ez-primary);">${planMeta ? planMeta.name : r.plan_code}</div>
              <div style="font-family:monospace; font-size:11px; color:var(--ez-text-secondary);">${r.plan_code}</div>
            </td>
            <td style="white-space:nowrap;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-family:monospace; font-weight:700; color:var(--ez-primary); font-size:13px;">${r.effective_from}</span>
                ${statusBadge}
              </div>
            </td>
            <td style="font-weight:700; color:var(--ez-primary); white-space:nowrap;">${MockData.formatMMK(r.price_mmk)}</td>
            <td style="white-space:nowrap;">${extraShopText}</td>
            <td style="white-space:nowrap;">${quotaText}</td>
            <td style="white-space:nowrap;">${overageText}</td>
            <td style="font-size:12px; color:var(--ez-text-secondary); max-width:240px; min-width:160px; white-space:normal;">${r.reason || '—'}</td>
            <td style="font-size:12px; color:var(--ez-text-secondary); white-space:nowrap;">${r.created_by || 'system_admin'}</td>
            <td style="font-size:12px; color:var(--ez-text-secondary); white-space:nowrap;">${formatDateShort(r.created_at)}</td>
            <td class="col-actions">${actionHtml}</td>
          </tr>`;
      }).join('') : `<tr><td colspan="10" style="text-align:center; padding:32px; color:var(--ez-text-secondary);"><div style="display:flex; flex-direction:column; align-items:center; gap:8px;">${Components.icon('search', 22)}<span>${L('No matching plan rates found', 'ကိုက်ညီသော နှုန်းထားမှတ်တမ်းများ မတွေ့ပါ')}</span></div></td></tr>`;

      tableHtml = `
        <div class="ad06-card" style="padding:16px 20px; margin-bottom:14px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:12px;">
            <div>
              <div style="font-size:14px; font-weight:700; color:var(--ez-primary); display:flex; align-items:center; gap:6px;">
                ${Components.icon('calendar', 15)} ${L('Effective Month Rate Preview (BAT-12)', 'အသက်ဝင်မည့်လ နှုန်းထား အစမ်းကြည့်ရှုမှု (BAT-12)')}
              </div>
              <div style="font-size:12px; color:var(--ez-text-secondary); margin-top:2px;">
                ${L('Shows the exact plan rate row selected for billing in the chosen month. Extra-shop fees are monthly with no proration.', 'ရွေးချယ်ထားသောလအတွက် BAT-12 မှ အသုံးပြုမည့် နှုန်းထားကို ပြသထားပါသည်။ အပိုဆိုင်ခွဲကြေးသည် ရက်အချိုးကျ မတွက်ဘဲ လစဉ်အပြည့် ဖြစ်ပါသည်။')}
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <label for="ad06-rate-preview-month" style="font-size:12px; font-weight:600; color:var(--ez-text-secondary); white-space:nowrap;">${L('Preview Month:', 'ကြည့်ရှုမည့်လ:')}</label>
              <input type="month" id="ad06-rate-preview-month" class="form-input" value="${ratePreviewMonth}" onchange="ScreenAD06.setRatePreviewMonth(this.value)" style="height:36px; padding:0 10px; font-size:13px; font-family:monospace; border-radius:8px; border:1px solid var(--ez-border); background:var(--ez-surface);">
            </div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px;">
            ${previewCardsHtml}
          </div>
        </div>

        <div class="ad06-card" style="padding:0; overflow:hidden;">
          <div style="padding:12px 16px; border-bottom:1px solid var(--ez-border); background:var(--ez-surface-container-low); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; font-size:12px; color:var(--ez-text-secondary);">
            <span style="display:inline-flex; align-items:center; gap:6px;">
              ${Components.icon('info', 14)} ${L('Versioned plan rates (plan_rates): Past & current months are immutable. Only future months (starting 1st) can be scheduled, edited, or deleted.', 'ဗားရှင်းအလိုက် နှုန်းထားများ (plan_rates): ယခင်နှင့် လက်ရှိလများကို ပြင်ဆင်၍မရပါ။ အနာဂတ်လ (၁ ရက်နေ့) များကိုသာ အသစ်ထည့်/ပြင်ဆင်/ဖျက်နိုင်ပါသည်။')}
            </span>
          </div>
          <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;" role="region" aria-label="${L('Plan rates history table', 'နှုန်းထားမှတ်တမ်း ဇယား')}">
            <table class="ad06-table" style="min-width:1280px; width:100%;">
              <thead>
                <tr style="background:var(--ez-surface-container-low, var(--color-surface-container-low)); border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant));">
                  <th scope="col">${L('Plan', 'အစီအစဉ်')}</th>
                  <th scope="col">${L('Effective From', 'အသက်ဝင်မည့်ရက်')}</th>
                  <th scope="col">${L('Base Fee (MMK)', 'အခြေခံကြေး (MMK)')}</th>
                  <th scope="col">${L('Extra Shop Fee', 'အပိုဆိုင်ခွဲကြေး')}</th>
                  <th scope="col">${L('Monthly Quota', 'လစဉ် ခွဲတမ်း')}</th>
                  <th scope="col">${L('Overage Rate', 'ကျော်လွန်ခ')}</th>
                  <th scope="col">${L('Revision Reason', 'ပြင်ဆင်သည့် အကြောင်းရင်း')}</th>
                  <th scope="col">${L('Created By', 'ဖန်တီးသူ')}</th>
                  <th scope="col">${I18n.t('created_at')}</th>
                  <th scope="col" class="col-actions">${I18n.t('actions') || 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
          ${buildPaginationFooter(totalFiltered, totalPlanRates, isMm() ? 'နှုန်းထား' : 'plan rates', totalPages, pageItems.length)}
        </div>
      `;

    } else if (activeTab === 'billing_rules') {
      const filtered = billingRules.filter(r => {
        if (r.is_deleted) return false;
        if (!searchQuery) return true;
        return (r.effective_from && r.effective_from.includes(searchQuery)) ||
               (r.change_reason && r.change_reason.toLowerCase().includes(searchQuery)) ||
               (r.note && r.note.toLowerCase().includes(searchQuery));
      });
      const totalFiltered = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      const startIndex = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

      const rowsHtml = pageItems.length ? pageItems.map(r => `
        <tr class="ad06-table-row" ${activeBillingRule && r.effective_from === activeBillingRule.effective_from ? 'aria-current="true"' : ''} style="${activeBillingRule && r.effective_from === activeBillingRule.effective_from ? 'background:var(--ez-surface-container-low);' : ''}">
          <td style="font-weight:700; color:var(--ez-primary); font-family:monospace; font-size:13px; white-space:nowrap;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span>${r.effective_from}</span>
              ${activeBillingRule && r.effective_from === activeBillingRule.effective_from ? `<span aria-label="${L('Currently active billing rule', 'လက်ရှိ အသုံးပြုနေသော ငွေတောင်းခံမှုစည်းမျဉ်း')}" style="font-size:11px; font-weight:700; background:var(--ez-secondary-container); color:var(--ez-on-secondary-container); padding:2px 8px; border-radius:9999px; white-space:nowrap;">${L('Current', 'လက်ရှိ')}</span>` : ''}
            </div>
          </td>
          <td style="white-space:nowrap;">${L(`+${r.auto_complete_days}d`, `+${r.auto_complete_days} ရက်`)}</td>
          <td style="font-weight:600; white-space:nowrap;">${L(`Day ${r.invoice_day}`, `${r.invoice_day} ရက်နေ့`)}</td>
          <td style="font-weight:600; color:var(--ez-danger); white-space:nowrap;">${L(`Day ${r.payment_due_day}`, `${r.payment_due_day} ရက်နေ့`)}</td>
          <td style="white-space:nowrap;">${L(`+${r.reminder_after_days}d / +${r.suspend_after_days}d`, `+${r.reminder_after_days} ရက် / +${r.suspend_after_days} ရက်`)}</td>
          <td style="white-space:nowrap;">${L(`Day ${r.plan_change_deadline_day}`, `${r.plan_change_deadline_day} ရက်နေ့`)}</td>
          <td style="white-space:nowrap;">${L(`${r.upgrade_suggest_avg_visits} visits / ${r.upgrade_suggest_months || 3}m`, `${r.upgrade_suggest_avg_visits} ကြိမ် / ${r.upgrade_suggest_months || 3} လ`)}</td>
          <td style="white-space:nowrap;">${r.tax_rate_pct}%</td>
          <td style="font-size:12px; color:var(--ez-text-secondary); max-width:240px; min-width:160px; white-space:normal;">${r.change_reason || r.note || '-'}</td>
          <td style="font-size:12px; color:var(--ez-text-secondary); white-space:nowrap;">${r.created_by || 'system_admin'}</td>
          <td style="font-size:12px; color:var(--ez-text-secondary); white-space:nowrap;">${formatDateShort(r.created_at)}</td>
        </tr>`).join('') : `<tr><td colspan="11" style="text-align:center; padding:32px; color:var(--ez-text-secondary);"><div style="display:flex; flex-direction:column; align-items:center; gap:8px;">${Components.icon('search', 22)}<span>${L('No matching billing rules found', 'ကိုက်ညီသော ငွေတောင်းခံမှု စည်းမျဉ်းများ မတွေ့ပါ')}</span></div></td></tr>`;

      tableHtml = `
        <div class="ad06-card" style="padding:0; overflow:hidden;">
          <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;" role="region" aria-label="${L('Billing rules table', 'ငွေတောင်းခံမှု စည်းမျဉ်းများ ဇယား')}">
            <table class="ad06-table" style="min-width:1300px; width:100%;">
              <thead>
                <tr style="background:var(--ez-surface-container-low, var(--color-surface-container-low)); border-bottom:1px solid var(--ez-outline-variant, var(--color-outline-variant));">
                  <th scope="col">${L('Effective Month', 'အသက်ဝင်မည့် လ')}</th>
                  <th scope="col">${L('Auto-Complete', 'အလိုအလျောက် ပြီးစီးရက်')}</th>
                  <th scope="col">${L('Invoice Issue', 'ငွေတောင်းခံလွှာ ထုတ်ရက်')}</th>
                  <th scope="col">${L('Payment Due', 'ငွေပေးချေရမည့် နောက်ဆုံးရက်')}</th>
                  <th scope="col">${L('Reminder / Suspend', 'သတိပေးချက် / ဆိုင်းငံ့ရက်')}</th>
                  <th scope="col">${L('Plan Cutoff', 'အစီအစဉ်ပြောင်း နောက်ဆုံးရက်')}</th>
                  <th scope="col">${L('Standard Auto-Upgrade', 'Standard အလိုအလျောက် အဆင့်မြှင့်မှု')}</th>
                  <th scope="col">${L('Tax Rate', 'အခွန်နှုန်း')}</th>
                  <th scope="col">${L('Revision Reason', 'ပြင်ဆင်သည့် အကြောင်းရင်း')}</th>
                  <th scope="col">${L('Created By', 'ဖန်တီးသူ')}</th>
                  <th scope="col">${I18n.t('created_at')}</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
          ${buildPaginationFooter(totalFiltered, billingRules.filter(b => !b.is_deleted).length, (typeof I18n !== 'undefined' && I18n.getLang() === 'mm') ? 'စည်းမျဉ်း' : 'billing rules', totalPages, pageItems.length)}
        </div>
      `;
    }

    const content = `
      <style>
        :root {
          --ez-primary: var(--color-primary);
          --ez-on-primary: var(--color-on-primary);
          --ez-primary-container: var(--color-primary-container);
          --ez-secondary: var(--color-secondary);
          --ez-secondary-container: var(--color-secondary-container);
          --ez-on-secondary-container: var(--color-on-secondary-container);
          --ez-surface: var(--color-surface);
          --ez-surface-container-low: var(--color-surface-container-low);
          --ez-border: var(--color-outline-variant);
          --ez-text-secondary: var(--color-outline);
          --ez-danger: var(--color-error);
          --ez-danger-bg: var(--color-error-container);
          --ez-info: var(--color-info);
          --ez-info-container: var(--color-info-container);
        }
        .ad06-master-screen {
          width: 100%;
          padding-bottom: 90px;
        }
        .ad06-master-screen .page-header {
          margin-bottom: 8px !important;
        }
        .ad06-sticky-tabs-bar {
          position: sticky;
          top: var(--header-height, 64px);
          z-index: 40;
          background: var(--color-bg, #f8f9fa);
          padding: 6px 0 10px 0;
          margin-bottom: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          border-bottom: 1px solid var(--ez-border, var(--color-outline-variant));
        }
        .ad06-card {
          position: relative;
          z-index: 1;
          border-radius: 12px;
          border: 1px solid var(--ez-border, var(--color-outline-variant));
          border-top: 1px solid rgba(255, 255, 255, 0.8);
          border-left: 1px solid rgba(255, 255, 255, 0.8);
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 2px 8px rgba(19, 21, 70, 0.03);
          font-family: 'Inter', sans-serif;
        }
        .ad06-table {
          width: 100%;
          border-collapse: collapse;
          font-family: 'Inter', sans-serif;
        }
        .ad06-table th {
          padding: 12px 16px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--ez-text-secondary, var(--color-on-surface-variant));
          border-bottom: 1px solid var(--ez-border, var(--color-outline-variant));
          white-space: nowrap;
        }
        .ad06-table td {
          padding: 12px 16px;
          border-bottom: 1px solid var(--ez-border, var(--color-outline-variant));
          vertical-align: middle;
          font-size: 13px;
          color: var(--ez-text, var(--color-on-surface));
        }
        .ad06-table-row {
          transition: background 0.15s ease;
        }
        .ad06-table-row:hover {
          background: var(--ez-surface-container-low, var(--color-surface-container-low));
        }
        .ad06-table th.col-actions,
        .ad06-table td.col-actions {
          position: sticky;
          right: 0;
          width: 160px;
          min-width: 160px;
          max-width: 160px;
          box-sizing: border-box;
          text-align: center;
          white-space: nowrap;
          z-index: 2;
          box-shadow: -4px 0 8px -2px rgba(19, 21, 70, 0.08);
        }
        .ad06-table th.col-actions {
          background: var(--ez-surface-container-low, var(--color-surface-container-low));
          z-index: 3;
        }
        .ad06-table td.col-actions {
          background: var(--ez-surface, var(--color-surface));
        }
        .ad06-table-row:hover td.col-actions {
          background: var(--ez-surface-container-low, var(--color-surface-container-low));
        }
        .ad06-table tr.ad16-dragging {
          opacity: 0.4;
          background: var(--ez-primary-container) !important;
        }
        .ad06-table tr.ad16-drag-over td {
          border-top: 2.5px solid var(--ez-secondary-container) !important;
        }
        .ad06-table th.col-drag,
        .ad06-table td.col-drag {
          width: 36px;
          min-width: 36px;
          max-width: 36px;
          padding: 12px 6px;
          text-align: center;
          vertical-align: middle;
          box-sizing: border-box;
        }
        .ad06-table td.col-drag {
          cursor: grab;
          color: var(--ez-text-secondary, var(--color-outline));
          user-select: none;
        }
        .ad06-table-footer {
          padding: 12px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--ez-border, var(--color-outline-variant));
          background: var(--ez-surface, var(--color-surface));
          border-bottom-left-radius: 12px;
          border-bottom-right-radius: 12px;
        }
        @media (max-width: 992px) {
          .ad06-master-screen {
            padding-bottom: 70px;
          }
        }
        /* Scoped Modal Compact Spacing (fixes undefined .mb-0 double margin + 12px vertical rhythm) */
        #master-modal .modal__header {
          padding: var(--space-4, 16px) var(--space-5, 20px);
        }
        #master-modal .modal__body {
          display: flex;
          flex-direction: column;
          gap: var(--space-3, 12px);
          padding: var(--space-4, 16px) var(--space-5, 20px) var(--space-5, 20px);
          max-height: 75vh;
          scroll-padding-bottom: var(--space-3, 12px);
        }
        #master-modal .modal__body .form-group,
        #master-modal .modal__body .form-group.mb-0 {
          margin-bottom: 0;
        }
        #master-modal .modal__body .form-label {
          margin-bottom: 5px;
          font-size: 12px;
        }
        #master-modal .modal__body .form-input,
        #master-modal .modal__body .form-select {
          height: 40px;
          padding: 0 12px;
        }
        #master-modal .modal__footer {
          padding: var(--space-3, 12px) var(--space-5, 20px);
        }
        @media (max-width: 640px) {
          .ad06-master-screen {
            padding-bottom: 60px;
          }
          .ad06-sticky-tabs-bar {
            top: var(--mobile-nav-height, 56px);
            padding: 6px 0 8px 0;
            gap: 10px;
          }
          #master-modal .modal__header {
            padding: var(--space-3, 12px) var(--space-4, 16px);
          }
          #master-modal .modal__body {
            padding: var(--space-3, 12px) var(--space-4, 16px) var(--space-4, 16px);
            gap: 10px;
            max-height: 78vh;
          }
          #master-modal .modal__footer {
            padding: var(--space-3, 12px) var(--space-4, 16px);
          }
        }
      </style>
      <div class="ad06-master-screen">
        ${Components.pageHeader(I18n.t('master_data'), L('Manage Areas, Shop Plans, Plan Rates, and Billing Rules', 'ဒေသများ၊ ဆိုင်အစီအစဉ်များ၊ နှုန်းထားဗားရှင်းများနှင့် ငွေတောင်းခံမှု စည်းမျဉ်းများကို စီမံခန့်ခွဲရန်'))}
        ${tabsHtml}
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_master'), content);

    // Bind real-time search filtering per BD §3.24 (L1242)
    const searchInput = document.getElementById('ad06-search-input') || document.querySelector('.data-table-toolbar__search input');
    if (searchInput) {
      if (searchQuery) searchInput.value = searchQuery;
      searchInput.oninput = (e) => {
        searchQuery = (e.target.value || '').trim().toLowerCase();
        currentPage = 1;
        render();
        const reInput = document.getElementById('ad06-search-input') || document.querySelector('.data-table-toolbar__search input');
        if (reInput) {
          reInput.focus();
          reInput.setSelectionRange(reInput.value.length, reInput.value.length);
        }
      };
    }

    // Two-stage chained scroll: Page title scrolls first until tab bar locks, then table records scroll
    setupChainedScroll();

    // Sync with StateDock if available
    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }
  }

  let wheelHandlerAttached = false;

  function setupChainedScroll() {
    // Disabled artificial wheel interception to allow buttery smooth, native document scrolling
  }

  function setTab(tab) {
    activeTab = tab;
    searchQuery = '';
    showArchived = false;
    currentPage = 1;
    render();
  }

  function toggleActive(type, idx) {
    const item = getList(type)?.[idx];
    if (!item) return;
    const activating = !item.is_active;
    const confirmHtml = Components.confirmModal(
      activating ? I18n.t('activate_confirm_title') : I18n.t('deactivate_confirm_title'),
      activating ? I18n.t('activate_confirm_msg') : I18n.t('deactivate_confirm_msg'),
      `ScreenAD06.executeToggleActive('${type}', ${idx})`,
      activating ? L('Activate', 'ဖွင့်မည်') : L('Deactivate', 'ပိတ်မည်'),
      !activating
    );
    const div = document.createElement('div');
    div.innerHTML = confirmHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeToggleActive(type, idx) {
    const item = getList(type)?.[idx];
    if (!item) return;
    item.is_active = !item.is_active;
    item.updated_at = new Date().toISOString().split('T')[0];
    const itemCode = item.code || item.effective_from || 'item';
    logAuditEvent('update_master', 'master', itemCode, `${item.is_active ? 'Activated' : 'Deactivated'} ${type} "${itemCode}"`);
    showToast(
      item.is_active ? 'success' : 'warning',
      item.is_active ? L('Activated', 'ဖွင့်လိုက်ပါပြီ') : L('Deactivated', 'ပိတ်လိုက်ပါပြီ'),
      item.is_active
        ? L(`"${itemCode}" is now active.`, `"${itemCode}" ကို ဖွင့်လိုက်ပါပြီ။`)
        : L(`"${itemCode}" is now inactive.`, `"${itemCode}" ကို ပိတ်လိုက်ပါပြီ။`)
    );
    render();
  }

  function toggleTrialFields(isTrial, prefix = 'mst') {
    const priceInput = document.getElementById(`${prefix}-price`);
    const container = document.getElementById(`${prefix}-trial-fields-container`);
    const priceHint = document.getElementById(`${prefix}-price-hint`);
    if (isTrial) {
      if (priceInput) {
        priceInput.value = '0';
        priceInput.disabled = true;
        priceInput.style.background = 'var(--ez-surface-container-low)';
        priceInput.style.cursor = 'not-allowed';
      }
      if (priceHint) {
        priceHint.textContent = L('Price fixed at 0 MMK for trial tier per ck_shop_plans_trial', 'အစမ်းသုံးအဆင့်အတွက် လစဉ်ကြေးကို 0 MMK ဖြင့် ပုံသေသတ်မှတ်ထားပါသည်');
        priceHint.style.color = 'var(--ez-secondary)';
      }
      if (container) container.style.display = 'block';
    } else {
      if (priceInput) {
        priceInput.disabled = false;
        priceInput.style.background = 'var(--ez-surface)';
        priceInput.style.cursor = 'text';
      }
      if (priceHint) {
        priceHint.textContent = L('Monthly recurring subscription fee in MMK', 'လစဉ်ပေးသွင်းရမည့် စာရင်းသွင်းကြေး (MMK)');
        priceHint.style.color = 'var(--ez-text-secondary)';
      }
      if (container) container.style.display = 'none';
    }
  }

  function showAddModal() {
    let fields = '';
    if (activeTab === 'areas') {
      fields = `
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('code')} *</label>
          <input type="text" class="form-input" id="mst-code" placeholder="${L('e.g. yankin', 'ဥပမာ - yankin')}" required style="font-family:monospace;">
          <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:3px 0 0;">${L('lowercase snake_case only (e.g. yangon_downtown)', 'အင်္ဂလိပ်စာလုံးအသေး snake_case ဖြင့်သာ (ဥပမာ - yangon_downtown)')}</p>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_en')} *</label>
          <input type="text" class="form-input" id="mst-name" placeholder="${L('e.g. Yankin', 'ဥပမာ - Yankin')}" required>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_mm')} *</label>
          <input type="text" class="form-input" id="mst-name-mm" placeholder="${L('e.g. ရန်ကင်း', 'ဥပမာ - ရန်ကင်း')}" required>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('region')} *</label>
          <input type="text" class="form-input" id="mst-region" placeholder="${L('e.g. Yangon', 'ဥပမာ - Yangon')}" required>
        </div>
      `;
    } else {
      fields = `
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('code')} *</label>
          <input type="text" class="form-input" id="mst-code" placeholder="${L('e.g. standard', 'ဥပမာ - standard')}" required style="font-family:monospace;">
          <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:3px 0 0;">${L('lowercase English code (e.g. trial, starter, standard)', 'အင်္ဂလိပ်စာလုံးအသေး ကုဒ် (ဥပမာ - trial, starter, standard)')}</p>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_en')} *</label>
          <input type="text" class="form-input" id="mst-name" placeholder="${L('e.g. Standard Plan', 'ဥပမာ - Standard Plan')}" required>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_mm')} *</label>
          <input type="text" class="form-input" id="mst-name-mm" placeholder="${L('e.g. စံသတ်မှတ်ချက်အစီအစဉ်', 'ဥပမာ - စံသတ်မှတ်ချက်အစီအစဉ်')}" required>
        </div>

        <!-- 2026-10-18 Trial Plan Toggle (ck_shop_plans_trial) -->
        <div class="form-group mb-0" style="background:var(--ez-surface-container-low); padding:10px 12px; border-radius:8px; border:1px solid var(--ez-border);">
          <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600; font-size:13px; color:var(--ez-primary);">
            <input type="checkbox" id="mst-is-trial" onchange="ScreenAD06.toggleTrialFields(this.checked, 'mst')" style="accent-color:var(--ez-secondary);">
            ${L('Free Trial Plan', 'အခမဲ့ အစမ်းသုံး အစီအစဉ်')}
          </label>
          <p style="font-size:12px; color:var(--ez-text-secondary); margin:4px 0 0 24px;">${L('When enabled, the monthly fee is fixed at 0 MMK and the trial duration rules apply.', 'ဖွင့်ထားပါက လစဉ်ကြေးကို 0 MMK ဖြင့် ပုံသေသတ်မှတ်ပြီး အစမ်းသုံးကာလ စည်းမျဉ်းများ အသက်ဝင်ပါမည်။')}</p>
        </div>

        <!-- Conditional Trial Constraints Container (BD §3.24, DB §3.3) -->
        <div id="mst-trial-fields-container" style="display:none; background:var(--ez-surface-container-low); border:1px solid var(--ez-border); border-radius:8px; padding:10px 12px;">
          <div style="font-size:12px; font-weight:700; color:var(--ez-primary); margin-bottom:8px;">${L('Trial Plan Constraints', 'အစမ်းသုံး အစီအစဉ် သတ်မှတ်ချက်များ')}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group mb-0">
              <label class="form-label">${L('Trial Duration (Days) *', 'အစမ်းသုံးကာလ (ရက်) *')}</label>
              <input type="number" class="form-input" id="mst-trial-days" value="60" min="1">
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${L('Notice Days Before Expiry', 'သက်တမ်းမကုန်မီ ကြိုတင်အသိပေးရက်')}</label>
              <input type="number" class="form-input" id="mst-trial-notice-days" value="7" min="0">
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('monthly_price')} *</label>
            <input type="number" class="form-input" id="mst-price" placeholder="${L('e.g. 70000', 'ဥပမာ - 70000')}" min="0" required>
            <p id="mst-price-hint" style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Monthly recurring subscription fee', 'လစဉ်ပေးသွင်းရမည့် စာရင်းသွင်းကြေး')}</p>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('price_usd')} ${L('(optional)', '(မဖြစ်မနေမဟုတ်)')}</label>
            <input type="number" class="form-input" id="mst-price-usd" placeholder="${L('e.g. 35', 'ဥပမာ - 35')}" min="0">
          </div>
        </div>

        <!-- 2026-10-18 Billing Fields -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${L('Shop Limit (Shops)', 'ဆိုင်အရေအတွက် ကန့်သတ်ချက် (ဆိုင်)')}</label>
            <input type="number" class="form-input" id="mst-shop-limit" placeholder="${L('Leave empty for Unlimited', 'အကန့်အသတ်မရှိရန် ဗလာထားပါ')}" min="1">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter is 1 shop; Standard is Unlimited', 'Starter တွင် ၁ ဆိုင်၊ Standard တွင် အကန့်အသတ်မရှိ')}</p>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${L('Extra Shop Price (MMK/mo)', 'အပိုဆိုင်ခွဲ စျေးနှုန်း (MMK/လ)')}</label>
            <input type="number" class="form-input" id="mst-extra-shop-price" placeholder="${L('e.g. 50000', 'ဥပမာ - 50000')}" min="0">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Standard tier extra shop: 50,000 MMK', 'Standard အဆင့် အပိုဆိုင်ခွဲ: 50,000 MMK')}</p>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${L('Monthly Reservation Quota', 'လစဉ် ကြိုတင်မှာယူမှု ခွဲတမ်း')}</label>
            <input type="number" class="form-input" id="mst-quota" placeholder="${L('Leave empty for Unlimited', 'အကန့်အသတ်မရှိရန် ဗလာထားပါ')}" min="1">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter is 75 bookings; Standard is Unlimited', 'Starter တွင် ၇၅ ကြိမ်၊ Standard တွင် အကန့်အသတ်မရှိ')}</p>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${L('Overage Price (MMK/booking)', 'ခွဲတမ်းကျော်လွန်ခ (MMK/ကြိမ်)')}</label>
            <input type="number" class="form-input" id="mst-overage-price" placeholder="${L('e.g. 350', 'ဥပမာ - 350')}" min="0">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter overage: 350 MMK per reservation', 'Starter ကျော်လွန်ခ: ကြိုတင်မှာယူမှု ၁ ကြိမ်လျှင် 350 MMK')}</p>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('max_menus')} *</label>
            <input type="number" class="form-input" id="mst-max-menus" placeholder="${L('e.g. 50', 'ဥပမာ - 50')}" min="1" required>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('max_staff_label')}</label>
            <input type="number" class="form-input" id="mst-max-staff" placeholder="${L('Leave empty for Unlimited', 'အကန့်အသတ်မရှိရန် ဗလာထားပါ')}" min="1">
          </div>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('features')}</label>
          <div style="border:1px solid var(--ez-border); border-radius:10px; padding:10px 12px; display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            ${PLAN_FEATURES.map(f => `
              <label style="display:flex; align-items:center; gap:6px; font-size:12px; cursor:pointer; padding:3px 0;">
                <input type="checkbox" class="plan-feature-cb" value="${f.key}" style="accent-color:var(--ez-secondary);">
                ${getFeatureLabel(f)}
              </label>
            `).join('')}
          </div>
        </div>
      `;
    }

    const modalHtml = `
      <div class="modal-backdrop" id="master-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" style="max-width:540px;">
          <div class="modal__header">
            <h3 class="modal__title">${I18n.t('add_new')} — ${activeTab === 'areas' ? I18n.t('areas') : I18n.t('plans')}</h3>
            <button class="modal__close" type="button" aria-label="${L('Close add dialog', 'အသစ်ထည့်ရန် ဝင်းဒိုးပိတ်မည်')}" onclick="document.getElementById('master-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body" tabindex="0">
            ${fields}
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('master-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD06.saveNew()">${I18n.t('create')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveNew() {
    const code = (document.getElementById('mst-code') || {}).value;
    const name = (document.getElementById('mst-name') || {}).value;
    if (!code || !name) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Code and Name are required.', 'ကုဒ်နှင့် အမည်ကို မဖြစ်မနေ ဖြည့်သွင်းရပါမည်။'));
      return;
    }
    const codeVal = code.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_]*$/.test(codeVal)) {
      showToast('error', L('Invalid Code', 'ကုဒ်ပုံစံ မမှန်ကန်ပါ'), L('Code must be lowercase snake_case (letters, numbers, underscores).', 'ကုဒ်သည် အင်္ဂလိပ်စာလုံးအသေး snake_case (စာလုံး၊ ဂဏန်း၊ အောက်မျဉ်း _) သာ ဖြစ်ရပါမည်။'));
      return;
    }

    const list = getList(activeTab);
    if (!list) return;
    if (list.find(x => x.code === codeVal)) {
      showToast('error', L('Duplicate Code', 'ကုဒ်ထပ်နေပါသည်'), L(`Code "${codeVal}" already exists.`, `ကုဒ် "${codeVal}" သည် ရှိပြီးသား ဖြစ်ပါသည်။`));
      return;
    }

    const now = new Date().toISOString().split('T')[0];
    const maxSort = Math.max(...list.map(x => x.sort_order || 0), 0);

    if (activeTab === 'areas') {
      const name_mm = (document.getElementById('mst-name-mm') || {}).value || '';
      const region = (document.getElementById('mst-region') || {}).value || '';
      areas.push({ code: codeVal, name: name.trim(), name_mm: name_mm.trim(), region: region.trim(), sort_order: maxSort + 1, is_active: true, created_at: now, updated_at: now });
    } else {
      const name_mm = (document.getElementById('mst-name-mm') || {}).value || '';
      const isTrial = (document.getElementById('mst-is-trial') || {}).checked || false;
      const price = isTrial ? 0 : (parseInt((document.getElementById('mst-price') || {}).value) || 0);
      const priceUsd = parseFloat((document.getElementById('mst-price-usd') || {}).value) || null;

      // 2026-10-18 / 2026-10-25 Trial Invariants Check (ck_shop_plans_trial)
      let trialDays = null;
      let trialNoticeDays = null;
      if (isTrial) {
        trialDays = parseInt((document.getElementById('mst-trial-days') || {}).value) || 60;
        if (trialDays < 1) {
          showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Trial duration must be at least 1 day.', 'အစမ်းသုံးကာလသည် အနည်းဆုံး ၁ ရက် ဖြစ်ရပါမည်။'));
          return;
        }
        trialNoticeDays = parseInt((document.getElementById('mst-trial-notice-days') || {}).value) || 7;
      }

      const shopLimit = parseInt((document.getElementById('mst-shop-limit') || {}).value) || null;
      const extraShopPrice = parseInt((document.getElementById('mst-extra-shop-price') || {}).value) || 0;
      const quota = parseInt((document.getElementById('mst-quota') || {}).value) || null;
      const overagePrice = parseInt((document.getElementById('mst-overage-price') || {}).value) || 0;
      const maxMenus = parseInt((document.getElementById('mst-max-menus') || {}).value) || 25;
      const maxStaff = parseInt((document.getElementById('mst-max-staff') || {}).value) || null;

      const features = {};
      document.querySelectorAll('.plan-feature-cb').forEach(cb => { features[cb.value] = cb.checked; });

      plans.push({
        code: codeVal,
        name: name.trim(),
        name_mm: name_mm.trim(),
        price_mmk: price,
        price_usd: priceUsd,
        shop_limit: shopLimit,
        additional_shop_price_mmk: extraShopPrice,
        monthly_reservation_quota: quota,
        overage_price_mmk: overagePrice,
        is_trial: isTrial,
        trial_days: trialDays,
        trial_notice_days: trialNoticeDays,
        max_menus: maxMenus,
        max_staff: maxStaff,
        features,
        sort_order: maxSort + 1,
        is_active: true,
        created_at: now,
        updated_at: now
      });
    }

    logAuditEvent('create_master', 'master', codeVal, `Created ${activeTab} "${codeVal}"`);
    const tabName = activeTab === 'areas' ? L('areas', 'ဒေသများ') : L('plans', 'အစီအစဉ်များ');
    showToast('success', L('Created', 'ဖန်တီးပြီးပါပြီ'), L(`"${codeVal}" added to ${activeTab}.`, `"${codeVal}" ကို ${tabName} စာရင်းသို့ ထည့်သွင်းပြီးပါပြီ။`));
    document.getElementById('master-modal').remove();
    render();
  }

  function showEditModal(type, idx) {
    if (type !== 'areas' && type !== 'plans') return;
    const list = getList(type);
    const item = list[idx];
    if (!item) return;

    let fields = '';
    if (type === 'areas') {
      fields = `
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('code')}</label>
          <input type="text" class="form-input" value="${item.code}" disabled style="font-family:monospace; background:var(--ez-surface-container-low); cursor:not-allowed;">
          <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:3px 0 0; display:flex; align-items:center; gap:4px;">${Components.icon('lock', 11)} ${I18n.t('code_immutable_hint')}</p>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_en')} *</label>
          <input type="text" class="form-input" id="edit-name" value="${item.name}" required>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_mm')} *</label>
          <input type="text" class="form-input" id="edit-name-mm" value="${item.name_mm || ''}" required>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('region')} *</label>
          <input type="text" class="form-input" id="edit-region" value="${item.region}" required>
        </div>
      `;
    } else {
      fields = `
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('code')}</label>
          <input type="text" class="form-input" value="${item.code}" disabled style="font-family:monospace; background:var(--ez-surface-container-low); cursor:not-allowed;">
          <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:3px 0 0; display:flex; align-items:center; gap:4px;">${Components.icon('lock', 11)} ${I18n.t('code_immutable_hint')}</p>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_en')} *</label>
          <input type="text" class="form-input" id="edit-name" value="${item.name}" required>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('name_mm')} *</label>
          <input type="text" class="form-input" id="edit-name-mm" value="${item.name_mm || ''}" required>
        </div>

        <!-- 2026-10-18 Trial Plan Toggle (ck_shop_plans_trial) -->
        <div class="form-group mb-0" style="background:var(--ez-surface-container-low); padding:10px 12px; border-radius:8px; border:1px solid var(--ez-border);">
          <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:600; font-size:13px; color:var(--ez-primary);">
            <input type="checkbox" id="edit-is-trial" ${item.is_trial ? 'checked' : ''} onchange="ScreenAD06.toggleTrialFields(this.checked, 'edit')" style="accent-color:var(--ez-secondary);">
            ${L('Free Trial Plan', 'အခမဲ့ အစမ်းသုံး အစီအစဉ်')}
          </label>
          <p style="font-size:12px; color:var(--ez-text-secondary); margin:4px 0 0 24px;">${L('When checked, monthly fee is fixed at 0 MMK and trial duration rules apply.', 'ရွေးချယ်ထားပါက လစဉ်ကြေးကို 0 MMK ဖြင့် ပုံသေသတ်မှတ်ပြီး အစမ်းသုံးကာလ စည်းမျဉ်းများ အသက်ဝင်ပါမည်။')}</p>
        </div>

        <!-- Conditional Trial Constraints Container (BD §3.24, DB §3.3) -->
        <div id="edit-trial-fields-container" style="display:${item.is_trial ? 'block' : 'none'}; background:var(--ez-surface-container-low); border:1px solid var(--ez-border); border-radius:8px; padding:10px 12px;">
          <div style="font-size:12px; font-weight:700; color:var(--ez-primary); margin-bottom:8px;">${L('Trial Plan Constraints', 'အစမ်းသုံး အစီအစဉ် သတ်မှတ်ချက်များ')}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group mb-0">
              <label class="form-label">${L('Trial Duration (Days) *', 'အစမ်းသုံးကာလ (ရက်) *')}</label>
              <input type="number" class="form-input" id="edit-trial-days" value="${item.trial_days || 60}" min="1">
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${L('Notice Days Before Expiry', 'သက်တမ်းမကုန်မီ ကြိုတင်အသိပေးရက်')}</label>
              <input type="number" class="form-input" id="edit-trial-notice-days" value="${item.trial_notice_days !== undefined ? item.trial_notice_days : 7}" min="0">
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('monthly_price')} *</label>
            <input type="number" class="form-input" id="edit-price" value="${item.price_mmk}" min="0" ${item.is_trial ? 'disabled style="background:var(--ez-surface-container-low); cursor:not-allowed;"' : ''} required>
            <p id="edit-price-hint" style="font-size:10.5px; color:${item.is_trial ? 'var(--ez-secondary)' : 'var(--ez-text-secondary)'}; margin:2px 0 0;">${item.is_trial ? L('Price fixed at 0 MMK for trial tier per ck_shop_plans_trial', 'အစမ်းသုံးအဆင့်အတွက် လစဉ်ကြေးကို 0 MMK ဖြင့် ပုံသေသတ်မှတ်ထားပါသည်') : L('Monthly recurring subscription fee', 'လစဉ်ပေးသွင်းရမည့် စာရင်းသွင်းကြေး')}</p>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('price_usd')}</label>
            <input type="number" class="form-input" id="edit-price-usd" value="${item.price_usd || ''}" min="0">
          </div>
        </div>

        <!-- 2026-10-18 Billing Fields -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${L('Shop Limit (Shops)', 'ဆိုင်အရေအတွက် ကန့်သတ်ချက် (ဆိုင်)')}</label>
            <input type="number" class="form-input" id="edit-shop-limit" value="${item.shop_limit || ''}" placeholder="${L('Leave empty for Unlimited', 'အကန့်အသတ်မရှိရန် ဗလာထားပါ')}" min="1">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter is 1 shop; Standard is Unlimited', 'Starter တွင် ၁ ဆိုင်၊ Standard တွင် အကန့်အသတ်မရှိ')}</p>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${L('Extra Shop Price (MMK/mo)', 'အပိုဆိုင်ခွဲ စျေးနှုန်း (MMK/လ)')}</label>
            <input type="number" class="form-input" id="edit-extra-shop-price" value="${item.additional_shop_price_mmk || 0}" placeholder="${L('e.g. 50000', 'ဥပမာ - 50000')}" min="0">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Standard tier extra shop: 50,000 MMK', 'Standard အဆင့် အပိုဆိုင်ခွဲ: 50,000 MMK')}</p>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${L('Monthly Reservation Quota', 'လစဉ် ကြိုတင်မှာယူမှု ခွဲတမ်း')}</label>
            <input type="number" class="form-input" id="edit-quota" value="${item.monthly_reservation_quota || ''}" placeholder="${L('Leave empty for Unlimited', 'အကန့်အသတ်မရှိရန် ဗလာထားပါ')}" min="1">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter is 75 bookings; Standard is Unlimited', 'Starter တွင် ၇၅ ကြိမ်၊ Standard တွင် အကန့်အသတ်မရှိ')}</p>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${L('Overage Price (MMK/booking)', 'ခွဲတမ်းကျော်လွန်ခ (MMK/ကြိမ်)')}</label>
            <input type="number" class="form-input" id="edit-overage-price" value="${item.overage_price_mmk || 0}" placeholder="${L('e.g. 350', 'ဥပမာ - 350')}" min="0">
            <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter overage: 350 MMK per reservation', 'Starter ကျော်လွန်ခ: ကြိုတင်မှာယူမှု ၁ ကြိမ်လျှင် 350 MMK')}</p>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('max_menus')} *</label>
            <input type="number" class="form-input" id="edit-max-menus" value="${item.max_menus}" min="1" required>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">${I18n.t('max_staff_label')}</label>
            <input type="number" class="form-input" id="edit-max-staff" value="${item.max_staff || ''}" placeholder="${L('Leave empty for Unlimited', 'အကန့်အသတ်မရှိရန် ဗလာထားပါ')}" min="1">
          </div>
        </div>
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('features')}</label>
          <div style="border:1px solid var(--ez-border); border-radius:10px; padding:10px 12px; display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            ${PLAN_FEATURES.map(f => `
              <label style="display:flex; align-items:center; gap:6px; font-size:12px; cursor:pointer; padding:3px 0;">
                <input type="checkbox" class="plan-feature-cb" value="${f.key}" ${(item.features || {})[f.key] ? 'checked' : ''} style="accent-color:var(--ez-secondary);">
                ${getFeatureLabel(f)}
              </label>
            `).join('')}
          </div>
        </div>
      `;
    }

    const modalHtml = `
      <div class="modal-backdrop" id="master-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="ad06-edit-modal-title" style="max-width:540px;">
          <div class="modal__header">
            <h3 class="modal__title" id="ad06-edit-modal-title" style="display:inline-flex; align-items:center; gap:6px;">${Components.icon('pencil', 16)} ${I18n.t('edit')} — ${item.code}</h3>
            <button class="modal__close" type="button" aria-label="${L('Close edit dialog', 'ပြင်ဆင်ရန် ဝင်းဒိုးပိတ်မည်')}" onclick="document.getElementById('master-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body">
            ${fields}
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('master-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD06.saveEdit('${type}', ${idx})">${I18n.t('save')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveEdit(type, idx) {
    if (type !== 'areas' && type !== 'plans') return;
    const list = getList(type);
    const item = list[idx];
    if (!item) return;

    const name = (document.getElementById('edit-name') || {}).value;
    if (!name) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Name is required.', 'အမည်ကို မဖြစ်မနေ ဖြည့်သွင်းရပါမည်။'));
      return;
    }

    const now = new Date().toISOString().split('T')[0];

    if (type === 'areas') {
      item.name = name.trim();
      item.name_mm = ((document.getElementById('edit-name-mm') || {}).value || '').trim();
      item.region = ((document.getElementById('edit-region') || {}).value || '').trim();
      item.updated_at = now;
      logAuditEvent('update_master', 'master', item.code, `Updated area "${item.code}" — ${item.name}`);
      showToast('success', L('Saved', 'သိမ်းဆည်းပြီးပါပြီ'), L(`"${item.code}" updated successfully.`, `"${item.code}" ကို အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ။`));
      document.getElementById('master-modal')?.remove();
      render();
    } else {
      const isTrial = (document.getElementById('edit-is-trial') || {}).checked || false;
      const newPrice = isTrial ? 0 : (parseInt((document.getElementById('edit-price') || {}).value) || 0);
      const name_mm = ((document.getElementById('edit-name-mm') || {}).value || '').trim();
      const priceUsd = parseFloat((document.getElementById('edit-price-usd') || {}).value) || null;

      let trialDays = null;
      let trialNoticeDays = null;
      if (isTrial) {
        trialDays = parseInt((document.getElementById('edit-trial-days') || {}).value) || 60;
        if (trialDays < 1) {
          showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Trial duration must be at least 1 day.', 'အစမ်းသုံးကာလသည် အနည်းဆုံး ၁ ရက် ဖြစ်ရပါမည်။'));
          return;
        }
        trialNoticeDays = parseInt((document.getElementById('edit-trial-notice-days') || {}).value) || 7;
      }

      const shopLimit = parseInt((document.getElementById('edit-shop-limit') || {}).value) || null;
      const extraShopPrice = parseInt((document.getElementById('edit-extra-shop-price') || {}).value) || 0;
      const quota = parseInt((document.getElementById('edit-quota') || {}).value) || null;
      const overagePrice = parseInt((document.getElementById('edit-overage-price') || {}).value) || 0;
      const maxMenus = parseInt((document.getElementById('edit-max-menus') || {}).value) || 25;
      const maxStaff = parseInt((document.getElementById('edit-max-staff') || {}).value) || null;

      const features = {};
      document.querySelectorAll('.plan-feature-cb').forEach(cb => { features[cb.value] = cb.checked; });

      const pendingData = {
        name: name.trim(),
        name_mm,
        price_mmk: newPrice,
        price_usd: priceUsd,
        shop_limit: shopLimit,
        additional_shop_price_mmk: extraShopPrice,
        monthly_reservation_quota: quota,
        overage_price_mmk: overagePrice,
        is_trial: isTrial,
        trial_days: trialDays,
        trial_notice_days: trialNoticeDays,
        max_menus: maxMenus,
        max_staff: maxStaff,
        features,
        updated_at: now
      };

      // Check if price changed per BD §3.24 (L1269)
      if (newPrice !== item.price_mmk) {
        showPriceImpactConfirmation(item, newPrice, idx, pendingData);
        return;
      }

      // No price change: apply directly
      Object.assign(item, pendingData);
      logAuditEvent('update_master', 'master', item.code, `Updated plan "${item.code}" — ${item.name}`);
      showToast('success', L('Saved', 'သိမ်းဆည်းပြီးပါပြီ'), L(`"${item.code}" updated successfully.`, `"${item.code}" ကို အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ။`));
      document.getElementById('master-modal')?.remove();
      render();
    }
  }

  function showPriceImpactConfirmation(item, newPrice, idx, pendingData) {
    const affectedContracts = item.code === 'starter' ? 42 : item.code === 'standard' ? 18 : 6;
    const oldPriceFmt = MockData.formatMMK(item.price_mmk);
    const newPriceFmt = MockData.formatMMK(newPrice);

    const impactModalHtml = `
      <div class="modal-backdrop" id="price-impact-modal" style="z-index:1000;" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="ad06-price-impact-title" style="max-width:520px; border:1px solid var(--ez-border); box-shadow:0 12px 36px rgba(0,0,0,0.18);">
          <div class="modal__header" style="border-bottom:1px solid var(--ez-border); padding:16px 20px;">
            <h3 class="modal__title" id="ad06-price-impact-title" style="display:flex; align-items:center; gap:8px; color:var(--ez-primary); font-size:16px;">
              ${Components.icon('alertCircle', 18)} ${L('Plan Price Revision Impact Notice', 'အစီအစဉ် စျေးနှုန်းပြင်ဆင်မှု သက်ရောက်မှု အသိပေးချက်')}
            </h3>
            <button class="modal__close" type="button" aria-label="${L('Close price impact dialog', 'စျေးနှုန်းသက်ရောက်မှု ဝင်းဒိုးပိတ်မည်')}" onclick="document.getElementById('price-impact-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body flex flex-col gap-3" style="padding:20px; font-size:13.5px;">
            <p style="color:var(--ez-text-secondary); margin:0;">
              ${L(
                `You are updating the monthly subscription price for plan <strong style="color:var(--ez-primary);">${item.name}</strong> (${item.code}):`,
                `အစီအစဉ် <strong style="color:var(--ez-primary);">${item.name_mm || item.name}</strong> (${item.code}) ၏ လစဉ် စာရင်းသွင်းကြေးကို ပြင်ဆင်နေပါသည်-`
              )}
            </p>
            <div style="display:flex; align-items:center; justify-content:center; gap:16px; background:var(--ez-surface-container-low); padding:12px; border-radius:8px; border:1px solid var(--ez-border); margin:4px 0;">
              <span style="font-size:14px; color:var(--ez-text-secondary); text-decoration:line-through;">${oldPriceFmt}</span>
              ${Components.icon('arrowRight', 16)}
              <span style="font-size:16px; font-weight:700; color:var(--ez-primary);">${newPriceFmt}</span>
            </div>
            <div style="background:var(--ez-info-container); border-left:4px solid var(--ez-info); border-radius:4px; padding:10px 14px; font-size:12.5px; color:var(--ez-primary); line-height:1.5;">
              <div style="font-weight:700; margin-bottom:4px; display:flex; align-items:center; gap:6px;">
                ${Components.icon('info', 14)} ${L('Effective Schedule & Impact Scope', 'အသက်ဝင်မည့် အချိန်ဇယားနှင့် သက်ရောက်မှု အတိုင်းအတာ')}
              </div>
              <div>${L('• <strong>Effective Date:</strong> 1st of next month (Next billing cycle)', '• <strong>အသက်ဝင်မည့်ရက်:</strong> နောက်လ ၁ ရက်နေ့ (နောက်လာမည့် ငွေတောင်းခံမှု စက်ဝန်း)')}</div>
              <div>${L(
                `• <strong>Active Subscriptions Affected:</strong> <span style="font-weight:700; color:var(--ez-danger);">${affectedContracts} active shop contracts</span> currently subscribed to this tier.`,
                `• <strong>သက်ရောက်မည့် လက်ရှိစာချုပ်များ:</strong> ဤအစီအစဉ်ကို လက်ရှိအသုံးပြုနေသော <span style="font-weight:700; color:var(--ez-danger);">ဆိုင်စာချုပ် ${affectedContracts} ခု</span>`
              )}</div>
              <div>${L('• Provisional usage metrics and automated invoices will recompute on next calculation run.', '• ယာယီအသုံးပြုမှု စာရင်းအင်းများနှင့် အလိုအလျောက် ငွေတောင်းခံလွှာများကို နောက်တစ်ကြိမ် တွက်ချက်မှုတွင် ပြန်လည်တွက်ချက်ပါမည်။')}</div>
            </div>
            <p style="font-size:12px; color:var(--ez-text-secondary); margin:0;">
              ${L('This change will be recorded in the audit trail for the current operator.', 'ဤပြောင်းလဲမှုကို လက်ရှိစီမံခန့်ခွဲသူ၏ စစ်ဆေးမှုမှတ်တမ်း (Audit Trail) တွင် မှတ်တမ်းတင်ထားပါမည်။')}
            </p>
          </div>
          <div class="modal__footer" style="border-top:1px solid var(--ez-border); padding:12px 20px; display:flex; justify-content:flex-end; gap:10px;">
            <button class="btn btn-ghost" onclick="document.getElementById('price-impact-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD06.confirmPriceUpdate(${idx}, ${JSON.stringify(pendingData).replace(/"/g, '&quot;')})">
              ${L('Confirm & Apply Price Update', 'အတည်ပြုပြီး စျေးနှုန်းပြင်ဆင်မည်')}
            </button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = impactModalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function confirmPriceUpdate(idx, pendingData) {
    const item = plans[idx];
    if (!item) return;

    const oldPrice = item.price_mmk;
    Object.assign(item, pendingData);

    logAuditEvent('update_master', 'master', item.code,
      `Revised plan "${item.code}" price from ${MockData.formatMMK(oldPrice)} to ${MockData.formatMMK(item.price_mmk)} (Effective next billing cycle)`);

    showToast(
      'success',
      L('Plan Price Updated', 'အစီအစဉ် စျေးနှုန်း ပြင်ဆင်ပြီးပါပြီ'),
      L(
        `"${item.name}" price updated to ${MockData.formatMMK(item.price_mmk)}. Takes effect next billing cycle.`,
        `"${item.name_mm || item.name}" ၏ စျေးနှုန်းကို ${MockData.formatMMK(item.price_mmk)} သို့ ပြင်ဆင်ပြီးပါပြီ။ နောက်လာမည့် ငွေတောင်းခံမှု စက်ဝန်းမှ စတင်အသက်ဝင်ပါမည်။`
      )
    );

    document.getElementById('price-impact-modal')?.remove();
    document.getElementById('master-modal')?.remove();
    render();
  }

  function showScheduleBillingModal() {
    const nextMonth = getNextBillingMonth();
    const modalHtml = `
      <div class="modal-backdrop" id="master-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" style="max-width:560px; border:1px solid var(--ez-border);">
          <div class="modal__header">
            <h3 class="modal__title" style="display:flex;align-items:center;gap:8px; color:var(--ez-primary);">
              ${Components.icon('calendar', 18)} ${L('Schedule New Billing Rule', 'ငွေတောင်းခံမှု စည်းမျဉ်းအသစ် အချိန်ဇယားသတ်မှတ်ရန်')}
            </h3>
            <button class="modal__close" type="button" aria-label="${L('Close billing rule dialog', 'ငွေတောင်းခံမှုစည်းမျဉ်း ဝင်းဒိုးပိတ်မည်')}" onclick="document.getElementById('master-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body">
            <div style="background:var(--ez-info-container);border:1px solid var(--ez-border);border-radius:8px;padding:10px 12px;font-size:12px;color:var(--ez-primary);display:flex;align-items:center;gap:6px;">
              ${Components.icon('info', 14)} <span>${L('Insert-only scheduling: Rules strictly take effect on the 1st of the specified future month (YYYY-MM-01).', 'အသစ်ထည့်သွင်းခြင်းသာ (ပြင်ဆင်မရ): စည်းမျဉ်းများသည် သတ်မှတ်ထားသော အနာဂတ်လ၏ ၁ ရက်နေ့ (YYYY-MM-01) တွင် တိကျစွာ စတင်အသက်ဝင်ပါမည်။')}</span>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Effective Start Month (1st) *', 'အသက်ဝင်မည့်လ (၁ ရက်နေ့) *')}</label>
                <input type="month" class="form-input" id="br-effective-from" value="${nextMonth}" min="${nextMonth}" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Takes effect on YYYY-MM-01 (future month)', 'YYYY-MM-01 (အနာဂတ်လ) တွင် စတင်အသက်ဝင်ပါမည်')}</p>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Auto-Complete (Days) *', 'အလိုအလျောက် ပြီးစီးရက် (ရက်) *')}</label>
                <input type="number" class="form-input" id="br-auto-confirm" value="7" min="1" max="15" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Must be less than Invoice Issue Day (BD default: 7)', 'ငွေတောင်းခံလွှာ ထုတ်ရက်ထက် ငယ်ရပါမည် (မူလသတ်မှတ်ချက်: ၇ ရက်)')}</p>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Invoice Issue Day (1-28) *', 'ငွေတောင်းခံလွှာ ထုတ်ရက် (၁-၂၈) *')}</label>
                <input type="number" class="form-input" id="br-issue-day" value="8" min="1" max="28" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Day provisional usage is finalized', 'ယာယီအသုံးပြုမှုကို အပြီးသတ် အတည်ပြုမည့်ရက်')}</p>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Payment Due Day (1-28) *', 'ငွေပေးချေရမည့် နောက်ဆုံးရက် (၁-၂၈) *')}</label>
                <input type="number" class="form-input" id="br-due-day" value="22" min="1" max="28" required>
                <p style="font-size:10.5px; color:var(--ez-danger); margin:2px 0 0;">${L('Must be strictly after Invoice Issue Day', 'ငွေတောင်းခံလွှာ ထုတ်ရက်ထက် ကျော်လွန်ရပါမည်')}</p>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Dunning Reminder (Days) *', 'ငွေပေးချေရန် သတိပေးရက် (ရက်) *')}</label>
                <input type="number" class="form-input" id="br-reminder" value="7" min="1" max="30" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Days overdue for automated reminder', 'သတ်မှတ်ရက်ကျော်လွန်ပြီး အလိုအလျောက် သတိပေးမည့် ရက်အရေအတွက်')}</p>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Auto-Suspension (Days) *', 'အလိုအလျောက် ဆိုင်းငံ့ရက် (ရက်) *')}</label>
                <input type="number" class="form-input" id="br-suspend" value="14" min="1" max="60" required>
                <p style="font-size:10.5px; color:var(--ez-danger); margin:2px 0 0;">${L('Must be greater than Reminder Days', 'သတိပေးရက်ထက် ပိုများရပါမည်')}</p>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Plan Cutoff Day (1-28) *', 'အစီအစဉ်ပြောင်း နောက်ဆုံးရက် (၁-၂၈) *')}</label>
                <input type="number" class="form-input" id="br-cutoff" value="25" min="1" max="28" required>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Commercial Tax Rate (%) *', 'ကုန်သွယ်လုပ်ငန်းခွန်နှုန်း (%) *')}</label>
                <input type="number" class="form-input" id="br-tax-rate" value="5.0" min="0" max="20" step="0.1" required>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Standard Upgrade Threshold (Visits) *', 'Standard အဆင့်မြှင့်ရန် သတ်မှတ်ချက် (လာရောက်မှုအကြိမ်) *')}</label>
                <input type="number" class="form-input" id="br-upgrade" value="190" min="50" max="1000" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Default 190 monthly visits threshold for Standard tier upsell suggestion', 'Standard အဆင့်မြှင့်ရန် အကြံပြုမည့် မူလ လစဉ်လာရောက်မှု ၁၉၀ ကြိမ်')}</p>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Evaluation Period (Months) *', 'စိစစ်သည့် ကာလ (လ) *')}</label>
                <input type="number" class="form-input" id="br-upgrade-months" value="3" min="1" max="12" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Default 3 consecutive months per BD §3.24 / §0.3.2', 'မူလသတ်မှတ်ချက် ၃ လဆက်တိုက်')}</p>
              </div>
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${L('Revision Reason (Required for Audit Trail) *', 'ပြင်ဆင်သည့် အကြောင်းရင်း (စစ်ဆေးမှတ်တမ်းအတွက် မဖြစ်မနေလိုအပ်သည်) *')}</label>
              <textarea class="form-input" id="br-reason" rows="2" placeholder="${L('e.g. Q4 2026 board resolution on dunning and invoice dispatch schedule', 'ဥပမာ - ၂၀၂၆ Q4 ငွေတောင်းခံလွှာနှင့် သတိပေးချက် အချိန်ဇယား ဆုံးဖြတ်ချက်')}" required></textarea>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('master-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD06.saveBillingRule()">${I18n.t('create', 'Create')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveBillingRule() {
    const rawMonth = (document.getElementById('br-effective-from') || {}).value;
    const effectiveFrom = rawMonth ? `${rawMonth}-01` : '';
    const autoConfirm = parseInt((document.getElementById('br-auto-confirm') || {}).value);
    const issueDay = parseInt((document.getElementById('br-issue-day') || {}).value);
    const dueDay = parseInt((document.getElementById('br-due-day') || {}).value);
    const reminder = parseInt((document.getElementById('br-reminder') || {}).value);
    const suspend = parseInt((document.getElementById('br-suspend') || {}).value);
    const cutoff = parseInt((document.getElementById('br-cutoff') || {}).value);
    const upgrade = parseInt((document.getElementById('br-upgrade') || {}).value);
    const upgradeMonths = parseInt((document.getElementById('br-upgrade-months') || {}).value) || 3;
    const taxRate = parseFloat((document.getElementById('br-tax-rate') || {}).value) || 5.0;
    const reason = ((document.getElementById('br-reason') || {}).value || '').trim();

    // 1. Mandatory Fields (BD §3.24: effective_from and note/reason are mandatory)
    if (!effectiveFrom || !reason) {
      showToast('error', L('Missing Information', 'အချက်အလက် မပြည့်စုံပါ'), L('Effective start month and revision reason are required.', 'အသက်ဝင်မည့်လနှင့် ပြင်ဆင်သည့် အကြောင်းရင်းကို မဖြစ်မနေ ဖြည့်သွင်းရပါမည်။'));
      return;
    }

    // 2. Future Month 1st Constraint
    const firstEligibleDate = `${getNextBillingMonth()}-01`;
    if (!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(effectiveFrom) || effectiveFrom < firstEligibleDate) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L(`Effective from date must be the 1st of a future month (on or after ${firstEligibleDate}).`, `အသက်ဝင်မည့်ရက်စွဲသည် အနာဂတ်လ၏ ၁ ရက်နေ့ (${firstEligibleDate} သို့မဟုတ် နောက်ပိုင်း) ဖြစ်ရပါမည်။`));
      return;
    }

    // 3. Calendar Days Range (1-28)
    if (issueDay < 1 || issueDay > 28 || dueDay < 1 || dueDay > 28 || cutoff < 1 || cutoff > 28) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Calendar days must be between 1 and 28 to ensure all calendar months are covered.', 'လတိုင်းတွင် အကျုံးဝင်စေရန် ပြက္ခဒိန်ရက်များသည် ၁ မှ ၂၈ အတွင်း ဖြစ်ရပါမည်။'));
      return;
    }

    // 4. payment_due_day > invoice_day
    if (dueDay <= issueDay) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Payment Due Day must be strictly greater than Invoice Issue Day.', 'ငွေပေးချေရမည့် နောက်ဆုံးရက်သည် ငွေတောင်းခံလွှာ ထုတ်ရက်ထက် ပိုကြီးရပါမည်။'));
      return;
    }

    // 5. suspend_after_days > reminder_after_days
    if (suspend <= reminder) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Suspension days after due date must be strictly greater than dunning reminder days.', 'ဆိုင်းငံ့မည့် ရက်အရေအတွက်သည် သတိပေးရက်ထက် ပိုများရပါမည်။'));
      return;
    }

    // 6. auto_complete_days < invoice_day
    if (autoConfirm >= issueDay) {
      showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L('Auto-Complete confirmation days must be strictly less than Invoice Issue Day.', 'အလိုအလျောက် ပြီးစီးရက်သည် ငွေတောင်းခံလွှာ ထုတ်ရက်ထက် ငယ်ရပါမည်။'));
      return;
    }

    // 7. Duplicate Check
    if (billingRules.some(r => r.effective_from === effectiveFrom)) {
      showToast('error', L('Duplicate Effective Month', 'အသက်ဝင်မည့်လ ထပ်နေပါသည်'), L(`A billing rule is already configured for ${effectiveFrom}.`, `${effectiveFrom} အတွက် ငွေတောင်းခံမှု စည်းမျဉ်း သတ်မှတ်ပြီးသား ဖြစ်ပါသည်။`));
      return;
    }

    const newRule = {
      id: 'bill-' + Date.now(),
      effective_from: effectiveFrom,
      auto_complete_days: autoConfirm,
      invoice_day: issueDay,
      payment_due_day: dueDay,
      reminder_after_days: reminder,
      suspend_after_days: suspend,
      plan_change_deadline_day: cutoff,
      upgrade_suggest_avg_visits: upgrade,
      upgrade_suggest_months: upgradeMonths,
      tax_rate_pct: taxRate,
      change_reason: reason,
      created_by: 'Ko Aung (Super Admin)',
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0]
    };

    billingRules.push(newRule);
    billingRules.sort((a, b) => a.effective_from.localeCompare(b.effective_from));
    logAuditEvent('create_master', 'master', effectiveFrom, `Added billing rule for ${effectiveFrom}: ${reason}`);
    showToast('success', L('Billing Rule Added', 'ငွေတောင်းခံမှု စည်းမျဉ်း ထည့်သွင်းပြီးပါပြီ'), L(`New policy configured effective from ${effectiveFrom}.`, `${effectiveFrom} မှစ၍ အသက်ဝင်မည့် စည်းမျဉ်းအသစ်ကို သတ်မှတ်ပြီးပါပြီ။`));
    document.getElementById('master-modal')?.remove();
    render();
  }

  function showPlanRateModalError(code, message, messageMm) {
    const reqId = (typeof Components !== 'undefined' && Components.makeRequestId) ? Components.makeRequestId() : ('req-' + Date.now());
    const box = document.getElementById('pr-modal-error');
    if (box && typeof Components !== 'undefined' && Components.errorBanner) {
      box.innerHTML = Components.errorBanner({ code, message, messageMm, requestId: reqId });
      box.style.display = 'block';
    }
    showToast('error', L('Validation Error', 'အချက်အလက် မှားယွင်းနေပါသည်'), L(message, messageMm), { code, requestId: reqId });
  }

  function onPlanRatePlanChange(planCode) {
    const isTrial = planCode === 'trial';
    const priceEl = document.getElementById('pr-price');
    const extraEl = document.getElementById('pr-extra-shop');
    const overageEl = document.getElementById('pr-overage');
    const quotaEl = document.getElementById('pr-quota');
    if (isTrial) {
      if (priceEl) { priceEl.value = '0'; priceEl.disabled = true; priceEl.style.background = 'var(--ez-surface-container-low)'; }
      if (extraEl) { extraEl.value = '0'; extraEl.disabled = true; extraEl.style.background = 'var(--ez-surface-container-low)'; }
      if (overageEl) { overageEl.value = '0'; overageEl.disabled = true; overageEl.style.background = 'var(--ez-surface-container-low)'; }
      if (quotaEl) { quotaEl.value = ''; }
    } else {
      if (priceEl) { priceEl.disabled = false; priceEl.style.background = 'var(--ez-surface)'; }
      if (extraEl) { extraEl.disabled = false; extraEl.style.background = 'var(--ez-surface)'; }
      if (overageEl) { overageEl.disabled = false; overageEl.style.background = 'var(--ez-surface)'; }
    }
  }

  function openPlanRateModal(existingRate) {
    const isEdit = Boolean(existingRate);
    const nextMonth = getNextBillingMonth();
    const defaultPlanCode = isEdit ? existingRate.plan_code : 'starter';
    const defaultMonth = isEdit ? (existingRate.effective_from || '').slice(0, 7) : nextMonth;
    const isTrial = defaultPlanCode === 'trial';
    const activePlanOpts = plans.filter(p => !p.is_deleted).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

    const existing = document.getElementById('master-modal');
    if (existing) existing.remove();

    const modalHtml = `
      <div class="modal-backdrop" id="master-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in" role="dialog" aria-modal="true" style="max-width:560px; border:1px solid var(--ez-border);">
          <div class="modal__header">
            <h3 class="modal__title" style="display:flex; align-items:center; gap:8px; color:var(--ez-primary);">
              ${Components.icon(isEdit ? 'pencil' : 'calendar', 18)}
              ${isEdit
                ? L(`Edit Scheduled Plan Rate (${existingRate.effective_from})`, `ကြိုတင်သတ်မှတ် နှုန်းထား ပြင်ဆင်ရန် (${existingRate.effective_from})`)
                : L('Schedule New Plan Rate', 'အစီအစဉ် နှုန်းထားအသစ် သတ်မှတ်ရန်')}
            </h3>
            <button class="modal__close" type="button" aria-label="${L('Close plan rate dialog', 'နှုန်းထားဝင်းဒိုး ပိတ်မည်')}" onclick="document.getElementById('master-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body">
            <div style="background:var(--ez-info-container); border:1px solid var(--ez-border); border-radius:8px; padding:10px 12px; font-size:12px; color:var(--ez-primary); display:flex; align-items:flex-start; gap:6px; line-height:1.45;">
              <span style="flex-shrink:0; margin-top:1px;">${Components.icon('info', 14)}</span>
              <span>${L('Rates strictly take effect on the 1st of a future month (YYYY-MM-01). Extra-shop fees are billed monthly with no proration. Duplicate (plan, month) entries are rejected.', 'နှုန်းထားများသည် အနာဂတ်လ၏ ၁ ရက်နေ့ (YYYY-MM-01) တွင်သာ စတင်အသက်ဝင်ပါမည်။ အပိုဆိုင်ခွဲကြေးကို ရက်အချိုးကျ မတွက်ဘဲ လစဉ်အပြည့် ကောက်ခံပါသည်။ တူညီသော (အစီအစဉ်၊ လ) ထပ်မံထည့်သွင်းခွင့် မရှိပါ။')}</span>
            </div>
            <div id="pr-modal-error" style="display:none;"></div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Plan *', 'အစီအစဉ် *')}</label>
                <select class="form-select" id="pr-plan-code" ${isEdit ? 'disabled' : ''} onchange="ScreenAD06.onPlanRatePlanChange(this.value)" style="${isEdit ? 'background:var(--ez-surface-container-low); cursor:not-allowed;' : ''}">
                  ${activePlanOpts.map(p => `<option value="${p.code}" ${p.code === defaultPlanCode ? 'selected' : ''}>${p.name} (${p.code})</option>`).join('')}
                </select>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Effective Month (1st) *', 'အသက်ဝင်မည့်လ (၁ ရက်နေ့) *')}</label>
                <input type="month" class="form-input" id="pr-effective-month" value="${defaultMonth}" min="${nextMonth}" ${isEdit ? 'disabled' : ''} style="font-family:monospace; ${isEdit ? 'background:var(--ez-surface-container-low); cursor:not-allowed;' : ''}" required>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L(`Future month only (≥ ${nextMonth}-01)`, `အနာဂတ်လသာ (≥ ${nextMonth}-01)`)}</p>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Base Monthly Fee (MMK) *', 'လစဉ် အခြေခံကြေး (MMK) *')}</label>
                <input type="number" class="form-input" id="pr-price" min="0" value="${isEdit ? existingRate.price_mmk : 30000}" ${isTrial ? 'disabled style="background:var(--ez-surface-container-low);"' : ''} required>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Extra Shop Fee (MMK/shop/mo)', 'အပိုဆိုင်ခွဲကြေး (MMK/ဆိုင်/လ)')}</label>
                <input type="number" class="form-input" id="pr-extra-shop" min="0" value="${isEdit ? (existingRate.additional_shop_price_mmk || 0) : 30000}" ${isTrial ? 'disabled style="background:var(--ez-surface-container-low);"' : ''}>
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Monthly per extra shop, no proration', 'အပိုဆိုင်တစ်ဆိုင်လျှင် လစဉ်အပြည့်')}</p>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
              <div class="form-group mb-0">
                <label class="form-label">${L('Monthly Quota (visits)', 'လစဉ် ခွဲတမ်း (အကြိမ်)')}</label>
                <input type="number" class="form-input" id="pr-quota" min="1" value="${isEdit && existingRate.monthly_reservation_quota != null ? existingRate.monthly_reservation_quota : (isEdit ? '' : 75)}" placeholder="${L('Empty = Unlimited', 'ဗလာ = အကန့်အသတ်မရှိ')}">
                <p style="font-size:10.5px; color:var(--ez-text-secondary); margin:2px 0 0;">${L('Starter standard quota: 75 visits/mo', 'Starter ပုံမှန်ခွဲတမ်း: ၇၅ ကြိမ်/လ')}</p>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">${L('Overage Rate (MMK/visit)', 'ကျော်လွန်ခ (MMK/ကြိမ်)')}</label>
                <input type="number" class="form-input" id="pr-overage" min="0" value="${isEdit ? (existingRate.overage_price_mmk || 0) : 350}" ${isTrial ? 'disabled style="background:var(--ez-surface-container-low);"' : ''}>
              </div>
            </div>
            <div class="form-group mb-0">
              <label class="form-label">${L('Revision Reason (Required for Audit Trail) *', 'ပြင်ဆင်သည့် အကြောင်းရင်း (စစ်ဆေးမှတ်တမ်းအတွက်) *')}</label>
              <textarea class="form-input" id="pr-reason" rows="2" placeholder="${L('e.g. Scheduled Q2 2027 pricing update approved by management', 'ဥပမာ - ၂၀၂၇ Q2 နှုန်းထားပြင်ဆင်မှု ဆုံးဖြတ်ချက်')}" required>${isEdit ? (existingRate.reason || '') : ''}</textarea>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('master-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD06.savePlanRate('${isEdit ? existingRate.id : ''}')">${isEdit ? I18n.t('save', 'Save') : I18n.t('create', 'Create')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function showAddPlanRateModal() {
    openPlanRateModal(null);
  }

  function showEditPlanRateModal(id) {
    const rate = planRates.find(r => r.id === id && !r.is_deleted);
    if (!rate) return;
    if (getPlanRateStatus(rate.effective_from) !== 'future') {
      const reqId = Components.makeRequestId();
      showToast('error', L('Read-Only Rate', 'ပြင်ဆင်ခွင့်မရှိပါ'), L('Past and current month rates cannot be edited.', 'ယခင်နှင့် လက်ရှိလ နှုန်းထားများကို ပြင်ဆင်၍ မရပါ။'), { code: 'PLAN_RATE_IMMUTABLE', requestId: reqId });
      return;
    }
    openPlanRateModal(rate);
  }

  function savePlanRate(editId) {
    const isEdit = Boolean(editId);
    const existing = isEdit ? planRates.find(r => r.id === editId && !r.is_deleted) : null;
    const planCode = isEdit ? (existing ? existing.plan_code : '') : ((document.getElementById('pr-plan-code') || {}).value || '').trim();
    const rawMonth = isEdit ? (existing ? (existing.effective_from || '').slice(0, 7) : '') : ((document.getElementById('pr-effective-month') || {}).value || '').trim();
    const effectiveFrom = rawMonth ? `${rawMonth}-01` : '';
    const isTrial = planCode === 'trial';
    const price = isTrial ? 0 : Math.max(0, parseInt((document.getElementById('pr-price') || {}).value, 10) || 0);
    const extraShop = isTrial ? 0 : Math.max(0, parseInt((document.getElementById('pr-extra-shop') || {}).value, 10) || 0);
    const rawQuota = ((document.getElementById('pr-quota') || {}).value || '').trim();
    const quota = rawQuota === '' ? null : parseInt(rawQuota, 10);
    const overage = isTrial ? 0 : Math.max(0, parseInt((document.getElementById('pr-overage') || {}).value, 10) || 0);
    const reason = ((document.getElementById('pr-reason') || {}).value || '').trim();

    if (!reason) {
      showPlanRateModalError('REASON_REQUIRED', 'Revision reason is required for the audit trail.', 'စစ်ဆေးမှတ်တမ်းအတွက် ပြင်ဆင်သည့် အကြောင်းရင်းကို မဖြစ်မနေ ဖြည့်သွင်းရပါမည်။');
      return;
    }

    const firstEligibleDate = `${getNextBillingMonth()}-01`;
    if (!effectiveFrom || !/^\d{4}-(0[1-9]|1[0-2])-01$/.test(effectiveFrom) || effectiveFrom < firstEligibleDate) {
      showPlanRateModalError(
        'PLAN_RATE_PAST_MONTH',
        `Effective date must be the 1st of a future month (on or after ${firstEligibleDate}).`,
        `အသက်ဝင်မည့်ရက်စွဲသည် အနာဂတ်လ၏ ၁ ရက်နေ့ (${firstEligibleDate} သို့မဟုတ် နောက်ပိုင်း) ဖြစ်ရပါမည်။`
      );
      return;
    }

    if (quota !== null && (Number.isNaN(quota) || quota < 1)) {
      showPlanRateModalError('PLAN_RATE_INVALID_QUOTA', 'Monthly quota must be a positive number or left blank for Unlimited.', 'လစဉ်ခွဲတမ်းသည် အပေါင်းဂဏန်း ဖြစ်ရမည် သို့မဟုတ် အကန့်အသတ်မရှိရန် ဗလာထားပါ။');
      return;
    }

    const duplicate = planRates.some(r => !r.is_deleted && r.id !== editId && r.plan_code === planCode && r.effective_from === effectiveFrom);
    if (duplicate) {
      showPlanRateModalError(
        'PLAN_RATE_DUPLICATE',
        `A rate for "${planCode}" already exists for ${effectiveFrom}.`,
        `"${planCode}" အတွက် ${effectiveFrom} နှုန်းထား ရှိပြီးသား ဖြစ်ပါသည်။`
      );
      return;
    }

    const today = billingDateFormatter.format(new Date());
    if (isEdit && existing) {
      existing.price_mmk = price;
      existing.additional_shop_price_mmk = extraShop;
      existing.monthly_reservation_quota = quota;
      existing.overage_price_mmk = overage;
      existing.reason = reason;
      existing.updated_at = today;
      logAuditEvent('update_master', 'plan_rate', `${planCode}@${effectiveFrom}`, `Updated future plan rate for "${planCode}" (${effectiveFrom}): ${MockData.formatMMK(price)} — ${reason}`);
      showToast('success', L('Scheduled Rate Updated', 'နှုန်းထား ပြင်ဆင်ပြီးပါပြီ'), L(`Updated ${planCode} rate for ${effectiveFrom}.`, `${planCode} (${effectiveFrom}) နှုန်းထားကို ပြင်ဆင်ပြီးပါပြီ။`));
    } else {
      planRates.push({
        id: 'pr-' + Date.now(),
        plan_code: planCode,
        effective_from: effectiveFrom,
        price_mmk: price,
        additional_shop_price_mmk: extraShop,
        monthly_reservation_quota: quota,
        overage_price_mmk: overage,
        reason,
        created_by: 'Ko Aung (System Admin)',
        created_at: today
      });
      logAuditEvent('create_master', 'plan_rate', `${planCode}@${effectiveFrom}`, `Scheduled plan rate for "${planCode}" (${effectiveFrom}): ${MockData.formatMMK(price)} — ${reason}`);
      showToast('success', L('Plan Rate Scheduled', 'နှုန်းထားအသစ် သတ်မှတ်ပြီးပါပြီ'), L(`Scheduled ${planCode} rate effective ${effectiveFrom}.`, `${effectiveFrom} မှစ၍ အသက်ဝင်မည့် ${planCode} နှုန်းထားကို သတ်မှတ်ပြီးပါပြီ။`));
    }

    document.getElementById('master-modal')?.remove();
    ratePreviewMonth = rawMonth;
    render();
  }

  function deletePlanRate(id) {
    const rate = planRates.find(r => r.id === id && !r.is_deleted);
    if (!rate) return;
    if (getPlanRateStatus(rate.effective_from) !== 'future') {
      showToast('error', L('Read-Only Rate', 'ဖျက်ခွင့်မရှိပါ'), L('Only future scheduled plan rates can be deleted.', 'အနာဂတ် ကြိုတင်သတ်မှတ်ထားသော နှုန်းထားများကိုသာ ဖျက်နိုင်ပါသည်။'), { code: 'PLAN_RATE_IMMUTABLE', requestId: Components.makeRequestId() });
      return;
    }
    const confirmHtml = Components.confirmModal(
      L('Delete Scheduled Plan Rate?', 'ကြိုတင်သတ်မှတ် နှုန်းထားကို ဖျက်မလား?'),
      L(
        `Remove scheduled rate for <strong>${rate.plan_code}</strong> effective <strong>${rate.effective_from}</strong> (${MockData.formatMMK(rate.price_mmk)})?`,
        `<strong>${rate.effective_from}</strong> တွင် စတင်မည့် <strong>${rate.plan_code}</strong> နှုန်းထား (${MockData.formatMMK(rate.price_mmk)}) ကို ဖျက်မှာ သေချာပါသလား?`
      ),
      `ScreenAD06.executeDeletePlanRate('${rate.id}')`,
      L('Delete Rate', 'ဖျက်မည်'),
      true
    );
    const div = document.createElement('div');
    div.innerHTML = confirmHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeDeletePlanRate(id) {
    const idx = planRates.findIndex(r => r.id === id);
    if (idx === -1) return;
    const removed = planRates.splice(idx, 1)[0];
    logAuditEvent('delete_master', 'plan_rate', `${removed.plan_code}@${removed.effective_from}`, `Deleted future scheduled plan rate for "${removed.plan_code}" (${removed.effective_from})`);
    showToast('warning', L('Scheduled Rate Deleted', 'နှုန်းထားကို ဖျက်လိုက်ပါပြီ'), L(`Removed ${removed.plan_code} rate for ${removed.effective_from}.`, `${removed.plan_code} (${removed.effective_from}) နှုန်းထားကို ဖျက်လိုက်ပါပြီ။`));
    render();
  }

  const demoStates = {
    title: 'AD-06 Master Data Management',
    currentState: () => {
      if ((currentAdminRole !== 'system_admin' && currentAdminRole !== 'super_admin')) return 'operator_denied_view';
      if (activeTab === 'billing_rules') return 'billing_rules';
      if (activeTab === 'plan_rates') return 'plan_rates';
      if (activeTab === 'plans') return 'plans_catalog';
      return 'areas_master';
    },
    actions: [
      {
        label: 'Open Add Billing Rule Modal',
        icon: 'plus',
        primary: true,
        closeDrawer: true,
        helpMm: 'ဘေလ်တွက်ချက်မှုနှင့် ကော်မရှင်နှုန်းထား စည်းမျဉ်းအသစ် သတ်မှတ်သည့် မိုဒယ်ဖွင့်ခြင်း',
        action: () => {
          if ((currentAdminRole !== 'system_admin' && currentAdminRole !== 'super_admin')) {
            currentAdminRole = 'system_admin';
          }
          setTab('billing_rules');
          setTimeout(() => showScheduleBillingModal(), 80);
        }
      },
      {
        label: 'Switch to Billing Rules & Fees Tab',
        icon: 'calendar',
        helpMm: 'လစဉ်ကြေးနှင့် ကြိုတင်စာရင်းသွင်း ကော်မရှင်နှုန်းထား သတ်မှတ်ချက်များ ဇယားသို့ ပြောင်းခြင်း',
        action: () => {
          if ((currentAdminRole !== 'system_admin' && currentAdminRole !== 'super_admin')) currentAdminRole = 'system_admin';
          setTab('billing_rules');
        }
      },
      {
        label: 'Switch to Subscription Plans Catalog',
        icon: 'tag',
        helpMm: 'Trial, Starter, Standard အစီအစဉ်များ အချက်အလက်ဇယားသို့ ပြောင်းခြင်း',
        action: () => {
          if ((currentAdminRole !== 'system_admin' && currentAdminRole !== 'super_admin')) currentAdminRole = 'system_admin';
          setTab('plans');
        }
      },
      {
        label: 'Toggle Role (system_admin vs operator)',
        icon: 'shield',
        helpMm: 'Super Admin နှင့် Operator အခန်းကဏ္ဍ အပြန်အလှန်ပြောင်းလဲ၍ Read-Only စစ်ဆေးခြင်း',
        action: () => {
          currentAdminRole = (currentAdminRole === 'system_admin' || currentAdminRole === 'super_admin') ? 'operator' : 'system_admin';
          render();
        }
      },
      {
        label: 'Switch to Township & Area Master',
        icon: 'mapPin',
        helpMm: 'မြို့နယ်နှင့် ဧရိယာ မာစတာဒေတာ စီမံခန့်ခွဲမှု ဇယားသို့ ပြောင်းခြင်း',
        action: () => {
          if ((currentAdminRole !== 'system_admin' && currentAdminRole !== 'super_admin')) currentAdminRole = 'system_admin';
          setTab('areas');
        }
      }
    ],
    states: [
      {
        id: 'system_admin_view',
        label: '[Security Guard] Super Admin Role (Full Access)',
        icon: 'shield',
        helpMm: 'Super Admin ဖြင့် မာစတာဒေတာအားလုံး စီမံခန့်ခွဲနိုင်သည့် အခြေအနေ',
        apply: () => {
          currentAdminRole = 'system_admin';
          render();
        }
      },
      {
        id: 'operator_denied_view',
        label: '[Security Guard] Operator Role (403 Access Denied)',
        icon: 'shieldAlert',
        helpMm: 'Operator အသုံးပြုသူများ ဝင်ရောက်ပါက 403 Access Denied ပြသသည့် လုံခြုံရေး အခြေအနေ',
        apply: () => {
          currentAdminRole = 'operator';
          render();
        }
      },
      {
        id: 'plans_catalog',
        label: '[Pricing Model] 2026-10-18 SaaS Plans (Trial, Starter, Standard)',
        icon: 'tag',
        helpMm: 'လစဉ်ကြေး၊ ခွဲတမ်းနှင့် အပိုဆောင်း ကောက်ခံမှု အစီအစဉ်များ ဇယား',
        apply: () => {
          currentAdminRole = 'system_admin';
          setTab('plans');
        }
      },
      {
        id: 'plan_rates',
        label: '[Pricing History] Plan Rates & BAT-12 Effective Month Preview',
        icon: 'calendar',
        helpMm: 'အသက်ဝင်မည့်လအလိုက် BAT-12 နှုန်းထား အစမ်းကြည့်နှင့် အနာဂတ်နှုန်းထား ဗားရှင်းဇယား',
        apply: () => {
          currentAdminRole = 'system_admin';
          setTab('plan_rates');
        }
      },
      {
        id: 'billing_rules',
        label: '[Policy Lifecycle] Scheduled Billing Rules (BD §3.24, DB §3.37)',
        icon: 'calendar',
        helpMm: 'ရက်စွဲအလိုက် အလိုအလျောက် သက်ရောက်မည့် စည်းမျဉ်းများ စစ်ဆေးခြင်း',
        apply: () => {
          currentAdminRole = 'system_admin';
          setTab('billing_rules');
        }
      },
      {
        id: 'areas_master',
        label: '[Baseline] Township & Area Master Catalog',
        icon: 'mapPin',
        helpMm: 'မြို့နယ်ဒေတာ၊ ဒေသခွဲခြားမှုနှင့် Drag & Drop စီစဉ်မှု အခြေအနေ',
        apply: () => {
          currentAdminRole = 'system_admin';
          setTab('areas');
        }
      }
    ],
    renderDiagnostics: () => {
      const activeAreas = areas.filter(a => a.is_active).length;
      const activePlans = plans.filter(p => p.is_active).length;
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-06 Master Data Management</strong></div>
          <div>Active Role: <strong>${currentAdminRole}</strong></div>
          <div>Active Master Tab: <strong style="color:var(--ez-primary);">${activeTab.toUpperCase()}</strong></div>
          <div>Areas Master: <strong>${activeAreas}/${areas.length} Active</strong></div>
          <div>Subscription Tiers: <strong>${activePlans}/${plans.length} Active (Trial, Starter, Standard)</strong></div>
          <div>Scheduled Billing Rules: <strong>${billingRules.length} Rules Configured</strong></div>
          <div>Role Guard: <strong>BD §1.4, §3.24 (system_admin only)</strong></div>
        </div>
      `;
    }
  };

  return {
    render, setTab, toggleActive, executeToggleActive,
    handleDragStart, handleDragEnd, handleDragOver, handleDragEnter, handleDragLeave, handleDrop,
    showAddModal, saveNew, showEditModal, saveEdit, toggleTrialFields,
    showPriceImpactConfirmation, confirmPriceUpdate,
    showScheduleBillingModal, saveBillingRule,
    setRatePreviewMonth, showAddPlanRateModal, showEditPlanRateModal, savePlanRate, deletePlanRate, executeDeletePlanRate, onPlanRatePlanChange,
    toggleShowArchived, getShowArchived: () => showArchived,
    setPage, prevPage, nextPage, getCurrentPage: () => currentPage,
    getAreas: () => areas,
    getPlans: () => plans,
    getPlanRates: () => planRates,
    addArea: (item) => { areas.push(item); render(); },
    getAdminRole: () => currentAdminRole,
    setAdminRole: (role) => {
      if (typeof Router !== 'undefined' && typeof Router.switchAdminRole === 'function') {
        Router.switchAdminRole(role);
      }
      currentAdminRole = (role === 'system_admin' || role === 'super_admin') ? 'system_admin' : 'operator';
      render();
    },
    demoStates
  };
})();

window.ScreenAD06 = ScreenAD06;
window.ScreenAD16 = ScreenAD06;
window.ScreenAD06DemoStates = ScreenAD06.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-06', ScreenAD06.demoStates);
  StateDock.register('/admin/master', ScreenAD06.demoStates);
}

