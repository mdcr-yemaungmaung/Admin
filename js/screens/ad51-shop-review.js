/* ============================================================
   EzBookNow Screen AD-51 — Shop Review & Approval (formerly AD-02)
   Functions: B-02 (Shop Application Review) · S-11 (Shop Account Provisioning)
   Fully aligned with prototype/DESIGN.md & AD-18 standard (Components.icon())
   - Layout Pattern: Full-Width List View -> Full-Width Detail View
   - Colors: Deep Navy (#0F1142), Vibrant Lime (#aaf457) CTAs, Crisp Off-white (#f8f9fa)
   - Glassmorphism: Backdrop blur (16px), 1px solid white 10% opacity top/left border
   - High Contrast CTA: Deep Navy text/icons on Vibrant Lime Green buttons
   - Typography: Outfit (Headlines & Display Numbers), Inter (Body, Labels & Controls)
   - Corner Radii: 12px Containers, 8px Buttons/Inputs, 9999px Status Chips/Badges
   ============================================================ */

const ScreenAD51 = (() => {
  let selectedAppId = '';
  let searchQuery = '';
  let areaFilter = 'ALL';
  let statusFilter = 'ALL';
  let sortOrder = 'OLDEST';

  let activeMainTab = 'OVERVIEW';
  let zoomLevel = 100;
  let rotationDeg = 0;
  let activeDocTab = 'LICENSE';

  let selectedTemplateKey = '';
  let decisionComment = '';

  const rejectionTemplates = [
    {
      key: 'BLURRY_LICENSE',
      title_mm: 'လုပ်ငန်းလိုင်စင် ပုံရိပ် မှုန်ဝါးနေခြင်း',
      title_en: 'License Image Blurry or Unreadable',
      text_mm: 'တင်ပြထားသော လုပ်ငန်းလိုင်စင် စာရွက်စာတမ်းမှာ ပုံရိပ်မှုန်ဝါးနေသဖြင့် စိစစ်ဖတ်ရှု၍ မရပါ။ ကျေးဇူးပြု၍ ကြည်လင်ပြတ်သားသော PDF/JPG ဖိုင်ဖြင့် ပြန်လည်တင်ပြပေးပါရန်။',
      text_en: 'Uploaded business license document image is blurry or unreadable. Please re-upload a clear PDF/JPG document scan.'
    },
    {
      key: 'ADDRESS_MISMATCH',
      title_mm: 'ဆိုင်လိပ်စာနှင့် တည်နေရာ မကိုက်ညီခြင်း',
      title_en: 'Shop Address & Location Zone Mismatch',
      text_mm: 'ဖြည့်စွက်ထားသော ဆိုင်လိပ်စာနှင့် ရွေးချယ်ထားသော ဧရိယာ (Zone) မကိုက်ညီပါ။ ကျေးဇူးပြု၍ ဆိုင်လိပ်စာ အတိအကျကို ပြန်လည်စိစစ်၍ ပြင်ဆင်ပေးပါရန်။',
      text_en: 'Shop address provided does not match the selected administrative area. Please correct your shop address details.'
    },
    {
      key: 'INVALID_CONTACT',
      title_mm: 'ဆက်သွယ်ရန် ဖုန်းနံပါတ် သို့မဟုတ် အီးမေးလ် မှားယွင်းနေခြင်း',
      title_en: 'Invalid Contact Phone Number or Email',
      text_mm: 'ဖြည့်စွက်ထားသော ဖုန်းနံပါတ် သို့မဟုတ် အီးမေးလ် သို့ ဆက်သွယ်၍ မရပါ သို့မဟုတ် ပုံစံမှားယွင်းနေပါသည်။',
      text_en: 'Contact phone number or email provided could not be verified. Please provide a valid Myanmar contact phone number.'
    },
    {
      key: 'INCOMPATIBLE_CATEGORY',
      title_mm: 'တင်ပြထားသော စားသောက်ဆိုင် အမျိုးအစား မကိုက်ညီခြင်း',
      title_en: 'Incompatible Restaurant Category',
      text_mm: 'တင်ပြထားသော လုပ်ငန်းအမျိုးအစားမှာ EzBookNow စားသောက်ဆိုင် စာရင်းသွင်းမှု သတ်မှတ်ချက်များနှင့် ကိုက်ညီမှုမရှိပါ။',
      text_en: 'Business category submitted does not meet EzBookNow restaurant listing requirements.'
    }
  ];

  // ── Icon Helper (AD-18 Standard) ──────────────────────────────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size);
    }
    return '';
  }

  function backToList() {
    selectedAppId = '';
    render();
  }

  function resetFilters() {
    searchQuery = '';
    areaFilter = 'ALL';
    statusFilter = 'ALL';
    sortOrder = 'OLDEST';
    render();
  }

  // ---- Scoped Component Styles ----
  function buildScopedStyles() {
    return `
      <style id="ad02-scoped-styles">
        .ad02-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0;
          font-family: var(--font-sans, 'Inter', system-ui, -apple-system, sans-serif);
          color: var(--text-primary, #191c1d);
        }

        /* Glassmorphic Base */
        .ad02-glass-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(199, 197, 208, 0.7);
          border-top: 1px solid rgba(255, 255, 255, 0.9);
          border-left: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 12px;
          box-shadow: 0 4px 16px rgba(19, 21, 70, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }

        /* Responsive KPI Grid */
        .ad02-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 1024px) {
          .ad02-kpi-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
        }
        @media (max-width: 540px) {
          .ad02-kpi-grid {
            grid-template-columns: 1fr;
          }
        }

        .ad02-kpi-card {
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          min-height: 96px;
          box-sizing: border-box;
        }
        .ad02-kpi-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ad02-kpi-info {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
        }
        .ad02-kpi-label {
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.05em;
          color: var(--text-secondary, #46464f);
          text-transform: uppercase;
          margin-bottom: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ad02-kpi-value {
          font-size: 24px;
          font-weight: 700;
          font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
          font-variant-numeric: tabular-nums;
          line-height: 1.15;
        }
        .ad02-kpi-sub {
          font-size: 11px;
          margin-top: 2px;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Control & Filter Toolbar */
        .ad02-toolbar {
          padding: 16px 20px;
          margin-bottom: 20px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
        }
        .ad02-search-box {
          position: relative;
          flex: 1;
          min-width: 280px;
        }
        .ad02-search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #777680;
          pointer-events: none;
          display: inline-flex;
        }
        .ad02-form-control {
          height: 38px;
          font-size: 13.5px;
          font-family: var(--font-sans, 'Inter', sans-serif);
          border-radius: 8px;
          border: 1px solid rgba(199, 197, 208, 0.8);
          padding: 6px 12px;
          background: #ffffff;
          color: #191c1d;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .ad02-form-control:focus, .ad02-form-control:focus-visible {
          border-color: #0F1142;
          box-shadow: 0 0 0 3px rgba(15, 17, 66, 0.08);
        }

        /* Buttons */
        .ad02-btn {
          height: 38px;
          padding: 0 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          font-family: var(--font-sans, 'Inter', sans-serif);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all 0.15s ease;
          border: 1px solid rgba(199, 197, 208, 0.8);
          background: #ffffff;
          color: #0F1142;
          white-space: nowrap;
          box-sizing: border-box;
        }
        .ad02-btn:hover {
          background: #f8f9fa;
          border-color: #0F1142;
          transform: translateY(-1px);
        }
        .ad02-btn:focus-visible {
          outline: 2px solid #0F1142;
          outline-offset: 2px;
        }
        .ad02-btn-lime {
          background: #aaf457;
          color: #0F1142;
          font-weight: 700;
          border: 1px solid #95e23f;
          box-shadow: 0 2px 8px rgba(170, 244, 87, 0.35);
        }
        .ad02-btn-lime:hover {
          background: #9de848;
          transform: translateY(-1px);
          box-shadow: 0 3px 12px rgba(170, 244, 87, 0.45);
        }
        .ad02-btn-primary {
          background: #0F1142;
          color: #ffffff;
          border-color: #0F1142;
          box-shadow: 0 2px 8px rgba(15, 17, 66, 0.2);
        }
        .ad02-btn-primary:hover {
          background: #1a1e64;
          color: #ffffff;
        }
        .ad02-btn-danger {
          background: #ffdad6;
          color: #93000a;
          border-color: #fca5a5;
        }
        .ad02-btn-danger:hover {
          background: #fecdd3;
          border-color: #e11d48;
        }
        .ad02-btn-warning {
          background: #e0f2fe;
          color: #0369a1;
          border-color: #7dd3fc;
        }
        .ad02-btn-warning:hover {
          background: #bae6fd;
          border-color: #0284c7;
        }

        /* Application List Card Hierarchy */
        .ad02-app-card {
          padding: 18px 22px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 12px;
          border-left: 5px solid #0F1142;
        }
        @media (max-width: 860px) {
          .ad02-app-card {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }
        }
        .ad02-app-card.status-pending {
          border-left-color: #eab308;
        }
        .ad02-app-card.status-approved {
          border-left-color: #22c55e;
        }
        .ad02-app-card.status-rejected {
          border-left-color: #ef4444;
        }
        .ad02-app-card.status-revision {
          border-left-color: #3b82f6;
        }
        .ad02-app-card:hover {
          border-color: #0F1142;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(19, 21, 70, 0.08);
        }

        /* 3 Visual Zones */
        .ad02-card-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ad02-card-zone-identity {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .ad02-shop-name-primary {
          font-weight: 700;
          font-family: var(--font-display, 'Outfit', sans-serif);
          font-size: 18px;
          color: var(--text-primary, #191c1d);
          white-space: normal;
          word-break: normal;
        }
        .ad02-shop-name-secondary {
          font-size: 13.5px;
          color: var(--text-secondary, #46464f);
          font-weight: 500;
        }
        .ad02-id-badge {
          font-family: monospace;
          font-size: 11.5px;
          font-weight: 700;
          background: #f1f2f4;
          color: #0F1142;
          border: 1px solid rgba(199, 197, 208, 0.8);
          padding: 2px 8px;
          border-radius: 9999px;
          white-space: nowrap;
        }
        .ad02-status-badge {
          font-size: 11.5px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 9999px;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .ad02-card-zone-meta {
          display: flex;
          align-items: center;
          gap: 18px;
          font-size: 13px;
          color: var(--text-secondary, #46464f);
          flex-wrap: wrap;
        }
        .ad02-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
        }
        .ad02-meta-icon {
          color: #46464f;
          display: inline-flex;
          flex-shrink: 0;
        }

        .ad02-card-zone-action {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          flex-shrink: 0;
        }
        @media (max-width: 860px) {
          .ad02-card-zone-action {
            justify-content: space-between;
            border-top: 1px solid rgba(199, 197, 208, 0.5);
            padding-top: 12px;
          }
        }
        .ad02-submitted-info {
          text-align: right;
          font-size: 12px;
          color: #46464f;
          white-space: nowrap;
        }
        @media (max-width: 860px) {
          .ad02-submitted-info {
            text-align: left;
          }
        }
        .ad02-submitted-label {
          font-size: 11px;
          color: #777680;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .ad02-submitted-val {
          font-weight: 600;
          color: #191c1d;
          font-variant-numeric: tabular-nums;
        }

        /* Detail View Layout Grids */
        .ad02-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 768px) {
          .ad02-detail-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Document Canvas */
        .ad02-doc-canvas {
          height: 520px;
          background: #2e3132;
          border-radius: 12px;
          overflow: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          border: 1px solid rgba(199, 197, 208, 0.7);
        }

        /* Print styles */
        @media print {
          .ad02-toolbar, .ad02-btn, button {
            display: none !important;
          }
        }
      </style>
    `;
  }

  function render() {
    const lang = I18n.getLang();
    const list = MockData.shopApplications || [];

    // Filter Logic
    let filtered = list.filter(a => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (areaFilter !== 'ALL' && a.area !== areaFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = a.shopName && a.shopName.toLowerCase().includes(q);
        const matchNameMm = a.shopName_mm && a.shopName_mm.toLowerCase().includes(q);
        const matchApplicant = a.applicant && a.applicant.toLowerCase().includes(q);
        const matchEmail = a.email && a.email.toLowerCase().includes(q);
        const matchRef = a.refCode && a.refCode.toLowerCase().includes(q);
        const matchPhone = a.phone && a.phone.includes(q);
        if (!matchName && !matchNameMm && !matchApplicant && !matchEmail && !matchRef && !matchPhone) return false;
      }
      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      const timeA = new Date(a.submittedAt || Date.now()).getTime();
      const timeB = new Date(b.submittedAt || Date.now()).getTime();
      return sortOrder === 'OLDEST' ? timeA - timeB : timeB - timeA;
    });

    // KPI Metrics
    const pendingCount = list.filter(a => a.status === 'pending' || a.status === 'unverified_email').length;
    const approvedCount = list.filter(a => a.status === 'active' || a.status === 'approved').length;
    const rejectedCount = list.filter(a => a.status === 'rejected' || a.status === 'revision').length;

    // ── 1. LIST VIEW MODE (If no app is selected) ────────────────
    if (!selectedAppId) {
      const content = `
        ${buildScopedStyles()}
        <div class="ad02-container">
          ${Components.pageHeader(
            lang === 'mm' ? 'ဆိုင်လျှောက်ထားမှုများ စိစစ်ခြင်း' : (I18n.t('sidebar_shop_approvals') || 'Shop Approvals'),
            lang === 'mm' ? 'စောင့်ဆိုင်းနေသော ဆိုင်လျှောက်လွှာများကို စိစစ်အတည်ပြုခြင်း Portal' : 'Operator Verification Queue for Shop Partner Applications'
          )}

          <!-- KPI Summary Grid (4 cards, consistent height & alignment) -->
          <div class="ad02-kpi-grid">
            <div class="ad02-glass-card ad02-kpi-card">
              <div class="ad02-kpi-icon" style="background:#fff7ed; color:#c2410c;">
                ${getIcon('clock', 22)}
              </div>
              <div class="ad02-kpi-info">
                <div class="ad02-kpi-label">${lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ လျှောက်လွှာ' : 'Pending Queue'}</div>
                <div class="ad02-kpi-value" style="color:#c2410c;">${pendingCount}</div>
                <div class="ad02-kpi-sub" style="color:#c2410c;">${lang === 'mm' ? 'စိစစ်ရန် လိုအပ်ဆဲ' : 'Awaiting review'}</div>
              </div>
            </div>

            <div class="ad02-glass-card ad02-kpi-card">
              <div class="ad02-kpi-icon" style="background:#dcfce7; color:#15803d;">
                ${getIcon('check', 22)}
              </div>
              <div class="ad02-kpi-info">
                <div class="ad02-kpi-label">${lang === 'mm' ? 'အတည်ပြုပြီး ဆိုင်များ' : 'Approved Shops'}</div>
                <div class="ad02-kpi-value" style="color:#15803d;">${approvedCount}</div>
                <div class="ad02-kpi-sub" style="color:#15803d;">${lang === 'mm' ? 'U-02 တွင် ပေါ်ထွက်နေပြီ' : 'Active on platform'}</div>
              </div>
            </div>

            <div class="ad02-glass-card ad02-kpi-card">
              <div class="ad02-kpi-icon" style="background:#ffdad6; color:#93000a;">
                ${getIcon('x', 22)}
              </div>
              <div class="ad02-kpi-info">
                <div class="ad02-kpi-label">${lang === 'mm' ? 'ငြင်းပယ်/ပြန်ပို့မှု' : 'Rejected / Revision'}</div>
                <div class="ad02-kpi-value" style="color:#93000a;">${rejectedCount}</div>
                <div class="ad02-kpi-sub" style="color:#93000a;">${lang === 'mm' ? 'အကြောင်းရင်းဖြင့် ပြန်ပို့ထား' : 'Returned with reasons'}</div>
              </div>
            </div>

            <div class="ad02-glass-card ad02-kpi-card">
              <div class="ad02-kpi-icon" style="background:#e0f2fe; color:#0369a1;">
                ${getIcon('clock', 22)}
              </div>
              <div class="ad02-kpi-info">
                <div class="ad02-kpi-label" title="${lang === 'mm' ? 'ပျမ်းမျှ စိစစ်ချိန်' : 'Average Verification Time'}">${lang === 'mm' ? 'ပျမ်းမျှ စိစစ်ချိန်' : 'Average Verification Time'}</div>
                <div class="ad02-kpi-value" style="color:#0369a1;">1.8 <span style="font-size:14px; font-weight:600;">Hrs</span></div>
                <div class="ad02-kpi-sub" style="color:#0369a1;">SLA Target: &lt; 4 Hours</div>
              </div>
            </div>
          </div>

          <!-- Search & Filter Toolbar -->
          <div class="ad02-glass-card ad02-toolbar">
            <div class="ad02-search-box">
              <span class="ad02-search-icon">${getIcon('search', 16)}</span>
              <input type="text"
                     placeholder="${lang === 'mm' ? 'ဆိုင်အမည်၊ လျှောက်ထားသူ၊ ဖုန်း သို့မဟုတ် အီးမေးလ်...' : 'Search by shop, applicant, phone, or email'}"
                     value="${searchQuery}" oninput="ScreenAD51.setSearchQuery(this.value)"
                     class="ad02-form-control" style="padding-left:36px; width:100%;"
                     aria-label="${lang === 'mm' ? 'ဆိုင်လျှောက်လွှာများ ရှာဖွေရန်' : 'Search by shop, applicant, phone, or email'}">
            </div>

            ${Components.customSelect({
              id: 'ad51-area-filter',
              value: areaFilter,
              options: [
                { value: 'ALL', label: lang === 'mm' ? 'ဧရိယာ အားလုံး' : 'All Areas' },
                ...MockData.areas.map(a => ({ value: a.code, label: lang === 'mm' ? a.name_mm : a.name }))
              ],
              onChange: 'ScreenAD51.setAreaFilter(value)'
            })}

            ${Components.customSelect({
              id: 'ad51-status-filter',
              value: statusFilter,
              options: [
                { value: 'ALL', label: lang === 'mm' ? 'Status အားလုံး' : 'All Statuses' },
                { value: 'pending', label: lang === 'mm' ? 'စောင့်ဆိုင်းဆဲ' : 'Pending Only' },
                { value: 'active', label: lang === 'mm' ? 'အတည်ပြုပြီး' : 'Approved Only' },
                { value: 'rejected', label: lang === 'mm' ? 'ငြင်းပယ်ထား' : 'Rejected Only' },
                { value: 'revision', label: lang === 'mm' ? 'ပြန်ပို့ထား' : 'Revision Only' }
              ],
              onChange: 'ScreenAD51.setStatusFilter(value)'
            })}

            ${Components.customSelect({
              id: 'ad51-sort-order',
              value: sortOrder,
              options: [
                { value: 'OLDEST', label: lang === 'mm' ? 'အဟောင်းဦးစားပေး' : 'Oldest First' },
                { value: 'NEWEST', label: lang === 'mm' ? 'အသစ်ဦးစားပေး' : 'Newest First' }
              ],
              onChange: 'ScreenAD51.setSortOrder(value)'
            })}

            <button onclick="ScreenAD51.resetFilters()" class="ad02-btn" aria-label="${lang === 'mm' ? 'Filter ပြန်လည်စတင်ရန်' : 'Reset all filters'}">
              ${getIcon('refresh', 15)} ${lang === 'mm' ? 'ပြန်စတင်မည်' : 'Reset'}
            </button>
          </div>

          <!-- Applications List Container (Full Width Glass Cards with 3 Clear Visual Zones) -->
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${filtered.map(a => {
              let statusBg = '#fff7ed';
              let statusColor = '#c2410c';
              let statusBorder = '#fed7aa';
              let statusLabel = 'Pending Review';
              let statusClass = 'status-pending';

              if (a.status === 'active' || a.status === 'approved') {
                statusBg = '#dcfce7'; statusColor = '#15803d'; statusBorder = '#86efac'; statusLabel = 'Approved'; statusClass = 'status-approved';
              } else if (a.status === 'rejected') {
                statusBg = '#ffdad6'; statusColor = '#93000a'; statusBorder = '#fca5a5'; statusLabel = 'Rejected'; statusClass = 'status-rejected';
              } else if (a.status === 'revision') {
                statusBg = '#e0f2fe'; statusColor = '#0369a1'; statusBorder = '#7dd3fc'; statusLabel = 'Revision Requested'; statusClass = 'status-revision';
              }

              const areaObj = MockData.areas ? MockData.areas.find(ar => ar.code === a.area) : null;
              const areaDisplayName = areaObj ? (lang === 'mm' ? areaObj.name_mm : areaObj.name) : a.area;
              const submittedDuration = MockData.timeAgo ? MockData.timeAgo(a.submittedAt) : 'Recently';

              return `
                <div onclick="ScreenAD51.selectApp('${a.id}')"
                     class="ad02-glass-card ad02-app-card ${statusClass}">
                  
                  <div class="ad02-card-main">
                    <!-- Zone A: Shop Identity and Status -->
                    <div class="ad02-card-zone-identity">
                      <span class="ad02-shop-name-primary">
                        ${a.shopName}
                      </span>
                      ${a.shopName_mm ? `<span class="ad02-shop-name-secondary">(${a.shopName_mm})</span>` : ''}
                      
                      <span class="ad02-id-badge">
                        ${a.refCode || 'APP-2026'}
                      </span>

                      <span class="ad02-status-badge" style="background:${statusBg}; color:${statusColor}; border:1px solid ${statusBorder};">
                        ${statusLabel}
                      </span>
                    </div>

                    <!-- Zone B: Applicant Metadata with Neutral Icons -->
                    <div class="ad02-card-zone-meta">
                      <span class="ad02-meta-item">
                        <span class="ad02-meta-icon">${getIcon('user', 14)}</span>
                        <span>Applicant: <strong style="color:#191c1d;">${a.applicant}</strong></span>
                      </span>
                      <span class="ad02-meta-item">
                        <span class="ad02-meta-icon">${getIcon('phone', 14)}</span>
                        <strong style="color:#191c1d;">${a.phone}</strong>
                      </span>
                      <span class="ad02-meta-item">
                        <span class="ad02-meta-icon">${getIcon('mail', 14)}</span>
                        <strong style="color:#191c1d;">${a.email}</strong>
                        ${a.emailVerified ? `<span style="color:#15803d; font-weight:700; font-size:11px; margin-left:2px; display:inline-flex; align-items:center; gap:2px;">${getIcon('check', 11)} Verified</span>` : ''}
                      </span>
                      <span class="ad02-meta-item">
                        <span class="ad02-meta-icon">${getIcon('mapPin', 14)}</span>
                        <span>Zone: <strong style="color:#191c1d;">${areaDisplayName}</strong></span>
                      </span>
                    </div>
                  </div>

                  <!-- Zone C: Submitted Information & Review Action -->
                  <div class="ad02-card-zone-action">
                    <div class="ad02-submitted-info" title="${a.submittedAt ? a.submittedAt.replace('T', ' ').substring(0, 19) : ''}">
                      <div class="ad02-submitted-label">Submitted</div>
                      <div class="ad02-submitted-val">${submittedDuration}</div>
                    </div>
                    
                    <button onclick="event.stopPropagation(); ScreenAD51.selectApp('${a.id}')"
                            class="ad02-btn ad02-btn-lime"
                            aria-label="${lang === 'mm' ? `${a.shopName} လျှောက်လွှာ စိစစ်ရန်` : `Review application for ${a.shopName}`}">
                      ${getIcon('fileText', 16)}
                      <span>${lang === 'mm' ? 'စိစစ်မည် →' : 'Review Application →'}</span>
                    </button>
                  </div>

                </div>`;
            }).join('')}

            ${filtered.length === 0 ? `
              <div class="ad02-glass-card" style="padding:48px 24px; text-align:center; color:#777680;">
                <div style="margin-bottom:12px; display:flex; justify-content:center; color:#777680;">${getIcon('search', 40)}</div>
                <div style="font-size:18px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:4px;">${lang === 'mm' ? 'စိစစ်ရန် လျှောက်လွှာ မတွေ့ပါ' : 'No matching applications found'}</div>
                <div style="font-size:13.5px;">${lang === 'mm' ? 'ရှာဖွေမှု အချက်အလက် သို့မဟုတ် ဖိလ်တာများကို ပြောင်းလဲစစ်ဆေးပါ' : 'Try clearing your search query or changing filters.'}</div>
              </div>` : ''}
          </div>
        </div>`;

      App.renderAdminPage('admin', I18n.t('sidebar_shop_approvals'), content);
      return;
    }

    // ── 2. DETAIL VIEW MODE (If an application is selected) ───────
    const selectedApp = list.find(a => a.id === selectedAppId);
    if (!selectedApp) {
      selectedAppId = '';
      render();
      return;
    }

    let fraudWarningHtml = '';
    const matchingRejected = list.find(a =>
      a.id !== selectedApp.id &&
      a.status === 'rejected' &&
      ((a.phone && a.phone === selectedApp.phone) || (a.email && a.email === selectedApp.email))
    );
    if (matchingRejected) {
      fraudWarningHtml = `
        <div class="ad02-glass-card" style="background:rgba(255, 218, 214, 0.85); border-color:#fca5a5; padding:16px 20px; margin-bottom:20px;">
          <div style="display:flex; align-items:flex-start; gap:14px;">
            <div style="width:40px; height:40px; border-radius:50%; background:#ba1a1a; color:#ffffff; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
              ${getIcon('alertCircle', 22)}
            </div>
            <div style="flex:1;">
              <div style="font-size:12.5px; font-weight:700; color:#93000a; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:4px;">
                ${lang === 'mm' ? 'ယခင် ငြင်းပယ်ထားဖူးသော သမိုင်းကြောင်း သတိပေးချက်' : 'Fraud History Match Warning'}
              </div>
              <p style="font-size:13.5px; color:#93000a; margin:0; line-height:1.6;">
                ${lang === 'mm'
                  ? `ဤဖုန်းနံပါတ် (${selectedApp.phone}) သည် ယခင်ငြင်းပယ်ခံထားရသော လျှောက်လွှာ <code style="background:rgba(186,26,26,0.15); padding:2px 8px; border-radius:4px; font-size:12px; font-family:monospace; font-weight:bold;">${matchingRejected.refCode || matchingRejected.id}</code> နှင့် တိုက်ဆိုင်နေပါသည်`
                  : `Applicant phone (${selectedApp.phone}) matches previously rejected application <code style="background:rgba(186,26,26,0.15); padding:2px 8px; border-radius:4px; font-size:12px; font-family:monospace; font-weight:bold;">${matchingRejected.refCode || matchingRejected.id}</code>.`}
              </p>
            </div>
          </div>
        </div>`;
    }

    const infoItem = (iconName, label, value, extra) => `
      <div class="ad02-glass-card" style="padding:16px 18px; display:flex; align-items:flex-start; gap:14px;">
        <div style="width:42px; height:42px; border-radius:10px; background:#0F1142; color:#ffffff; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <span style="color:#aaf457; display:inline-flex;">${getIcon(iconName, 20)}</span>
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:11px; font-weight:600; color:#777680; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:4px;">${label}</div>
          <div style="font-size:14.5px; font-weight:600; color:#191c1d; word-break:break-word;">${value}</div>
          ${extra ? `<div style="margin-top:4px;">${extra}</div>` : ''}
        </div>
      </div>`;

    const overviewTabHtml = `
      <div>
        ${fraudWarningHtml}

        <div class="ad02-detail-grid">
          ${infoItem('user', lang === 'mm' ? 'လျှောက်ထားသူအမည်' : 'APPLICANT NAME', selectedApp.applicant)}
          ${infoItem('phone', lang === 'mm' ? 'ဆက်သွယ်ရန် ဖုန်း' : 'CONTACT PHONE', selectedApp.phone)}
          ${infoItem('mail', lang === 'mm' ? 'အီးမေးလ်' : 'CONTACT EMAIL', selectedApp.email, selectedApp.emailVerified ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; font-size:11px; font-weight:700; padding:2px 8px; border-radius:9999px; display:inline-flex; align-items:center; gap:4px;">${getIcon('check', 11)} Verified</span>` : '')}
          ${infoItem('mapPin', lang === 'mm' ? 'တည်နေရာ Zone' : 'LOCATION / AREA', selectedApp.area)}
        </div>

        <div style="margin-bottom:20px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
            <span style="color:#0F1142; display:inline-flex;">${getIcon('fileText', 18)}</span>
            <span style="font-size:12px; font-weight:600; color:#46464f; text-transform:uppercase; letter-spacing:0.06em;">${lang === 'mm' ? 'ဆိုင်ဖော်ပြချက်' : 'BUSINESS DESCRIPTION / DETAILS'}</span>
          </div>
          <div class="ad02-glass-card" style="padding:18px 20px; font-size:13.5px; color:#191c1d; line-height:1.7;">
            ${selectedApp.description || (lang === 'mm' ? 'မြန်မာနှင့် အာရှ ရောစပ် အဆင့်မြင့် စားသောက်ဆိုင်၊ ပြင်ပ ဥယျာဉ် ထိုင်ခုံ ပါဝင်ပါသည်။' : 'Premium Myanmar & Asian Fusion Restaurant with outdoor garden seating.')}
          </div>
        </div>

        <!-- Decision Box Card -->
        <div class="ad02-glass-card" style="overflow:hidden;">
          <div style="padding:16px 20px; border-bottom:1px solid rgba(199,197,208,0.7); background:rgba(19,21,70,0.03);">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="color:#0F1142; display:inline-flex;">${getIcon('shield', 20)}</span>
              <span style="font-size:15px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d;">
                ${lang === 'mm' ? 'စိစစ်ဆုံးဖြတ်ချက် လုပ်ဆောင်ချက် (Operator Decision)' : 'Judgment & Operator Decision'}
              </span>
            </div>
          </div>

          <div style="padding:20px 24px;">
            <div style="margin-bottom:16px;">
              <label style="font-size:11.5px; font-weight:600; color:#46464f; text-transform:uppercase; letter-spacing:0.06em; display:block; margin-bottom:6px;">
                ${lang === 'mm' ? 'အမြန်ရွေးချယ် ငြင်းပယ်/ပြန်ပို့ အကြောင်းရင်း' : 'QUICK REJECTION/RETURN TEMPLATE'}
              </label>
              ${Components.customSelect({
                id: 'ad51-rejection-template',
                value: selectedTemplateKey || '',
                fullWidth: true,
                placeholder: `-- ${lang === 'mm' ? 'အကြောင်းရင်း ရွေးချယ်ပါ' : 'Select Reason Template'} --`,
                options: [
                  { value: '', label: `-- ${lang === 'mm' ? 'အကြောင်းရင်း ရွေးချယ်ပါ' : 'Select Reason Template'} --` },
                  ...rejectionTemplates.map(t => ({ value: t.key, label: lang === 'mm' ? t.title_mm : t.title_en }))
                ],
                onChange: 'ScreenAD51.applyRejectionTemplate(value)'
              })}
            </div>

            <div style="margin-bottom:20px;">
              <label style="font-size:11.5px; font-weight:600; color:#46464f; text-transform:uppercase; letter-spacing:0.06em; display:block; margin-bottom:6px;">
                ${lang === 'mm' ? 'ဆုံးဖြတ်ချက် မှတ်စု / အကြောင်းရင်း' : 'DECISION REASON / OPERATOR COMMENT'}
              </label>
              <textarea rows="3" placeholder="${lang === 'mm' ? 'ငြင်းပယ်ခြင်း သို့မဟုတ် ပြန်ပို့ခြင်း အတွက် အကြောင်းရင်း ရေးသားပါ...' : 'Enter rejection or revision return comment...'}"
                        oninput="ScreenAD51.updateDecisionComment(this.value)" class="ad02-form-control" style="height:auto; padding:10px 12px; line-height:1.6;"
                        aria-label="Decision Comment">${decisionComment}</textarea>
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:flex-end;">
              <button onclick="ScreenAD51.promptDecision('rejected')" class="ad02-btn ad02-btn-danger">
                ${getIcon('x', 16)}
                ${lang === 'mm' ? 'ငြင်းပယ်မည်' : 'Reject Application'}
              </button>
              <button onclick="ScreenAD51.promptDecision('revision')" class="ad02-btn ad02-btn-warning">
                ${getIcon('refresh', 16)}
                ${lang === 'mm' ? 'ပြင်ဆင်ရန် ပြန်ပို့မည်' : 'Return for Revision'}
              </button>
              <button onclick="ScreenAD51.promptDecision('approved')" class="ad02-btn ad02-btn-lime">
                ${getIcon('check', 16)}
                ${lang === 'mm' ? 'အတည်ပြုမည်' : 'Approve & Create Shop'}
              </button>
            </div>
          </div>
        </div>
      </div>`;

    const documentTabHtml = `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
          <div style="display:flex; gap:6px; background:#f1f2f4; padding:3px; border-radius:9999px; border:1px solid rgba(199,197,208,0.8);">
            <button style="padding:6px 14px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; ${activeDocTab === 'LICENSE' ? 'background:#0F1142; color:#ffffff; border:none;' : 'background:transparent; color:#46464f; border:none;'}" onclick="ScreenAD51.setDocTab('LICENSE')">
              License (PDF)
            </button>
            <button style="padding:6px 14px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; ${activeDocTab === 'TAX' ? 'background:#0F1142; color:#ffffff; border:none;' : 'background:transparent; color:#46464f; border:none;'}" onclick="ScreenAD51.setDocTab('TAX')">
              Tax Cert
            </button>
            <button style="padding:6px 14px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; ${activeDocTab === 'LEASE' ? 'background:#0F1142; color:#ffffff; border:none;' : 'background:transparent; color:#46464f; border:none;'}" onclick="ScreenAD51.setDocTab('LEASE')">
              Lease Agreement
            </button>
          </div>

          <div style="display:flex; gap:6px; align-items:center;">
            <button class="ad02-btn" style="height:32px; padding:0 8px;" onclick="ScreenAD51.adjustZoom(-20)" title="Zoom Out" aria-label="Zoom Out">
              ${getIcon('minus', 15)}
            </button>
            <span style="font-size:12px; font-family:monospace; color:#46464f; width:44px; text-align:center; font-weight:700;">${zoomLevel}%</span>
            <button class="ad02-btn" style="height:32px; padding:0 8px;" onclick="ScreenAD51.adjustZoom(20)" title="Zoom In" aria-label="Zoom In">
              ${getIcon('plus', 15)}
            </button>
            <button class="ad02-btn" style="height:32px; padding:0 8px;" onclick="ScreenAD51.rotateDoc()" title="Rotate 90 deg" aria-label="Rotate 90 degrees">
              ${getIcon('refresh', 15)}
            </button>
            <button class="ad02-btn ad02-btn-primary" style="height:32px; padding:0 12px;" onclick="ScreenAD51.openSignedUrl()">
              <span style="color:#aaf457; display:inline-flex;">${getIcon('externalLink', 13)}</span>
              Signed URL
            </button>
          </div>
        </div>

        <div class="ad02-doc-canvas">
          <div style="transform:scale(${zoomLevel / 100}) rotate(${rotationDeg}deg); transition:transform 0.2s; text-align:center;">
            <div style="background:#ffffff; color:#191c1d; padding:36px; border-radius:8px; border:1px solid #c7c5d0; width:380px; text-align:left; font-size:13px; font-family:serif; line-height:1.7; box-shadow:0 8px 24px rgba(0,0,0,0.25);">
              <div style="text-align:center; font-weight:800; font-size:14px; border-bottom:2px solid #191c1d; padding-bottom:12px; margin-bottom:16px; letter-spacing:0.05em;">
                REPUBLIC OF THE UNION OF MYANMAR<br>
                <span style="font-size:11px; font-weight:600; letter-spacing:0.1em; color:#46464f;">
                  ${activeDocTab === 'LICENSE' ? 'OFFICIAL BUSINESS LICENSE' : (activeDocTab === 'TAX' ? 'COMMERCIAL TAX CERTIFICATE' : 'PREMISES LEASE AGREEMENT')}
                </span>
              </div>
              <div style="margin-bottom:6px;"><strong>Registration No:</strong> ${activeDocTab.slice(0,3)}-2026-${selectedApp.id.toUpperCase()}</div>
              <div style="margin-bottom:6px;"><strong>Shop Name:</strong> ${selectedApp.shopName}</div>
              <div style="margin-bottom:6px;"><strong>Applicant Name:</strong> ${selectedApp.applicant}</div>
              <div style="margin-bottom:6px;"><strong>Contact Phone:</strong> ${selectedApp.phone}</div>
              <div style="margin-bottom:6px;"><strong>Issue Date:</strong> 2025-01-15</div>
              <div style="margin-top:16px; border-top:1px dashed #c7c5d0; padding-top:12px; font-size:11px; color:#777680; line-height:1.6;">
                <div>Supabase Storage: <code style="background:#f3f4f5; padding:2px 6px; border-radius:3px;">EXT-15 business_licenses</code></div>
                <div>SHA256: <code style="background:#f3f4f5; padding:2px 6px; border-radius:3px;">8f92a40b99127b89...</code></div>
              </div>
              <div style="margin-top:20px; text-align:center; padding:12px; background:#f8f9fa; border-radius:8px; border:1px dashed #c7c5d0; display:flex; flex-direction:column; align-items:center;">
                <span style="color:#2e7d32;">${getIcon('check', 26)}</span>
                <div style="font-size:10px; font-weight:700; color:#46464f; letter-spacing:0.1em; margin-top:4px;">OFFICIAL SEAL VERIFIED</div>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    const detailContent = `
      ${buildScopedStyles()}
      <div class="ad02-container">
        <button class="ad02-btn" style="margin-bottom:16px;" onclick="ScreenAD51.backToList()" aria-label="${lang === 'mm' ? 'လျှောက်လွှာ စာရင်းသို့ ပြန်သွားမည်' : 'Back to Applications Queue'}">
          ${getIcon('chevronLeft', 16)}
          ${lang === 'mm' ? 'လျှောက်လွှာ စာရင်းသို့ ပြန်သွားမည်' : 'Back to Applications Queue'}
        </button>

        <div class="ad02-glass-card" style="padding:20px 24px; margin-bottom:20px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:16px;">
            <div>
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:6px;">
                <h2 style="font-size:22px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin:0;">
                  ${selectedApp.shopName}
                </h2>
                ${selectedApp.shopName_mm ? `<span style="font-size:15px; color:#46464f; font-weight:500;">(${selectedApp.shopName_mm})</span>` : ''}
                
                <span style="font-family:monospace; font-size:12px; font-weight:700; background:#0F1142; color:#aaf457; padding:2px 10px; border-radius:9999px;">
                  Ref: ${selectedApp.refCode || 'APP-2026'}
                </span>
              </div>
              <div style="font-size:13.5px; color:#46464f;">
                Applicant: <strong>${selectedApp.applicant}</strong> · Phone: <strong>${selectedApp.phone}</strong> · Area: <strong>${selectedApp.area}</strong>
              </div>
            </div>

            <div style="display:flex; gap:4px; background:#f1f2f4; padding:3px; border-radius:9999px; border:1px solid rgba(199,197,208,0.8);">
              <button style="padding:6px 18px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; ${activeMainTab === 'OVERVIEW' ? 'background:#0F1142; color:#ffffff; border:none; box-shadow:0 2px 6px rgba(15,17,66,0.2);' : 'background:transparent; color:#46464f; border:none;'}" onclick="ScreenAD51.setMainTab('OVERVIEW')">
                <span style="display:inline-flex; margin-right:4px; vertical-align:middle;">${getIcon('fileText', 13)}</span>
                ${lang === 'mm' ? 'လျှောက်လွှာ ခြုံငုံကြည့်' : 'Overview & Decision'}
              </button>
              <button style="padding:6px 18px; border-radius:9999px; font-size:12.5px; font-weight:600; cursor:pointer; ${activeMainTab === 'DOCUMENT' ? 'background:#0F1142; color:#ffffff; border:none; box-shadow:0 2px 6px rgba(15,17,66,0.2);' : 'background:transparent; color:#46464f; border:none;'}" onclick="ScreenAD51.setMainTab('DOCUMENT')">
                <span style="display:inline-flex; margin-right:4px; vertical-align:middle;">${getIcon('fileText', 13)}</span>
                ${lang === 'mm' ? 'စာရွက်စာတမ်းများ' : 'Documents Inspector'}
              </button>
            </div>
          </div>
        </div>

        <div>
          ${activeMainTab === 'OVERVIEW' ? overviewTabHtml : documentTabHtml}
        </div>
      </div>`;

    App.renderAdminPage('admin', I18n.t('sidebar_shop_approvals'), detailContent);
  }

  function setMainTab(tab) { activeMainTab = tab; render(); }
  function setSearchQuery(val) { searchQuery = val; render(); }
  function setAreaFilter(val) { areaFilter = val; render(); }
  function setStatusFilter(val) { statusFilter = val; render(); }
  function setSortOrder(val) { sortOrder = val; render(); }
  function selectApp(id) { selectedAppId = id; render(); }
  function setDocTab(tab) { activeDocTab = tab; render(); }
  function adjustZoom(delta) { zoomLevel = Math.max(50, Math.min(200, zoomLevel + delta)); render(); }
  function rotateDoc() { rotationDeg = (rotationDeg + 90) % 360; render(); }

  function openSignedUrl() {
    const lang = I18n.getLang();
    const list = MockData.shopApplications || [];
    const app = list.find(a => a.id === selectedAppId);
    const bucket = activeDocTab === 'LICENSE' ? 'business_licenses' : (activeDocTab === 'TAX' ? 'tax_certificates' : 'lease_agreements');
    const filename = `${(app ? app.shopName : 'document').toLowerCase().replace(/\s+/g, '_')}_${activeDocTab.toLowerCase()}.pdf`;
    const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' + btoa(JSON.stringify({exp: Math.floor(Date.now()/1000)+3600, sub: selectedAppId}));
    const signedUrl = `https://xyzcompany.supabase.co/storage/v1/object/sign/${bucket}/${filename}?token=${fakeToken.substring(0,30)}`;

    const existing = document.getElementById('ad02-signed-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad02-signed-modal';
    overlay.style.cssText = 'position:fixed; inset:0; z-index:9000; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); padding:16px;';
    overlay.innerHTML = `
      <div class="ad02-glass-card" style="background:#ffffff; max-width:560px; width:100%; overflow:hidden;">
        <div id="signed-loading" style="padding:32px; text-align:center;">
          <div style="width:48px; height:48px; border-radius:50%; background:#0F1142; color:#ffffff; display:inline-flex; align-items:center; justify-content:center; margin-bottom:16px;">
            <span style="color:#aaf457; display:inline-flex;">${getIcon('refresh', 24)}</span>
          </div>
          <div style="font-size:18px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:4px;">${lang === 'mm' ? 'Signed URL ဖန်တီးနေသည်...' : 'Generating Signed URL...'}</div>
          <div style="font-size:13px; color:#46464f;">${lang === 'mm' ? 'Supabase Storage မှ လုံခြုံသော URL ကို ဖန်တီးနေပါသည်' : 'Requesting secure token from Supabase Storage'}</div>
          <div style="margin-top:16px; height:4px; background:#edeeef; border-radius:2px; overflow:hidden;">
            <div id="signed-progress" style="height:100%; width:0%; background:#0F1142; border-radius:2px; transition:width 0.3s;"></div>
          </div>
        </div>
        <div id="signed-result" style="display:none; padding:24px;">
          <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px;">
            <div style="width:36px; height:36px; border-radius:50%; background:#dcfce7; display:flex; align-items:center; justify-content:center; flex-shrink:0; color:#15803d;">
              ${getIcon('check', 20)}
            </div>
            <div>
              <div style="font-size:16px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d;">${lang === 'mm' ? 'Signed URL ဖန်တီးပြီးပါပြီ' : 'Signed URL Generated'}</div>
              <div style="font-size:12px; color:#777680;">${lang === 'mm' ? '1 နာရီသက်တမ်းရှိ လုံခြုံသော URL' : 'Secure URL with 1-hour expiration'}</div>
            </div>
          </div>

          <div style="background:#f8f9fa; border:1px solid rgba(199,197,208,0.7); border-radius:8px; padding:12px; margin-bottom:12px;">
            <div style="font-size:10.5px; color:#777680; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:4px;">Bucket</div>
            <div style="font-size:13px; font-weight:600; color:#191c1d; font-family:monospace;">${bucket}</div>
          </div>

          <div style="background:#f8f9fa; border:1px solid rgba(199,197,208,0.7); border-radius:8px; padding:12px; margin-bottom:16px;">
            <div style="font-size:10.5px; color:#777680; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:4px;">Signed URL</div>
            <div style="font-size:11.5px; font-family:monospace; color:#0F1142; word-break:break-all; line-height:1.5; padding:8px; background:#ffffff; border-radius:6px; border:1px solid #c7c5d0;" id="signed-url-text">${signedUrl}</div>
          </div>

          <div style="display:flex; gap:10px;">
            <button class="ad02-btn" style="flex:1; justify-content:center;" onclick="ScreenAD51.copySignedUrl()">
              ${getIcon('clipboard', 15)}
              ${lang === 'mm' ? 'URL ကူးယူရန်' : 'Copy URL'}
            </button>
            <button class="ad02-btn ad02-btn-lime" style="flex:1; justify-content:center;" onclick="ScreenAD51.openSignedUrlDirect()">
              ${getIcon('externalLink', 15)}
              ${lang === 'mm' ? 'ဖွင့်ကြည့်ရန်' : 'Open URL'}
            </button>
          </div>
        </div>

        <div style="padding:12px 24px 16px; display:flex; justify-content:flex-end; border-top:1px solid rgba(199,197,208,0.7);">
          <button style="font-size:13px; font-weight:600; border:none; background:none; color:#777680; cursor:pointer;" onclick="document.getElementById('ad02-signed-modal').remove()">
            ${lang === 'mm' ? 'ပိတ်ရန်' : 'Close'}
          </button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const progressBar = document.getElementById('signed-progress');
    const loadingEl = document.getElementById('signed-loading');
    const resultEl = document.getElementById('signed-result');

    const steps = [{ pct: 25, delay: 300 }, { pct: 50, delay: 600 }, { pct: 75, delay: 900 }, { pct: 100, delay: 1200 }];
    steps.forEach(step => {
      setTimeout(() => { if (progressBar) progressBar.style.width = step.pct + '%'; }, step.delay);
    });

    setTimeout(() => {
      if (loadingEl) loadingEl.style.display = 'none';
      if (resultEl) resultEl.style.display = 'block';
    }, 1500);
  }

  function copySignedUrl() {
    const el = document.getElementById('signed-url-text');
    if (!el) return;
    const url = el.textContent.trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      showToast('success', 'Copied', 'Signed URL copied to clipboard.');
    }
  }

  function openSignedUrlDirect() {
    const lang = I18n.getLang();
    const list = MockData.shopApplications || [];
    const app = list.find(a => a.id === selectedAppId);
    const shopName = app ? app.shopName : 'Blue Mountain Coffee';
    const applicant = app ? app.applicant : 'Ma Thin';
    const phone = app ? app.phone : '+95 9 888 333 444';
    const docTitle = activeDocTab === 'LICENSE' ? 'OFFICIAL BUSINESS LICENSE' : (activeDocTab === 'TAX' ? 'COMMERCIAL TAX CERTIFICATE' : 'PREMISES LEASE AGREEMENT');
    const regNo = activeDocTab.slice(0,3) + '-2026-' + (app ? app.id.toUpperCase() : 'APP-2026');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${shopName} - ${docTitle}</title>
<style>
  @page{size:A4;margin:40px;}body{font-family:Georgia,serif;margin:0;padding:40px;background:#fff;color:#1a1a1a;}
  .header{text-align:center;border-bottom:3px double #1a1a1a;padding-bottom:20px;margin-bottom:30px;}
  .header h1{font-size:16px;letter-spacing:2px;margin:0 0 6px;}
  .header h2{font-size:13px;font-weight:normal;color:#555;letter-spacing:1px;margin:0;}
  .field{margin-bottom:8px;font-size:13px;line-height:1.8;}
  .field strong{display:inline-block;width:160px;}
  .seal{margin-top:40px;text-align:center;}
  .seal .circle{width:100px;height:100px;border:3px solid #1a1a1a;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:bold;letter-spacing:1px;color:#1a1a1a;}
  .footer{margin-top:40px;border-top:1px solid #ccc;padding-top:15px;font-size:10px;color:#888;text-align:center;}
  .stamp{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);font-size:60px;font-weight:900;color:rgba(34,139,34,0.08);letter-spacing:8px;pointer-events:none;}
</style></head><body>
<div class="stamp">VERIFIED</div>
<div class="header"><h1>REPUBLIC OF THE UNION OF MYANMAR</h1><h2>${docTitle}</h2></div>
<div class="field"><strong>Registration No:</strong> ${regNo}</div>
<div class="field"><strong>Shop Name:</strong> ${shopName}</div>
<div class="field"><strong>Applicant Name:</strong> ${applicant}</div>
<div class="field"><strong>Contact Phone:</strong> ${phone}</div>
<div class="field"><strong>Issue Date:</strong> 2025-01-15</div>
<div class="field"><strong>Valid Until:</strong> 2026-01-14</div>
<div class="field"><strong>Status:</strong> <span style="color:green;font-weight:bold;">ACTIVE</span></div>
<div class="seal"><div class="circle">OFFICIAL<br>SEAL</div></div>
<div class="footer">This document was retrieved via Supabase Storage Signed URL.<br>
Token: eyJhbGciOiJIUzI1NiIs... (expires in 60 min)<br>
SHA256: 8f92a40b99127b89e3c4d5e6f7a8b9c0<br>
Generated by EzBookNow Admin Portal v75</div>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    showToast('success', lang === 'mm' ? 'ဖွင့်ပြီးပါပြီ' : 'Opened', lang === 'mm' ? 'စာရွက်စာတမ်းကို tab အသစ်တစ်ခုတွင် ဖွင့်ထားပါသည်' : 'Document opened in a new tab (demo blob URL).');
  }

  function applyRejectionTemplate(key) {
    selectedTemplateKey = key;
    const t = rejectionTemplates.find(x => x.key === key);
    if (t) {
      const lang = I18n.getLang();
      decisionComment = lang === 'mm' ? t.text_mm : t.text_en;
    }
    render();
  }

  function updateDecisionComment(val) { decisionComment = val; }

  function addDemoApplications() {
    const list = MockData.shopApplications || [];
    const demo1 = {
      id: `app-demo-${Date.now()}`,
      refCode: `APP-20260721-${Math.random().toString(36).substring(2,6).toUpperCase()}`,
      shopName: 'Mandalay Royal House',
      shopName_mm: 'မန္တလေး ရိုရယ်လ် ဟောက်စ်',
      area: 'mandalay_c',
      applicant: 'Daw Khin Thin',
      email: 'khinthin@mandalayroyal.com',
      emailVerified: true,
      phone: '09790000000',
      description: 'Traditional Burmese & Royal Cuisine restaurant in Mandalay downtown area.',
      status: 'pending',
      submittedAt: new Date().toISOString()
    };
    const demo2 = {
      id: `app-demo-fraud-${Date.now()}`,
      refCode: `APP-20260721-${Math.random().toString(36).substring(2,6).toUpperCase()}`,
      shopName: 'Yangon Bistro Express',
      shopName_mm: 'ရန်ကုန် ဘစ်စထရို အမြန်',
      area: 'yangon_dt',
      applicant: 'Ko Aung Myo',
      email: 'aungmyo@yangonbistro.com',
      emailVerified: true,
      phone: '09450000000',
      description: 'Re-application test for Yangon Bistro with updated clear license document.',
      status: 'pending',
      submittedAt: new Date().toISOString()
    };
    list.unshift(demo1, demo2);
    selectedAppId = demo2.id;
    showToast('info', 'Demo Queue Data Added', 'Added 2 pending test applications.');
    render();
  }

  function promptDecision(status) {
    const list = MockData.shopApplications || [];
    const app = list.find(a => a.id === selectedAppId);
    if (!app) return;
    const lang = I18n.getLang();

    if ((status === 'rejected' || status === 'revision') && !decisionComment.trim()) {
      showToast('error', lang === 'mm' ? 'မှတ်စု လိုအပ်ပါသည်' : 'Comment Required', lang === 'mm' ? 'ငြင်းပယ်ခြင်း သို့မဟုတ် ပြန်ပို့ခြင်း အတွက် အကြောင်းရင်း မဖြစ်မနေ ရေးသားရပါမည်။' : 'Rejection or return reason comment is mandatory.');
      return;
    }

    const existing = document.getElementById('ad02-confirm-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad02-confirm-modal';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; z-index:9000; padding:16px;';

    let actionBadge = `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 10px; border-radius:9999px; font-weight:700; font-size:12px;">${lang === 'mm' ? 'အတည်ပြု' : 'APPROVE'}</span>`;
    let emailNotice = lang === 'mm'
      ? `အတည်ပြုပြီးပါက ဆိုင်သည် U-02 တွင် စတင်ပေါ်ထွက်လာမည်ဖြစ်ပြီး၊ S-11 Portal Password သတ်မှတ်ရန် လင့်ခ်ပါဝင်သော အီးမေးလ်ကို <strong>${app.email}</strong> ထံ အလိုအလျောက် ပေးပို့ပါမည်။`
      : `Once approved, shop will be listed on U-02, and password setup link email will be sent to <strong>${app.email}</strong>.`;

    if (status === 'rejected') {
      actionBadge = `<span style="background:#ffdad6; color:#93000a; border:1px solid #fca5a5; padding:3px 10px; border-radius:9999px; font-weight:700; font-size:12px;">${lang === 'mm' ? 'ငြင်းပယ်' : 'REJECT'}</span>`;
      emailNotice = lang === 'mm'
        ? `ငြင်းပယ်ကြောင်းနှင့် အကြောင်းရင်းပါဝင်သော အီးမေးလ်ကို <strong>${app.email}</strong> ထံ ပေးပို့ပါမည်။`
        : `Rejection notice email with reason will be sent to <strong>${app.email}</strong>.`;
    } else if (status === 'revision') {
      actionBadge = `<span style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; padding:3px 10px; border-radius:9999px; font-weight:700; font-size:12px;">${lang === 'mm' ? 'ပြန်ပို့' : 'REVISION'}</span>`;
      emailNotice = lang === 'mm'
        ? `ပြင်ဆင်ရန် လိုအပ်သည့် စာရွက်စာတမ်း အကြောင်းရင်းကို <strong>${app.email}</strong> ထံ ပေးပို့ပါမည်။`
        : `Revision request email with reason will be sent to <strong>${app.email}</strong>.`;
    }

    overlay.innerHTML = `
      <div class="ad02-glass-card" style="background:#ffffff; border-radius:12px; padding:28px; max-width:520px; width:100%; box-shadow:0 12px 32px rgba(19,21,70,0.12);" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; border-bottom:1px solid rgba(199,197,208,0.7); padding-bottom:12px;">
          <h3 style="font-size:18px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin:0; display:flex; align-items:center; gap:8px;">
            ${getIcon('shield', 22)}
            ${lang === 'mm' ? 'လုပ်ဆောင်ချက် အတည်ပြုခြင်း' : 'Action Confirmation'}
          </h3>
          <button type="button" style="border:none; background:none; cursor:pointer; display:inline-flex; align-items:center; padding:4px;" onclick="document.getElementById('ad02-confirm-modal').remove()" aria-label="Close modal">
            ${getIcon('x', 20)}
          </button>
        </div>

        <div>
          <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:18px;">
            <div style="display:flex; align-items:center; gap:12px; padding:10px 12px; background:#f8f9fa; border-radius:8px; border:1px solid rgba(199,197,208,0.7);">
              <span style="color:#0F1142; display:inline-flex;">${getIcon('store', 18)}</span>
              <div>
                <div style="font-size:10.5px; color:#777680; text-transform:uppercase; letter-spacing:0.06em;">${lang === 'mm' ? 'ဆိုင်အမည်' : 'Shop Name'}</div>
                <div style="font-size:13.5px; font-weight:700; color:#191c1d;">${app.shopName}</div>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:12px; padding:10px 12px; background:#f8f9fa; border-radius:8px; border:1px solid rgba(199,197,208,0.7);">
              <span style="color:#0F1142; display:inline-flex;">${getIcon('user', 18)}</span>
              <div>
                <div style="font-size:10.5px; color:#777680; text-transform:uppercase; letter-spacing:0.06em;">${lang === 'mm' ? 'လျှောက်ထားသူ' : 'Applicant'}</div>
                <div style="font-size:13.5px; font-weight:700; color:#191c1d;">${app.applicant} (${app.phone})</div>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:12px; padding:10px 12px; background:#f8f9fa; border-radius:8px; border:1px solid rgba(199,197,208,0.7);">
              <span style="color:#0F1142; display:inline-flex;">${getIcon('shield', 18)}</span>
              <div style="flex:1;">
                <div style="font-size:10.5px; color:#777680; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:2px;">${lang === 'mm' ? 'ဆုံးဖြတ်ချက်' : 'Decision'}</div>
                <div style="display:inline-flex;">${actionBadge}</div>
              </div>
            </div>
            ${decisionComment ? `<div style="padding:10px 12px; background:#f8f9fa; border-radius:8px; border:1px dashed rgba(199,197,208,0.8);"><div style="font-size:10.5px; color:#777680; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:2px;">${lang === 'mm' ? 'အကြောင်းရင်း' : 'Reason'}</div><div style="font-size:13px; color:#191c1d; line-height:1.5;">${decisionComment}</div></div>` : ''}
          </div>

          <div style="background:#dcfce7; border:1px solid #86efac; padding:10px 14px; border-radius:8px; font-size:12.5px; color:#15803d; margin-bottom:20px; display:flex; align-items:center; gap:10px;">
            <span style="display:inline-flex;">${getIcon('mail', 18)}</span>
            <span>${emailNotice}</span>
          </div>

          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button class="ad02-btn" onclick="document.getElementById('ad02-confirm-modal').remove()">
              ${lang === 'mm' ? 'မလုပ်တော့ပါ' : 'Cancel'}
            </button>
            <button class="ad02-btn ad02-btn-primary" onclick="ScreenAD51.executeDecision('${status}')">
              <span style="color:#aaf457; display:inline-flex;">${getIcon('check', 16)}</span>
              ${lang === 'mm' ? 'အတည်ပြု လုပ်ဆောင်မည်' : 'Confirm Action'}
            </button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(overlay);
  }

  function executeDecision(status) {
    const modal = document.getElementById('ad02-confirm-modal');
    if (modal) modal.remove();

    const list = MockData.shopApplications || [];
    const app = list.find(a => a.id === selectedAppId);
    if (!app) return;

    const adminAuth = Router.getAuth();
    const adminName = adminAuth.name || 'Super Admin';
    const adminId = adminAuth.id || 'usr-admin-01';

    app.status = status;
    if (status === 'approved' || status === 'active') {
      app.status = 'active';
      app.approved_at = new Date().toISOString();
      app.approved_by = adminId;
      delete app.rejection_reason;
    } else if (status === 'rejected') {
      app.status = 'rejected';
      app.rejected_at = new Date().toISOString();
      app.rejected_by = adminId;
      app.rejection_reason = decisionComment;
      app.returnComment = decisionComment;
    } else if (status === 'revision') {
      app.status = 'revision';
      app.returnComment = decisionComment;
    }

    if (MockData.auditLogs) {
      MockData.auditLogs.unshift({
        id: `log-${Date.now()}`,
        operator: adminName,
        type: status === 'active' ? 'SHOP_APPROVED' : (status === 'rejected' ? 'SHOP_REJECTED' : 'SHOP_RETURNED'),
        target: `${app.shopName} (Ref: ${app.refCode || app.id})`,
        details: decisionComment || `Application ${status.toUpperCase()} by ${adminName}`,
        status: 'completed',
        timestamp: new Date().toISOString()
      });
    }

    showToast('success', 'Decision Executed', `Application ${app.refCode || app.id} updated to ${app.status.toUpperCase()}. Automated email sent to ${app.email}.`);

    selectedAppId = '';
    decisionComment = '';
    selectedTemplateKey = '';
    render();
  }

  return {
    render,
    addDemoApplications,
    setMainTab,
    setSearchQuery,
    setAreaFilter,
    setStatusFilter,
    setSortOrder,
    selectApp,
    backToList,
    resetFilters,
    setDocTab,
    adjustZoom,
    rotateDoc,
    openSignedUrl,
    copySignedUrl,
    openSignedUrlDirect,
    applyRejectionTemplate,
    updateDecisionComment,
    promptDecision,
    executeDecision
  };
})();

window.ScreenAD51 = ScreenAD51;
