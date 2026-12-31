/* ============================================================
   EzBookNow Screen AD-52 — Reports Summary (formerly AD-04)
   Functions: B-05 (Aggregation) · B-06 (Export: CSV/PDF/Excel)
   Reports:   RPT-07 (Per-Shop) · RPT-08 (Per-Area) · RPT-09 (Cancel/No-Show)
   Batch:     BAT-12 (Monthly, 1st of month 06:00 MMT)
   Access:    operator / super_admin · 2FA required · IP whitelist enforced
   Visuals:   Table View, Interactive Chart View, Split View (Visual Charts)
   Spec Ref:  EzBookNow_機能設計書_AD04_EN.md §5 – §14
   ============================================================ */

const ScreenAD52 = (() => {
  // --- View, Display Mode and filter state ---
  let activeView = 'SHOP';       // SHOP | AREA | CANCEL | REPORTS
  let displayMode = 'SPLIT';     // TABLE | CHART | SPLIT
  let targetMonth = '2026-06';
  let filterShop = '';
  let filterArea = '';
  let filterGenre = '';
  let filterStatus = '';
  let filterSource = '';
  let searchQuery = '';
  let reportTypeFilter = 'all';
  let shopPage = 1;
  let reportPage = 1;
  const PAGE_SIZE = 10;

  // --- Export / async state ---
  let isExporting = false;
  let exportProgress = 0;
  let exportMessage = '';
  let exportFormat = null;

  // --- Download modal state ---
  let isDownloadModalOpen = false;
  let downloadModalData = null;

  // ── Icon Helper (AD-18 Standard) ──────────────────────────────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size);
    }
    return '';
  }

  // --- Mock: Per-Shop aggregation (RPT-07) ---
  const shopAggData = [
    { shopId: 'r1', name: 'The Glass Pavilion', name_mm: 'မှန်ခန်းမ', area: 'Bahan', area_mm: 'ဗဟန်း', genre: 'Fine Dining', total: 412, confirmed: 387, completed: 358, cancelled: 22, noShow: 3, guests: 1456, onlinePct: 94, phonePct: 6 },
    { shopId: 'r3', name: 'Sakura Garden', name_mm: 'ချယ်ရီပန်းခြံ', area: 'Sanchaung', area_mm: 'စမ်းချောင်း', genre: 'Japanese', total: 388, confirmed: 364, completed: 341, cancelled: 20, noShow: 4, guests: 892, onlinePct: 88, phonePct: 12 },
    { shopId: 'r2', name: 'Golden Mandalay', name_mm: 'ရွှေမန္တလေး', area: 'Kamayut', area_mm: 'ကမာရွတ်', genre: 'Myanmar Traditional', total: 356, confirmed: 330, completed: 308, cancelled: 23, noShow: 3, guests: 1102, onlinePct: 62, phonePct: 38 },
    { shopId: 'r5', name: 'Street Bites Cafe', name_mm: 'ကဖေးဆိုင်', area: 'Sanchaung', area_mm: 'စမ်းချောင်း', genre: 'Cafe & Bistro', total: 302, confirmed: 285, completed: 267, cancelled: 15, noShow: 2, guests: 604, onlinePct: 90, phonePct: 10 },
    { shopId: 'r4', name: 'Spice Route', name_mm: 'အမွှေးအကြိုင်', area: 'Dagon', area_mm: 'ဒဂုံ', genre: 'Indian', total: 278, confirmed: 255, completed: 235, cancelled: 19, noShow: 4, guests: 718, onlinePct: 77, phonePct: 23 },
    { shopId: 'r6', name: 'Royal Mandalay', name_mm: 'ရိုယယ်မန္တလေး', area: 'Mandalay', area_mm: 'မန္တလေး', genre: 'Myanmar Traditional', total: 261, confirmed: 241, completed: 219, cancelled: 18, noShow: 2, guests: 884, onlinePct: 55, phonePct: 45 },
    { shopId: 'r7', name: 'Lakeview Terrace', name_mm: 'လေ့ကြည့်အမြင်ကုန်း', area: 'Mayangone', area_mm: 'မရမ်းကုန်း', genre: 'International', total: 245, confirmed: 228, completed: 210, cancelled: 14, noShow: 3, guests: 735, onlinePct: 82, phonePct: 18 },
    { shopId: 'r8', name: 'Yankin Bistro', name_mm: 'ရန်ကင်းဘစ်ထရို', area: 'Yankin', area_mm: 'ရန်ကင်း', genre: 'Cafe & Bistro', total: 218, confirmed: 203, completed: 187, cancelled: 12, noShow: 3, guests: 436, onlinePct: 91, phonePct: 9 },
    { shopId: 'r9', name: 'Hlaing Garden', name_mm: 'လှိုင်ဥယျာဉ်', area: 'Hlaing', area_mm: 'လှိုင်', genre: 'Myanmar Traditional', total: 198, confirmed: 179, completed: 161, cancelled: 17, noShow: 2, guests: 594, onlinePct: 64, phonePct: 36 },
    { shopId: 'r10', name: 'Bahan Kitchen', name_mm: 'ဗဟန်းမီးဖိုချောင်', area: 'Bahan', area_mm: 'ဗဟန်း', genre: 'Fine Dining', total: 176, confirmed: 164, completed: 150, cancelled: 10, noShow: 2, guests: 528, onlinePct: 87, phonePct: 13 }
  ];

  // --- Mock: Per-Area aggregation (RPT-08) ---
  const areaAggData = [
    { code: 'sanchaung', name: 'Sanchaung', name_mm: 'စမ်းချောင်း', region: 'Yangon', shopCount: 32, genre: 'Cafe & Bistro', total: 1105, guests: 3094, confirmRate: 91.8, topShops: 'Street Bites Cafe, Sakura Garden' },
    { code: 'mandalay',  name: 'Mandalay',  name_mm: 'မန္တလေး',    region: 'Mandalay', shopCount: 28, genre: 'Myanmar Traditional', total: 920, guests: 2944, confirmRate: 91.5, topShops: 'Royal Mandalay, Jade Palace' },
    { code: 'bahan',     name: 'Bahan',     name_mm: 'ဗဟန်း',      region: 'Yangon', shopCount: 24, genre: 'Fine Dining', total: 840, guests: 2772, confirmRate: 94.2, topShops: 'The Glass Pavilion, Bahan Kitchen' },
    { code: 'hlaing',    name: 'Hlaing',    name_mm: 'လှိုင်',      region: 'Yangon', shopCount: 20, genre: 'Myanmar Traditional', total: 690, guests: 2139, confirmRate: 90.4, topShops: 'Hlaing Garden, River View' },
    { code: 'kamayut',   name: 'Kamayut',   name_mm: 'ကမာရွတ်',    region: 'Yangon', shopCount: 18, genre: 'Japanese', total: 620, guests: 1674, confirmRate: 92.5, topShops: 'Golden Mandalay, Sakura House' },
    { code: 'dagon',     name: 'Dagon',     name_mm: 'ဒဂုံ',        region: 'Yangon', shopCount: 15, genre: 'Indian', total: 540, guests: 1404, confirmRate: 95.1, topShops: 'Spice Route, Dagon Delight' },
    { code: 'yankin',    name: 'Yankin',    name_mm: 'ရန်ကင်း',     region: 'Yangon', shopCount: 14, genre: 'Cafe & Bistro', total: 480, guests: 1200, confirmRate: 93.8, topShops: 'Yankin Bistro, Coffee Lab' },
    { code: 'mayangone', name: 'Mayangone', name_mm: 'မရမ်းကုန်း', region: 'Yangon', shopCount: 12, genre: 'International', total: 410, guests: 1066, confirmRate: 93.0, topShops: 'Lakeview Terrace, Sky Lounge' }
  ];

  // --- Mock: Cancel/No-Show analysis (RPT-09) ---
  const cancelData = [
    { name: 'Golden Mandalay', name_mm: 'ရွှေမန္တလေး', area: 'Kamayut', total: 356, cancelled: 23, noShow: 3, byUser: 15, byShop: 6, byAdmin: 2, bySystem: 0, online: 16, phone: 7, fee: 57500, cancelRate: 6.5, noShowRate: 0.9 },
    { name: 'Spice Route', name_mm: 'အမွှေးအကြိုင်', area: 'Dagon', total: 278, cancelled: 19, noShow: 4, byUser: 12, byShop: 5, byAdmin: 2, bySystem: 0, online: 13, phone: 6, fee: 38000, cancelRate: 6.8, noShowRate: 1.6 },
    { name: 'Hlaing Garden', name_mm: 'လှိုင်ဥယျာဉ်', area: 'Hlaing', total: 198, cancelled: 17, noShow: 2, byUser: 11, byShop: 4, byAdmin: 2, bySystem: 0, online: 10, phone: 7, fee: 25500, cancelRate: 8.6, noShowRate: 1.1 },
    { name: 'The Glass Pavilion', name_mm: 'မှန်ခန်းမ', area: 'Bahan', total: 412, cancelled: 22, noShow: 3, byUser: 14, byShop: 6, byAdmin: 2, bySystem: 0, online: 20, phone: 2, fee: 110000, cancelRate: 5.3, noShowRate: 0.8 },
    { name: 'Sakura Garden', name_mm: 'ချယ်ရီပန်းခြံ', area: 'Sanchaung', total: 388, cancelled: 20, noShow: 4, byUser: 13, byShop: 5, byAdmin: 2, bySystem: 0, online: 17, phone: 3, fee: 60000, cancelRate: 5.2, noShowRate: 1.1 },
    { name: 'Royal Mandalay', name_mm: 'ရိုယယ်မန္တလေး', area: 'Mandalay', total: 261, cancelled: 18, noShow: 2, byUser: 11, byShop: 5, byAdmin: 2, bySystem: 0, online: 8, phone: 10, fee: 36000, cancelRate: 6.9, noShowRate: 0.8 },
    { name: 'Lakeview Terrace', name_mm: 'လေ့ကြည့်', area: 'Mayangone', total: 245, cancelled: 14, noShow: 3, byUser: 9, byShop: 3, byAdmin: 2, bySystem: 0, online: 11, phone: 3, fee: 21000, cancelRate: 5.7, noShowRate: 1.3 },
    { name: 'Street Bites Cafe', name_mm: 'ကဖေးဆိုင်', area: 'Sanchaung', total: 302, cancelled: 15, noShow: 2, byUser: 9, byShop: 4, byAdmin: 2, bySystem: 0, online: 14, phone: 1, fee: 15000, cancelRate: 5.0, noShowRate: 0.7 }
  ];

  // --- Mock: Monthly trend data ---
  const monthlyTrendData = [
    { month: '2026-01', total: 4120, completed: 3810, cancelled: 220, noShow: 90 },
    { month: '2026-02', total: 4350, completed: 4020, cancelled: 235, noShow: 95 },
    { month: '2026-03', total: 4890, completed: 4510, cancelled: 270, noShow: 110 },
    { month: '2026-04', total: 5120, completed: 4720, cancelled: 290, noShow: 110 },
    { month: '2026-05', total: 5680, completed: 5240, cancelled: 320, noShow: 120 },
    { month: '2026-06', total: 6234, completed: 5785, cancelled: 358, noShow: 91 }
  ];

  // --- Mock: Pre-generated monthly report files (BAT-12 output) ---
  const monthlyReports = [
    { id: 'RPT-07', file: 'RPT-07_all-shops_2026-06.pdf',        period: '2026-06', format: 'PDF',   size: '1.2 MB', status: 'available', generatedAt: '2026-07-01 06:00 MMT' },
    { id: 'RPT-07', file: 'RPT-07_all-shops_2026-06.xlsx',       period: '2026-06', format: 'Excel', size: '480 KB', status: 'available', generatedAt: '2026-07-01 06:00 MMT' },
    { id: 'RPT-08', file: 'RPT-08_areas_2026-06.pdf',            period: '2026-06', format: 'PDF',   size: '950 KB', status: 'available', generatedAt: '2026-07-01 06:00 MMT' },
    { id: 'RPT-09', file: 'RPT-09_cancel-noshow_2026-06.xlsx',   period: '2026-06', format: 'Excel', size: '320 KB', status: 'available', generatedAt: '2026-07-01 06:00 MMT' },
    { id: 'RPT-07', file: 'RPT-07_all-shops_2026-05.pdf',        period: '2026-05', format: 'PDF',   size: '1.1 MB', status: 'available', generatedAt: '2026-06-01 06:00 MMT' },
    { id: 'RPT-07', file: 'RPT-07_all-shops_2026-05.xlsx',       period: '2026-05', format: 'Excel', size: '450 KB', status: 'available', generatedAt: '2026-06-01 06:00 MMT' },
    { id: 'RPT-08', file: 'RPT-08_areas_2026-05.pdf',            period: '2026-05', format: 'PDF',   size: '920 KB', status: 'available', generatedAt: '2026-06-01 06:00 MMT' },
    { id: 'RPT-09', file: 'RPT-09_cancel-noshow_2026-05.xlsx',   period: '2026-05', format: 'Excel', size: '310 KB', status: 'available', generatedAt: '2026-06-01 06:00 MMT' },
    { id: 'RPT-07', file: 'RPT-07_all-shops_2026-04.pdf',        period: '2026-04', format: 'PDF',   size: '1.0 MB', status: 'failed',    generatedAt: '2026-05-01 06:00 MMT' },
    { id: 'RPT-08', file: 'RPT-08_areas_2026-04.pdf',            period: '2026-04', format: 'PDF',   size: '—',      status: 'failed',    generatedAt: '2026-05-01 06:00 MMT' }
  ];

  // ---- State mutators ----
  function setView(v) { activeView = v; render(); }
  function setDisplayMode(m) { displayMode = m; render(); }
  function setShopPage(p) { shopPage = p; render(); }
  function setReportPage(p) { reportPage = p; render(); }
  function handleSearch(val) { searchQuery = val; shopPage = 1; reportPage = 1; render(); }
  function handleReportTypeFilter(val) { reportTypeFilter = val; reportPage = 1; render(); }
  function updateFilter(field, val) {
    if (field === 'month')  { targetMonth = val; shopPage = 1; }
    if (field === 'shop')   filterShop = val;
    if (field === 'area')   filterArea = val;
    if (field === 'genre')  filterGenre = val;
    if (field === 'status') filterStatus = val;
    if (field === 'source') filterSource = val;
    render();
  }

  // ---- Computed summary KPIs ----
  function computeKPIs() {
    const src = shopAggData;
    const total      = src.reduce((s, r) => s + r.total, 0);
    const confirmed  = src.reduce((s, r) => s + r.confirmed, 0);
    const completed  = src.reduce((s, r) => s + r.completed, 0);
    const cancelled  = src.reduce((s, r) => s + r.cancelled, 0);
    const noShow     = src.reduce((s, r) => s + r.noShow, 0);
    const confirmRate = total > 0 ? ((confirmed / total) * 100).toFixed(1) : '—';
    const cancelRate  = total > 0 ? ((cancelled / total) * 100).toFixed(1) : '—';
    const noShowRate  = confirmed > 0 ? ((noShow / confirmed) * 100).toFixed(1) : '—';
    return { total, confirmed, completed, cancelled, noShow, confirmRate, cancelRate, noShowRate };
  }

  // ---- Scoped Component Styles ----
  function buildScopedStyles() {
    return `
      <style id="ad04-scoped-styles">
        .ad04-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0;
          font-family: var(--font-sans, 'Inter', system-ui, -apple-system, sans-serif);
          color: var(--text-primary, #191c1d);
        }

        /* Glassmorphic Panel Base */
        .ad04-glass-card {
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(199, 197, 208, 0.7);
          border-top: 1px solid rgba(255, 255, 255, 0.9);
          border-left: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 12px;
          box-shadow: 0 4px 16px rgba(19, 21, 70, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        /* KPI Responsive Grid */
        .ad04-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 1024px) {
          .ad04-kpi-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
        }
        @media (max-width: 540px) {
          .ad04-kpi-grid {
            grid-template-columns: 1fr;
          }
        }

        .ad04-kpi-card {
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .ad04-kpi-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ad04-kpi-label {
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.05em;
          color: var(--text-secondary, #46464f);
          text-transform: uppercase;
          margin-bottom: 2px;
        }
        .ad04-kpi-value {
          font-size: 24px;
          font-weight: 700;
          font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
          font-variant-numeric: tabular-nums;
          line-height: 1.15;
        }

        /* Toolbar Styles */
        .ad04-toolbar {
          padding: 16px 20px;
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .ad04-toolbar-filters {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        .ad04-toolbar-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 12px;
          border-top: 1px solid rgba(199, 197, 208, 0.4);
        }
        .ad04-form-control {
          height: 38px;
          font-size: 13.5px;
          font-family: var(--font-sans, 'Inter', sans-serif);
          border-radius: 8px;
          border: 1px solid rgba(199, 197, 208, 0.8);
          padding: 6px 12px;
          background: #ffffff;
          color: #191c1d;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .ad04-form-control:focus {
          border-color: #0F1142;
          box-shadow: 0 0 0 3px rgba(15, 17, 66, 0.08);
        }

        /* View Mode & Tab Switchers */
        .ad04-pill-group {
          display: inline-flex;
          align-items: center;
          background: #f1f2f4;
          padding: 3px;
          border-radius: 9999px;
          border: 1px solid rgba(199, 197, 208, 0.8);
        }
        .ad04-pill-btn {
          height: 32px;
          padding: 0 14px;
          font-size: 12px;
          font-weight: 600;
          font-family: var(--font-sans, 'Inter', sans-serif);
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
          background: transparent;
          color: #46464f;
        }
        .ad04-pill-btn:hover {
          color: #0F1142;
        }
        .ad04-pill-btn.active {
          background: #0F1142;
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(15, 17, 66, 0.2);
        }

        /* Export Button Styles */
        .ad04-export-group {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #f1f2f4;
          padding: 3px 6px;
          border-radius: 10px;
          border: 1px solid rgba(199, 197, 208, 0.8);
        }
        .ad04-export-label {
          font-size: 11px;
          font-weight: 700;
          color: #46464f;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 0 4px;
        }
        .ad04-btn-export {
          font-size: 12px;
          font-weight: 600;
          height: 32px;
          padding: 0 12px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #ffffff;
          color: #0F1142;
          border: 1px solid rgba(199, 197, 208, 0.8);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .ad04-btn-export:hover {
          background: #f8f9fa;
          border-color: #0F1142;
          transform: translateY(-1px);
        }
        .ad04-btn-excel {
          background: #aaf457;
          color: #0F1142;
          font-weight: 700;
          border: 1px solid #95e23f;
          box-shadow: 0 2px 8px rgba(170, 244, 87, 0.35);
        }
        .ad04-btn-excel:hover {
          background: #9de848;
          transform: translateY(-1px);
          box-shadow: 0 3px 12px rgba(170, 244, 87, 0.45);
        }

        /* Nav Tabs Horizontal Scrollable Container */
        .ad04-nav-wrapper {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          padding-bottom: 4px;
          margin-bottom: 20px;
        }
        .ad04-nav-tabs {
          display: inline-flex;
          gap: 6px;
          background: #f1f2f4;
          border-radius: 9999px;
          padding: 4px;
          border: 1px solid rgba(199, 197, 208, 0.8);
          white-space: nowrap;
        }
        .ad04-nav-tab-btn {
          font-size: 13px;
          font-weight: 600;
          padding: 8px 18px;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
          background: transparent;
          color: #46464f;
        }
        .ad04-nav-tab-btn:hover {
          color: #0F1142;
        }
        .ad04-nav-tab-btn.active {
          background: #0F1142;
          color: #ffffff;
          box-shadow: 0 2px 8px rgba(15, 17, 66, 0.2);
        }

        /* Chart Grid Layouts */
        .ad04-charts-duo {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 860px) {
          .ad04-charts-duo {
            grid-template-columns: 1fr;
          }
        }

        /* Table Scroller & Cells */
        .ad04-table-card {
          margin-bottom: 20px;
          overflow: hidden;
        }
        .ad04-table-header {
          padding: 16px 20px;
          border-bottom: 1px solid rgba(199, 197, 208, 0.6);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          background: rgba(19, 21, 70, 0.02);
        }
        .ad04-table-wrapper {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .ad04-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13.5px;
        }
        .ad04-table th {
          padding: 12px 16px;
          font-size: 11.5px;
          font-weight: 700;
          color: #46464f;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          text-align: left;
          background: #f8f9fa;
          border-bottom: 1px solid rgba(199, 197, 208, 0.8);
          white-space: nowrap;
        }
        .ad04-table td {
          padding: 12px 16px;
          border-bottom: 1px solid #edeeef;
          vertical-align: middle;
        }
        .ad04-table tr:hover td {
          background: rgba(15, 17, 66, 0.02);
        }
        .ad04-table tr:nth-child(even) td {
          background: rgba(248, 249, 250, 0.7);
        }
        .ad04-num {
          font-variant-numeric: tabular-nums;
          text-align: right;
        }

        /* Print styles */
        @media print {
          .ad04-toolbar, .ad04-pill-group, .ad04-export-group, .ad04-nav-wrapper {
            display: none !important;
          }
        }
      </style>
    `;
  }

  // ---- KPI Summary Section (Glassmorphism 12px Radii) ----
  function buildKPISection(kpis, lang) {
    const tiles = [
      { label: lang === 'mm' ? 'စုစုပေါင်း ဘွတ်ကင်' : 'Total Bookings',     value: kpis.total.toLocaleString(),     icon: 'calendar',    colorVar: '#0F1142', bgVar: 'rgba(19,21,70,0.06)' },
      { label: lang === 'mm' ? 'အတည်ပြုနှုန်း'      : 'Confirmation Rate',   value: kpis.confirmRate + '%',           icon: 'check',       colorVar: '#2e7d32', bgVar: '#e8f5e9' },
      { label: lang === 'mm' ? 'ပယ်ဖျက်နှုန်း'      : 'Cancellation Rate',   value: kpis.cancelRate + '%',            icon: 'alertCircle', colorVar: '#c2410c', bgVar: '#fff7ed' },
      { label: lang === 'mm' ? 'မလာရောက်နှုန်း'     : 'No-Show Rate',        value: kpis.noShowRate + '%',            icon: 'x',           colorVar: '#ba1a1a', bgVar: '#ffdad6' }
    ];
    return `
      <div class="ad04-kpi-grid">
        ${tiles.map(t => `
          <div class="ad04-glass-card ad04-kpi-card">
            <div class="ad04-kpi-icon" style="background:${t.bgVar}; color:${t.colorVar};">
              ${getIcon(t.icon, 22)}
            </div>
            <div>
              <div class="ad04-kpi-label">${t.label}</div>
              <div class="ad04-kpi-value" style="color:${t.colorVar};">${t.value}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ---- Filter Toolbar with View Mode Switcher ----
  function buildFilterToolbar(lang) {
    const areas   = [...new Set(shopAggData.map(r => r.area))];
    const genres  = [...new Set(shopAggData.map(r => r.genre))];
    const statuses = ['confirmed', 'checked_in', 'completed', 'cancelled', 'no_show', 'pending'];
    const sources  = ['online', 'phone', 'walk_in'];

    return `
      <div class="ad04-glass-card ad04-toolbar">
        <!-- Row 1: Filter Selectors -->
        <div class="ad04-toolbar-filters">
          <input type="month" class="ad04-form-control" value="${targetMonth}"
            onchange="ScreenAD52.updateFilter('month', this.value)"
            style="min-width:145px;"
            title="${lang === 'mm' ? 'ပစ်မှတ်လ' : 'Target Month'}"
            aria-label="${lang === 'mm' ? 'ပစ်မှတ်လ' : 'Target Month'}">

          ${Components.customSelect({
            id: 'ad52-filter-area',
            value: filterArea,
            options: [
              { value: '', label: lang === 'mm' ? 'ဧရိယာအားလုံး' : 'All Areas' },
              ...areas.map(a => ({ value: a, label: a }))
            ],
            onChange: "ScreenAD52.updateFilter('area', value)"
          })}

          ${Components.customSelect({
            id: 'ad52-filter-genre',
            value: filterGenre,
            options: [
              { value: '', label: lang === 'mm' ? 'အမျိုးအစားအားလုံး' : 'All Cuisine Genres' },
              ...genres.map(g => ({ value: g, label: g }))
            ],
            onChange: "ScreenAD52.updateFilter('genre', value)"
          })}

          ${Components.customSelect({
            id: 'ad52-filter-status',
            value: filterStatus,
            options: [
              { value: '', label: lang === 'mm' ? 'အခြေအနေအားလုံး' : 'All Statuses' },
              ...statuses.map(s => ({ value: s, label: s }))
            ],
            onChange: "ScreenAD52.updateFilter('status', value)"
          })}

          ${Components.customSelect({
            id: 'ad52-filter-source',
            value: filterSource,
            options: [
              { value: '', label: lang === 'mm' ? 'ရင်းမြစ်အားလုံး' : 'All Sources' },
              ...sources.map(s => ({ value: s, label: s }))
            ],
            onChange: "ScreenAD52.updateFilter('source', value)"
          })}
        </div>

        <!-- Row 2: View Switcher & Export CTAs -->
        <div class="ad04-toolbar-actions">
          <!-- DISPLAY MODE TOGGLE SWITCHER -->
          <div class="ad04-pill-group">
            <button class="ad04-pill-btn ${displayMode === 'TABLE' ? 'active' : ''}"
              onclick="ScreenAD52.setDisplayMode('TABLE')" title="${lang === 'mm' ? 'ဇယား ကြည့်ရှုပုံစံ' : 'Table View'}">
              ${getIcon('list', 14)}
              ${lang === 'mm' ? 'ဇယား' : 'Table'}
            </button>
            <button class="ad04-pill-btn ${displayMode === 'CHART' ? 'active' : ''}"
              onclick="ScreenAD52.setDisplayMode('CHART')" title="${lang === 'mm' ? 'ဂရပ် Visual ကြည့်ရှုပုံစံ' : 'Visual Chart View'}">
              ${getIcon('barChart', 14)}
              ${lang === 'mm' ? 'ဂရပ်' : 'Charts'}
            </button>
            <button class="ad04-pill-btn ${displayMode === 'SPLIT' ? 'active' : ''}"
              onclick="ScreenAD52.setDisplayMode('SPLIT')" title="${lang === 'mm' ? 'ဂရပ် + ဇယား နှစ်မျိုးလုံး ပြသမှု' : 'Split View (Charts & Table)'}">
              ${getIcon('grid', 14)}
              ${lang === 'mm' ? 'နှစ်မျိုးလုံး' : 'Split'}
            </button>
          </div>

          <!-- EXPORT BUTTONS (Vibrant Lime Green Excel CTA with Deep Navy text & icon) -->
          <div class="ad04-export-group">
            <span class="ad04-export-label">
              ${lang === 'mm' ? 'ထုတ်ယူ:' : 'Export:'}
            </span>
            <button class="ad04-btn-export" onclick="ScreenAD52.triggerExport('CSV')" title="Export CSV">
              ${getIcon('download', 14)} CSV
            </button>
            <button class="ad04-btn-export" onclick="ScreenAD52.triggerExport('PDF')" title="Export PDF">
              ${getIcon('fileText', 14)} PDF
            </button>
            <button class="ad04-btn-export ad04-btn-excel" onclick="ScreenAD52.triggerExport('Excel')" title="Export Excel">
              ${getIcon('download', 14)} Excel
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ---- View Nav Tabs (Pill-shaped with horizontal scroll protection) ----
  function buildViewNav(lang) {
    const tabs = [
      { id: 'SHOP',    icon: 'store',       label: lang === 'mm' ? 'ဆိုင်အလိုက်'    : 'Per-Shop' },
      { id: 'AREA',    icon: 'mapPin',      label: lang === 'mm' ? 'ဧရိယာအလိုက်'   : 'Per-Area' },
      { id: 'CANCEL',  icon: 'alertCircle', label: lang === 'mm' ? 'ပယ်ဖျက်/မလာ' : 'Cancel/No-Show' },
      { id: 'REPORTS', icon: 'fileText',    label: lang === 'mm' ? 'ဖိုင်များ'      : 'Report Files' }
    ];
    return `
      <div class="ad04-nav-wrapper">
        <div class="ad04-nav-tabs">
          ${tabs.map(t => `
            <button class="ad04-nav-tab-btn ${activeView === t.id ? 'active' : ''}"
              onclick="ScreenAD52.setView('${t.id}')">
              ${getIcon(t.icon, 15)}
              ${t.label}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ============================================================
  // VISUAL CHARTS COMPONENTS (Glassmorphic Donut, Bar, Stacked, Trend)
  // ============================================================

  // 1. Donut Chart for Booking Status / Source Breakdown
  function buildStatusDonutChart(lang, kpis) {
    const total = kpis.total || 1;
    const completedPct = Math.round((kpis.completed / total) * 100);
    const cancelPct    = Math.round((kpis.cancelled / total) * 100);
    const noShowPct    = Math.round((kpis.noShow / total) * 100);

    const onlinePctTotal = Math.round((shopAggData.reduce((s, r) => s + (r.total * r.onlinePct/100), 0) / total) * 100);
    const phonePctTotal  = 100 - onlinePctTotal;

    return `
      <div class="ad04-charts-duo">
        
        <!-- Status Donut Card -->
        <div class="ad04-glass-card" style="padding:20px;">
          <div style="font-size:14px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:16px; display:flex; align-items:center; gap:8px;">
            <span style="color:#0F1142; display:inline-flex;">${getIcon('pieChart', 18)}</span>
            ${lang === 'mm' ? 'ဘွတ်ကင် အခြေအနေ ရာခိုင်နှုန်း (Status Breakdown)' : 'Booking Status Breakdown'}
          </div>

          <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap;">
            <div style="position:relative; width:130px; height:130px; flex-shrink:0; margin:0 auto;">
              <svg viewBox="0 0 36 36" style="width:100%; height:100%; transform:rotate(-90deg); border-radius:50%;">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#edeeef" stroke-width="4.5"></circle>
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2e7d32" stroke-width="4.5"
                  stroke-dasharray="${completedPct} ${100 - completedPct}" stroke-dashoffset="0"></circle>
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ed6c02" stroke-width="4.5"
                  stroke-dasharray="${cancelPct} ${100 - cancelPct}" stroke-dashoffset="-${completedPct}"></circle>
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ba1a1a" stroke-width="4.5"
                  stroke-dasharray="${noShowPct} ${100 - noShowPct}" stroke-dashoffset="-${completedPct + cancelPct}"></circle>
              </svg>
              <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); text-align:center;">
                <div style="font-size:16px; font-weight:700; color:#191c1d; font-family:var(--font-display, 'Outfit', sans-serif); font-variant-numeric:tabular-nums;">${kpis.total.toLocaleString()}</div>
                <div style="font-size:9.5px; color:#777680; text-transform:uppercase; font-weight:600;">${lang === 'mm' ? 'စုစုပေါင်း' : 'Total'}</div>
              </div>
            </div>

            <div style="flex:1; min-width:160px; font-size:12.5px; display:flex; flex-direction:column; gap:9px;">
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <span style="display:flex; align-items:center; gap:6px;">
                  <span style="width:10px; height:10px; border-radius:3px; background:#2e7d32; display:inline-block;"></span>
                  ${lang === 'mm' ? 'ပြီးစီး (Completed)' : 'Completed'}
                </span>
                <span style="font-weight:700; color:#2e7d32; font-variant-numeric:tabular-nums;">${kpis.completed.toLocaleString()} (${completedPct}%)</span>
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <span style="display:flex; align-items:center; gap:6px;">
                  <span style="width:10px; height:10px; border-radius:3px; background:#ed6c02; display:inline-block;"></span>
                  ${lang === 'mm' ? 'ပယ်ဖျက် (Cancelled)' : 'Cancelled'}
                </span>
                <span style="font-weight:700; color:#ed6c02; font-variant-numeric:tabular-nums;">${kpis.cancelled.toLocaleString()} (${cancelPct}%)</span>
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <span style="display:flex; align-items:center; gap:6px;">
                  <span style="width:10px; height:10px; border-radius:3px; background:#ba1a1a; display:inline-block;"></span>
                  ${lang === 'mm' ? 'မလာရောက် (No-Show)' : 'No-Show'}
                </span>
                <span style="font-weight:700; color:#ba1a1a; font-variant-numeric:tabular-nums;">${kpis.noShow.toLocaleString()} (${noShowPct}%)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Booking Channel Source Card -->
        <div class="ad04-glass-card" style="padding:20px;">
          <div style="font-size:14px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:16px; display:flex; align-items:center; gap:8px;">
            <span style="color:#0F1142; display:inline-flex;">${getIcon('globe', 18)}</span>
            ${lang === 'mm' ? 'ဘွတ်ကင် ရင်းမြစ် ခွဲဝေမှု (Source Channel)' : 'Booking Channel Share'}
          </div>

          <div style="display:flex; flex-direction:column; gap:16px;">
            <div>
              <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:5px;">
                <span style="font-weight:600; display:flex; align-items:center; gap:6px;">
                  ${getIcon('globe', 14)} Online Booking
                </span>
                <span style="font-weight:700; color:#0F1142; font-variant-numeric:tabular-nums;">${onlinePctTotal}%</span>
              </div>
              <div style="background:#edeeef; height:8px; border-radius:4px; overflow:hidden;">
                <div style="background:#0F1142; width:${onlinePctTotal}%; height:100%; border-radius:4px; transition:width 0.4s ease;"></div>
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:5px;">
                <span style="font-weight:600; display:flex; align-items:center; gap:6px;">
                  ${getIcon('phone', 14)} Phone / Walk-in
                </span>
                <span style="font-weight:700; color:#3d6a00; font-variant-numeric:tabular-nums;">${phonePctTotal}%</span>
              </div>
              <div style="background:#edeeef; height:8px; border-radius:4px; overflow:hidden;">
                <div style="background:#aaf457; width:${phonePctTotal}%; height:100%; border-radius:4px; transition:width 0.4s ease;"></div>
              </div>
            </div>

            <div style="font-size:11.5px; color:#46464f; background:rgba(15,17,66,0.03); padding:9px 12px; border-radius:8px; border:1px solid rgba(199,197,208,0.5); display:flex; align-items:center; gap:6px;">
              <span style="color:#0F1142; display:inline-flex;">${Components.icon('info', 14)}</span>
              <span>${lang === 'mm' ? 'အွန်လိုင်းဘွတ်ကင်များသည် စနစ်တစ်ခုလုံး၏ ၈၀% ကျော်ကို လွှမ်းမိုးထားပါသည်။' : 'Online bookings represent over 80% of total platform volume.'}</span>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  // 2. Horizontal Bar Chart for Per-Area Comparison (RPT-08 Visual)
  function buildAreaBarChart(lang) {
    const maxVal = Math.max(...areaAggData.map(a => a.total));
    return `
      <div class="ad04-glass-card" style="padding:20px; margin-bottom:20px;">
        <div style="font-size:14px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:16px; display:flex; align-items:center; justify-content:space-between;">
          <span style="display:flex; align-items:center; gap:8px;">
            <span style="color:#0F1142; display:inline-flex;">${getIcon('mapPin', 18)}</span>
            ${lang === 'mm' ? 'ဧရိယာအလိုက် ဘွတ်ကင် ယှဉ်ပြ ဂရပ် (Per-Area Booking Volume Chart)' : 'Per-Area Booking Volume Comparison'}
          </span>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          ${areaAggData.map(a => {
            const barWidth = Math.round((a.total / maxVal) * 100);
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
                  <span style="font-weight:600; color:#191c1d; min-width:120px;">${lang === 'mm' ? a.name_mm : a.name} <span style="font-size:10.5px; color:#777680;">(${a.shopCount} ${lang === 'mm' ? 'ဆိုင်' : 'shops'})</span></span>
                  <span style="font-weight:700; color:#0F1142; font-variant-numeric:tabular-nums;">${a.total.toLocaleString()} ${lang === 'mm' ? 'ခု' : 'bookings'} (${a.confirmRate}% conf.)</span>
                </div>
                <div style="background:#edeeef; height:10px; border-radius:5px; overflow:hidden;">
                  <div style="background:#0F1142; width:${barWidth}%; height:100%; border-radius:5px; transition:width 0.4s ease;"></div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  // 3. Stacked Bar Chart for Cancel/No-Show Analysis (RPT-09 Visual)
  function buildCancelStackedChart(lang) {
    return `
      <div class="ad04-glass-card" style="padding:20px; margin-bottom:20px;">
        <div style="font-size:14px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:16px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <span style="display:flex; align-items:center; gap:8px;">
            <span style="color:#ed6c02; display:inline-flex;">${getIcon('alertCircle', 18)}</span>
            ${lang === 'mm' ? 'ပယ်ဖျက်သူ အမျိုးအစား ခွဲခြားပြသမှု ဂရပ် (Cancellation Source Breakdown)' : 'Cancellation Source Breakdown by Shop'}
          </span>
          <div style="display:flex; gap:12px; font-size:11.5px; color:#777680; font-weight:600;">
            <span style="display:flex; align-items:center; gap:4px;"><span style="width:9px; height:9px; background:#2563eb; border-radius:2px;"></span> User</span>
            <span style="display:flex; align-items:center; gap:4px;"><span style="width:9px; height:9px; background:#d97706; border-radius:2px;"></span> Shop</span>
            <span style="display:flex; align-items:center; gap:4px;"><span style="width:9px; height:9px; background:#dc2626; border-radius:2px;"></span> Admin</span>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          ${cancelData.map(c => {
            const totCancel = c.cancelled || 1;
            const uPct = Math.round((c.byUser / totCancel) * 100);
            const sPct = Math.round((c.byShop / totCancel) * 100);
            const aPct = Math.round((c.byAdmin / totCancel) * 100);
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
                  <span style="font-weight:600; color:#191c1d;">${lang === 'mm' ? c.name_mm : c.name}</span>
                  <span style="font-size:11.5px; font-weight:700; color:#ed6c02; font-variant-numeric:tabular-nums;">${c.cancelled} ${lang === 'mm' ? 'ကြိမ် ပယ်ဖျက်' : 'cancelled'} (No-Show: ${c.noShowRate}%)</span>
                </div>
                <div style="display:flex; height:12px; border-radius:6px; overflow:hidden; background:#edeeef;">
                  <div style="width:${uPct}%; background:#2563eb;" title="User: ${c.byUser}"></div>
                  <div style="width:${sPct}%; background:#d97706;" title="Shop: ${c.byShop}"></div>
                  <div style="width:${aPct}%; background:#dc2626;" title="Admin: ${c.byAdmin}"></div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  // 4. Monthly Trend Chart Component
  function buildMonthlyTrendChart(lang) {
    const maxVol = Math.max(...monthlyTrendData.map(d => d.total));
    return `
      <div class="ad04-glass-card" style="padding:20px; margin-bottom:20px;">
        <div style="font-size:14px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:16px; display:flex; align-items:center; justify-content:space-between;">
          <span style="display:flex; align-items:center; gap:8px;">
            <span style="color:#0F1142; display:inline-flex;">${getIcon('barChart', 18)}</span>
            ${lang === 'mm' ? '၆ လပတ် ဘွတ်ကင် တိုးတက်မှု အလားအလာ (6-Month Booking Volume Trend)' : '6-Month Platform Booking Volume Trend'}
          </span>
          <span style="font-size:11.5px; color:#777680; font-family:monospace; font-weight:600;">2026-01 ~ 2026-06</span>
        </div>

        <div style="display:flex; align-items:flex-end; gap:16px; height:140px; padding-top:15px; border-bottom:1px solid rgba(199,197,208,0.7);">
          ${monthlyTrendData.map(d => {
            const heightPct = Math.round((d.total / maxVol) * 100);
            return `
              <div style="flex:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end;">
                <div style="font-size:10.5px; font-weight:700; color:#0F1142; margin-bottom:4px; font-family:var(--font-display, 'Outfit', sans-serif); font-variant-numeric:tabular-nums;">${d.total.toLocaleString()}</div>
                <div style="width:100%; max-width:38px; height:${heightPct}%; background:#0F1142; border-radius:4px 4px 0 0; transition:height 0.4s ease;"></div>
                <div style="font-size:10.5px; color:#777680; margin-top:6px; font-family:monospace;">${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(d.month.split('-')[1])-1] || d.month}</div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ---- RPT-07: Per-Shop Aggregation Table ----
  function buildShopTable(lang) {
    let rows = shopAggData.slice();
    if (filterArea)  rows = rows.filter(r => r.area  === filterArea);
    if (filterGenre) rows = rows.filter(r => r.genre === filterGenre);
    if (searchQuery) rows = rows.filter(r => (lang === 'mm' ? r.name_mm : r.name).toLowerCase().includes(searchQuery.toLowerCase()) || r.area.toLowerCase().includes(searchQuery.toLowerCase()));

    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (shopPage > totalPages) shopPage = totalPages;
    const start = (shopPage - 1) * PAGE_SIZE;
    const paged = rows.slice(start, start + PAGE_SIZE);

    const cols = [
      lang === 'mm' ? 'ဆိုင်အမည်'           : 'Shop Name',
      lang === 'mm' ? 'ဧရိယာ'               : 'Area',
      lang === 'mm' ? 'အမျိုးအစား'           : 'Cuisine',
      lang === 'mm' ? 'ဘွတ်ကင်စုစုပေါင်း'   : 'Total',
      lang === 'mm' ? 'အတည်ပြုပြီး'          : 'Confirmed',
      lang === 'mm' ? 'ပြီးစီး'              : 'Completed',
      lang === 'mm' ? 'ပယ်ဖျက်'             : 'Cancelled',
      lang === 'mm' ? 'မလာရောက်'             : 'No-Show',
      lang === 'mm' ? 'ဧည့်သည်'              : 'Guests',
      lang === 'mm' ? 'အတည်ပြုနှုန်း'        : 'Conf. Rate',
      lang === 'mm' ? 'လာရောက်နှုန်း'        : 'Visit Rate',
      lang === 'mm' ? 'Online / Phone'      : 'Online / Phone'
    ];

    const rowsHtml = paged.length === 0
      ? `<tr><td colspan="${cols.length}" style="padding:32px; text-align:center; color:#777680; font-size:14px;">${lang === 'mm' ? 'ဆိုင်အချက်အလက် မတွေ့ပါ' : 'No shop data found for the selected filters.'}</td></tr>`
      : paged.map((r, idx) => {
          const confRate = r.total > 0 ? ((r.confirmed / r.total) * 100).toFixed(1) : '—';
          const visitRate = r.confirmed > 0 ? ((r.completed / r.confirmed) * 100).toFixed(1) : '—';
          const avgGuests = r.total > 0 ? (r.guests / r.total).toFixed(1) : '—';
          return `
            <tr>
              <td style="font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#0F1142; white-space:nowrap;">${lang === 'mm' ? r.name_mm : r.name}</td>
              <td style="color:#46464f;">${lang === 'mm' ? r.area_mm : r.area}</td>
              <td>${r.genre}</td>
              <td class="ad04-num" style="font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); font-size:14px;">${r.total.toLocaleString()}</td>
              <td class="ad04-num">${r.confirmed.toLocaleString()}</td>
              <td class="ad04-num">${r.completed.toLocaleString()}</td>
              <td class="ad04-num" style="color:#ed6c02; font-weight:600;">${r.cancelled}</td>
              <td class="ad04-num" style="color:#ba1a1a; font-weight:600;">${r.noShow}</td>
              <td class="ad04-num">${r.guests.toLocaleString()} <span style="color:#777680; font-size:10.5px;">(avg ${avgGuests})</span></td>
              <td class="ad04-num" style="color:#2e7d32; font-weight:700;">${confRate}%</td>
              <td class="ad04-num">${visitRate}%</td>
              <td class="ad04-num" style="font-size:11.5px; font-family:monospace; color:#46464f;">${r.onlinePct}% / ${r.phonePct}%</td>
            </tr>`;
        }).join('');

    return buildDataTable({
      title: lang === 'mm' ? 'ဆိုင်အလိုက် လစဉ် ဘွတ်ကင် အကျဉ်းချုပ်' : 'Per-Shop Monthly Booking Summary',
      subtitle: lang === 'mm' ? `${targetMonth} · ${total} ဆိုင်` : `${targetMonth} · ${total} shops`,
      cols, rowsHtml, total, page: shopPage, totalPages,
      pageHandler: 'ScreenAD52.setShopPage', lang,
      searchPlaceholder: lang === 'mm' ? 'ဆိုင်အမည် ရှာဖွေရန်...' : 'Search by shop name...',
      minWidth: '1100px'
    });
  }

  // ---- RPT-08: Per-Area Cross-Tab ----
  function buildAreaTable(lang) {
    const maxTotal = Math.max(...areaAggData.map(a => a.total));
    const cols = [
      lang === 'mm' ? 'ဧရိယာ'           : 'Area',
      lang === 'mm' ? 'တိုင်းဒေသ'        : 'Region',
      lang === 'mm' ? 'အဓိကအမျိုးအစား'  : 'Lead Cuisine',
      lang === 'mm' ? 'ဆိုင်'            : 'Shops',
      lang === 'mm' ? 'ဘွတ်ကင်'          : 'Bookings',
      lang === 'mm' ? 'ဧည့်သည်'           : 'Guests',
      lang === 'mm' ? 'အတည်ပြုနှုန်း'    : 'Conf. Rate',
      lang === 'mm' ? 'ဘွတ်ကင်ခွဲဝေမှု'  : 'Share %',
      lang === 'mm' ? 'ထိပ်တန်းဆိုင်များ' : 'Top Shops'
    ];

    const totalBookings = areaAggData.reduce((s, a) => s + a.total, 0);

    const rowsHtml = areaAggData.map((a, idx) => {
      const barPct = Math.round((a.total / maxTotal) * 100);
      const share  = ((a.total / totalBookings) * 100).toFixed(1);
      return `
        <tr>
          <td style="font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#0F1142; white-space:nowrap;">${lang === 'mm' ? a.name_mm : a.name}</td>
          <td style="color:#46464f;">${a.region}</td>
          <td>${a.genre}</td>
          <td style="text-align:center;">${a.shopCount}</td>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <div style="flex:1; height:6px; background:#edeeef; border-radius:3px; overflow:hidden; min-width:40px;">
                <div style="background:#0F1142; width:${barPct}%; height:100%; border-radius:3px;"></div>
              </div>
              <span style="font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); font-size:13.5px; font-variant-numeric:tabular-nums;">${a.total.toLocaleString()}</span>
            </div>
          </td>
          <td class="ad04-num">${a.guests.toLocaleString()}</td>
          <td class="ad04-num" style="color:#2e7d32; font-weight:700;">${a.confirmRate}%</td>
          <td class="ad04-num">${share}%</td>
          <td style="font-size:12px; color:#46464f;">${a.topShops}</td>
        </tr>`;
    }).join('');

    return buildDataTable({
      title: lang === 'mm' ? 'ဧရိယာအလိုက် ဘွတ်ကင် ရလဒ်များ' : 'Per-Area Cross-Tabulation',
      subtitle: lang === 'mm' ? `${targetMonth} · ${areaAggData.length} ဧရိယာ` : `${targetMonth} · ${areaAggData.length} areas`,
      cols, rowsHtml, total: areaAggData.length, page: 1, totalPages: 1,
      pageHandler: null, lang, minWidth: '950px'
    });
  }

  // ---- RPT-09: Cancel / No-Show Breakdown ----
  function buildCancelTable(lang) {
    const cols = [
      lang === 'mm' ? 'ဆိုင်အမည်'           : 'Shop Name',
      lang === 'mm' ? 'ဧရိယာ'               : 'Area',
      lang === 'mm' ? 'ဘွတ်ကင်'          : 'Bookings',
      lang === 'mm' ? 'ပယ်ဖျက်'             : 'Cancelled',
      lang === 'mm' ? 'မလာရောက်'             : 'No-Show',
      lang === 'mm' ? 'ပယ်ဖျက်နှုန်း'        : 'Cancel %',
      lang === 'mm' ? 'မလာရောက်နှုန်း'       : 'No-Show %',
      lang === 'mm' ? 'User / Shop / Admin' : 'User / Shop / Admin',
      lang === 'mm' ? 'ပယ်ဖျက်ခ'             : 'Cancel Fee (MMK)'
    ];

    const rowsHtml = cancelData.map((c, idx) => `
      <tr>
        <td style="font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#0F1142;">${lang === 'mm' ? c.name_mm : c.name}</td>
        <td style="color:#46464f;">${c.area}</td>
        <td class="ad04-num">${c.total}</td>
        <td class="ad04-num" style="color:#ed6c02; font-weight:700;">${c.cancelled}</td>
        <td class="ad04-num" style="color:#ba1a1a; font-weight:700;">${c.noShow}</td>
        <td class="ad04-num" style="color:#ed6c02; font-weight:700;">${c.cancelRate}%</td>
        <td class="ad04-num" style="color:#ba1a1a; font-weight:700;">${c.noShowRate}%</td>
        <td style="font-size:11.5px; font-family:monospace; color:#46464f;">
          <span style="color:#2563eb; font-weight:600;">${c.byUser}u</span> / <span style="color:#d97706; font-weight:600;">${c.byShop}s</span> / <span style="color:#dc2626; font-weight:600;">${c.byAdmin}a</span>
        </td>
        <td class="ad04-num" style="font-family:var(--font-display, 'Outfit', sans-serif); font-weight:700; color:#191c1d;">${c.fee > 0 ? c.fee.toLocaleString() + ' K' : '—'}</td>
      </tr>
    `).join('');

    return buildDataTable({
      title: lang === 'mm' ? 'ပယ်ဖျက်ခြင်းနှင့် မလာရောက်မှု ဆန်းစစ်ခြင်း' : 'Cancellation & No-Show Analysis',
      subtitle: lang === 'mm' ? `${targetMonth} · ${cancelData.length} ဆိုင်` : `${targetMonth} · ${cancelData.length} shops analyzed`,
      cols, rowsHtml, total: cancelData.length, page: 1, totalPages: 1,
      pageHandler: null, lang, minWidth: '950px'
    });
  }

  // ---- BAT-12: Report Files List Panel ----
  function buildReportsPanel(lang, isAdmin) {
    let list = monthlyReports.slice();
    if (reportTypeFilter !== 'all') {
      list = list.filter(r => r.id === reportTypeFilter);
    }
    if (searchQuery) {
      list = list.filter(r => r.file.toLowerCase().includes(searchQuery.toLowerCase()) || r.period.includes(searchQuery));
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (reportPage > totalPages) reportPage = totalPages;
    const start = (reportPage - 1) * PAGE_SIZE;
    const paged = list.slice(start, start + PAGE_SIZE);

    const cols = [
      lang === 'mm' ? 'အစီရင်ခံစာ ID'       : 'Report ID',
      lang === 'mm' ? 'ဖိုင်အမည်'          : 'File Name',
      lang === 'mm' ? 'ကာလ'                : 'Period',
      lang === 'mm' ? 'Format'             : 'Format',
      lang === 'mm' ? 'Size'               : 'Size',
      lang === 'mm' ? 'အခြေအနေ'           : 'Status',
      lang === 'mm' ? 'ထုတ်လုပ်ချိန်'      : 'Generated At',
      lang === 'mm' ? 'လုပ်ဆောင်ချက်'     : 'Action'
    ];

    const rowsHtml = paged.length === 0
      ? `<tr><td colspan="${cols.length}" style="padding:32px; text-align:center; color:#777680; font-size:14px;">${lang === 'mm' ? 'ဖိုင်များ မတွေ့ပါ' : 'No report files found.'}</td></tr>`
      : paged.map((r, idx) => `
          <tr>
            <td style="font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#0F1142;">${r.id}</td>
            <td style="font-family:monospace; font-size:12px; color:#191c1d;">${r.file}</td>
            <td>${r.period}</td>
            <td>
              <span style="padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:700; ${r.format === 'PDF' ? 'background:#ffdad6; color:#93000a;' : 'background:#dcfce7; color:#15803d;'}">${r.format}</span>
            </td>
            <td style="font-size:12px; color:#777680; font-family:monospace;">${r.size}</td>
            <td>
              ${r.status === 'available'
                ? `<span style="background:#e8f5e9; color:#2e7d32; border:1px solid #c8e6c9; padding:3px 10px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px;">${getIcon('check', 11)} Available</span>`
                : `<span style="background:#ffdad6; color:#93000a; border:1px solid #fca5a5; padding:3px 10px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px;">${getIcon('x', 11)} Failed</span>`}
            </td>
            <td style="font-size:12px; color:#777680;">${r.generatedAt}</td>
            <td>
              ${r.status === 'available'
                ? `<button class="ad04-btn-export" style="background:#0F1142; color:#ffffff; border:none; padding:4px 12px; font-size:12px;" onclick="ScreenAD52.openDownloadModal('${r.file}')">${getIcon('download', 12)} ${lang === 'mm' ? 'ဒေါင်းလုဒ်' : 'Download'}</button>`
                : (isAdmin
                    ? `<button class="ad04-btn-export" style="padding:4px 12px; font-size:12px;" onclick="ScreenAD52.regenerateReport('${r.period}')">${getIcon('refresh', 12)} Re-run Batch</button>`
                    : `<span style="font-size:11px; color:#777680;">Restricted</span>`)}
            </td>
          </tr>
        `).join('');

    const filterExtra = Components.customSelect({
      id: 'ad52-report-type-filter',
      value: reportTypeFilter || 'all',
      size: 'sm',
      options: [
        { value: 'all', label: lang === 'mm' ? 'အစီရင်ခံစာ အမျိုးအစား အားလုံး' : 'All Report Types' },
        { value: 'RPT-07', label: lang === 'mm' ? 'ဆိုင်အလိုက် အစီရင်ခံစာ' : 'Per-Shop Report' },
        { value: 'RPT-08', label: lang === 'mm' ? 'ဧရိယာအလိုက် အစီရင်ခံစာ' : 'Per-Area Report' },
        { value: 'RPT-09', label: lang === 'mm' ? 'ပယ်ဖျက်မှု အစီရင်ခံစာ' : 'Cancel/No-Show Report' }
      ],
      onChange: 'ScreenAD52.handleReportTypeFilter(value)'
    });

    return buildDataTable({
      title: lang === 'mm' ? 'လစဉ် ထုတ်လုပ်ထားသော အစီရင်ခံစာ ဖိုင်များ' : 'Pre-Generated Monthly Report Archive',
      subtitle: lang === 'mm' ? 'လစဉ် ၁ ရက်နေ့ 06:00 MMT တွင် အလိုအလျောက် ထုတ်လုပ်ပါသည် · ၃ နှစ် ထိန်းသိမ်းပါသည်' : 'Automatically generated on 1st of month at 06:00 MMT · Retained for 3 years',
      cols, rowsHtml, total, page: reportPage, totalPages,
      pageHandler: 'ScreenAD52.setReportPage', lang,
      searchPlaceholder: lang === 'mm' ? 'ဖိုင်အမည် သို့မဟုတ် ကာလ ရှာဖွေရန်...' : 'Search file name or period...',
      filterExtra, minWidth: '950px'
    });
  }

  // ---- Generic Table Builder ----
  function buildDataTable(opts) {
    const { title, subtitle, cols, rowsHtml, total, page, totalPages, pageHandler, lang, searchPlaceholder, filterExtra, minWidth } = opts;
    return `
      <div class="ad04-glass-card ad04-table-card">
        <div class="ad04-table-header">
          <div>
            <div style="font-size:16px; font-weight:700; color:#191c1d; font-family:var(--font-display, 'Outfit', sans-serif);">${title}</div>
            <div style="font-size:12px; color:#46464f; margin-top:2px;">${subtitle}</div>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            ${filterExtra || ''}
            ${searchPlaceholder ? `
              <div style="position:relative;">
                <span style="position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#777680; display:flex;">${getIcon('search', 14)}</span>
                <input type="text" placeholder="${searchPlaceholder}" value="${searchQuery}"
                  oninput="ScreenAD52.handleSearch(this.value)"
                  class="ad04-form-control"
                  style="height:34px; font-size:13px; padding-left:32px; width:210px;"
                  aria-label="${searchPlaceholder}">
              </div>` : ''}
          </div>
        </div>

        <div class="ad04-table-wrapper">
          <table class="ad04-table" style="min-width:${minWidth || '800px'};">
            <thead>
              <tr>
                ${cols.map(c => `<th>${c}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        ${pageHandler && totalPages > 1 ? `
          <div style="padding:12px 20px; border-top:1px solid rgba(199,197,208,0.7); display:flex; align-items:center; justify-content:space-between; background:#f8f9fa; flex-wrap:wrap; gap:8px;">
            <span style="font-size:12px; color:#46464f;">
              ${lang === 'mm' ? `စုစုပေါင်း ${total} ခုတွင် ${page}/${totalPages} စာမျက်နှာ` : `Page ${page} of ${totalPages} (${total} total records)`}
            </span>
            <div style="display:flex; gap:6px;">
              <button class="ad04-btn-export" style="height:30px; padding:0 10px; font-size:12px; ${page <= 1 ? 'opacity:0.5; pointer-events:none;' : ''}" onclick="${pageHandler}(${page - 1})">
                ${lang === 'mm' ? '◀ ရှေ့သို့' : '◀ Prev'}
              </button>
              <button class="ad04-btn-export" style="height:30px; padding:0 10px; font-size:12px; ${page >= totalPages ? 'opacity:0.5; pointer-events:none;' : ''}" onclick="${pageHandler}(${page + 1})">
                ${lang === 'mm' ? 'နောက်သို့ ▶' : 'Next ▶'}
              </button>
            </div>
          </div>` : ''}

      </div>`;
  }

  // ---- Export progress overlay ----
  function buildExportOverlay(lang) {
    if (!isExporting) return '';
    return `
      <div class="ad04-glass-card" style="padding:20px; margin-bottom:20px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="color:#0F1142; display:flex;">${getIcon('refresh', 18)}</span>
            <span style="font-weight:600; color:#191c1d; font-size:14px;">
              ${lang === 'mm' ? 'နောက်ကွယ်မှ ထုတ်ယူမှု လုပ်ဆောင်နေပါသည်...' : 'Asynchronous export in progress...'}
            </span>
          </div>
          <span style="font-size:14px; font-weight:700; color:#0F1142; font-family:var(--font-display, 'Outfit', sans-serif); font-variant-numeric:tabular-nums;">${exportProgress}%</span>
        </div>
        <div style="background:#edeeef; height:6px; border-radius:3px; overflow:hidden;">
          <div style="background:#0F1142; width:${exportProgress}%; height:100%; transition:width 0.3s ease; border-radius:3px;"></div>
        </div>
        <p style="font-size:12px; color:#46464f; margin-top:8px;">${exportMessage}</p>
      </div>`;
  }

  // ---- Download / preview modal (Glassmorphism & AD-18 standard) ----
  function buildDownloadModal(lang) {
    if (!isDownloadModalOpen || !downloadModalData) return '';
    const d = downloadModalData;
    const rpt = monthlyReports.find(r => r.file === d.file) || d;

    const kpis = computeKPIs();
    const sampleRows = shopAggData.slice(0, 5).map(r => {
      const cr = r.total > 0 ? ((r.confirmed / r.total) * 100).toFixed(1) : '—';
      return `<tr style="border-bottom:1px solid #edeeef;">
        <td style="padding:6px 8px; font-weight:600; font-size:11px;">${r.name}</td>
        <td style="padding:6px 8px; font-size:11px;">${r.area}</td>
        <td style="padding:6px 8px; text-align:right; font-size:11px; font-weight:700; font-variant-numeric:tabular-nums;">${r.total.toLocaleString()}</td>
        <td style="padding:6px 8px; text-align:right; font-size:11px; color:#2e7d32; font-weight:700; font-variant-numeric:tabular-nums;">${cr}%</td>
        <td style="padding:6px 8px; text-align:right; font-size:11px; color:#ed6c02; font-variant-numeric:tabular-nums;">${r.cancelled}</td>
        <td style="padding:6px 8px; text-align:right; font-size:11px; color:#ba1a1a; font-variant-numeric:tabular-nums;">${r.noShow}</td>
      </tr>`;
    }).join('');

    return `
      <div style="position:fixed; inset:0; z-index:9000; display:flex; align-items:center; justify-content:center; background:rgba(19,21,70,0.45); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); padding:16px;" onclick="if(event.target===this) ScreenAD52.closeDownloadModal()">
        <div class="ad04-glass-card" style="background:#ffffff; max-width:820px; width:100%; max-height:90vh; overflow:auto;">

          <div style="padding:20px 24px; border-bottom:1px solid rgba(199,197,208,0.7); display:flex; align-items:center; justify-content:space-between; background:#ffffff;">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="color:#0F1142; display:flex;">${getIcon('fileText', 22)}</span>
              <div>
                <h3 style="font-weight:700; font-size:18px; font-family:var(--font-display, 'Outfit', sans-serif); margin:0; color:#191c1d;">
                  ${lang === 'mm' ? 'အစီရင်ခံစာ ကြည့်ရှုရန်နှင့် ဒေါင်းလုဒ်လုပ်ရန်' : 'Report Preview & Download'} — ${d.id}
                </h3>
                <div style="font-size:12px; color:#777680; margin-top:2px; font-family:monospace;">${d.file}</div>
              </div>
            </div>
            <button style="border:none; background:none; cursor:pointer; display:inline-flex; align-items:center; color:#46464f; padding:4px;" onclick="ScreenAD52.closeDownloadModal()" aria-label="Close modal">
              ${getIcon('x', 20)}
            </button>
          </div>

          <div style="padding:24px;">

            <div id="ad04-printable-area" style="padding:24px; border:1px solid #c7c5d0; background:#ffffff; font-size:12px; line-height:1.6; color:#191c1d; border-radius:12px;">

              <div style="text-align:center; margin-bottom:20px; padding-bottom:14px; border-bottom:2px solid #191c1d;">
                <div style="font-size:10px; font-weight:700; letter-spacing:0.12em; color:#46464f; text-transform:uppercase; margin-bottom:4px;">EzBookNow Platform</div>
                <h2 style="margin:0; font-size:18px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; letter-spacing:0.02em;">SYSTEM AGGREGATED REPORT</h2>
                <div style="font-size:12px; color:#46464f; margin-top:6px;">
                  Report ID: <strong>${d.id}</strong> &nbsp;|&nbsp; Format: <strong>${d.format || rpt.format}</strong> &nbsp;|&nbsp; Period: <strong>${d.period}</strong>
                </div>
                <div style="font-size:11px; color:#777680; margin-top:3px;">
                  Generated: ${rpt.generatedAt || new Date().toLocaleString()} &nbsp;|&nbsp; Retention: 3 years (PDPA §17)
                </div>
              </div>

              <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px;">
                ${[
                  ['Total Bookings',    kpis.total.toLocaleString(),    '#191c1d'],
                  ['Confirmation Rate', kpis.confirmRate + '%',          '#2e7d32'],
                  ['Cancellation Rate', kpis.cancelRate + '%',           '#ed6c02'],
                  ['No-Show Rate',      kpis.noShowRate + '%',           '#ba1a1a']
                ].map(([label, val, color]) => `
                  <div style="border:1px solid #c7c5d0; border-radius:8px; padding:12px; background:#f8f9fa;">
                    <div style="font-size:10px; font-weight:600; color:#46464f; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:4px;">${label}</div>
                    <div style="font-size:18px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:${color}; font-variant-numeric:tabular-nums;">${val}</div>
                  </div>`).join('')}
              </div>

              <div style="font-size:12px; font-weight:700; font-family:var(--font-display, 'Outfit', sans-serif); color:#191c1d; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.06em;">Per-Shop Summary (Top 5)</div>
              <table style="width:100%; border-collapse:collapse; font-size:11px; margin-bottom:16px;">
                <thead>
                  <tr style="background:#f8f9fa; border-bottom:1.5px solid #191c1d;">
                    <th style="padding:8px; text-align:left;">Shop Name</th>
                    <th style="padding:8px; text-align:left;">Area</th>
                    <th style="padding:8px; text-align:right;">Total</th>
                    <th style="padding:8px; text-align:right;">Conf. Rate</th>
                    <th style="padding:8px; text-align:right;">Cancelled</th>
                    <th style="padding:8px; text-align:right;">No-Show</th>
                  </tr>
                </thead>
                <tbody>${sampleRows}</tbody>
              </table>

              <div style="padding:12px 16px; background:#fefec8; border:1px solid #fde68a; border-radius:8px; font-size:11px; color:#713f12; line-height:1.5;">
                <strong>PDPA &amp; Audit Compliance:</strong>
                ${lang === 'mm'
                  ? 'ဤအစီရင်ခံစာ ဒေါင်းလုဒ်လုပ်မှုကို operation_logs တွင် မှတ်တမ်းတင်ထားမည်ဖြစ်ပါသည် (၃ နှစ်သိမ်းဆည်းမှု)။ PII ဒေတာများ (guest_name, guest_phone) ကို mask လုပ်ပြီးဖြစ်သည်။'
                  : 'This download action is logged in operation_logs (3-year retention). PII fields (guest_name, guest_phone) are masked in compliance with PDPA.'}
              </div>

            </div>
          </div>

          <div style="padding:16px 24px; border-top:1px solid rgba(199,197,208,0.7); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; background:#ffffff;">
            <div style="font-size:12px; color:#777680; font-family:monospace;">${d.file} (${rpt.size || '—'})</div>
            <div style="display:flex; gap:10px;">
              <button class="ad04-btn-export" onclick="window.print()">
                ${getIcon('fileText', 14)}
                ${lang === 'mm' ? 'ပရင့်ထုတ်ရန်' : 'Print'}
              </button>
              <button class="ad04-btn-export ad04-btn-excel" onclick="ScreenAD52.confirmDownload()">
                ${getIcon('download', 14)}
                ${lang === 'mm' ? 'ဒေါင်းလုဒ်' : 'Download'} (${d.format || rpt.format})
              </button>
              <button class="ad04-btn-export" onclick="ScreenAD52.closeDownloadModal()">
                ${lang === 'mm' ? 'ပိတ်ရန်' : 'Close'}
              </button>
            </div>
          </div>

        </div>
      </div>`;
  }

  // ---- Main render ----
  function render() {
    const lang  = I18n.getLang();
    const auth  = Router.getAuth();
    const isAdmin = auth && auth.role === 'super_admin';
    const kpis  = computeKPIs();

    // Render active view charts or tables based on displayMode
    let activeContent = '';

    if (activeView === 'SHOP') {
      const showCharts = displayMode === 'CHART' || displayMode === 'SPLIT';
      const showTable  = displayMode === 'TABLE' || displayMode === 'SPLIT';
      activeContent = `
        ${showCharts ? buildStatusDonutChart(lang, kpis) : ''}
        ${showTable ? buildShopTable(lang) : ''}
      `;
    } else if (activeView === 'AREA') {
      const showCharts = displayMode === 'CHART' || displayMode === 'SPLIT';
      const showTable  = displayMode === 'TABLE' || displayMode === 'SPLIT';
      activeContent = `
        ${showCharts ? buildAreaBarChart(lang) : ''}
        ${showTable ? buildAreaTable(lang) : ''}
      `;
    } else if (activeView === 'CANCEL') {
      const showCharts = displayMode === 'CHART' || displayMode === 'SPLIT';
      const showTable  = displayMode === 'TABLE' || displayMode === 'SPLIT';
      activeContent = `
        ${showCharts ? buildCancelStackedChart(lang) : ''}
        ${showTable ? buildCancelTable(lang) : ''}
      `;
    } else if (activeView === 'REPORTS') {
      const showCharts = displayMode === 'CHART' || displayMode === 'SPLIT';
      const showTable  = displayMode === 'TABLE' || displayMode === 'SPLIT';
      activeContent = `
        ${showCharts ? buildMonthlyTrendChart(lang) : ''}
        ${showTable ? buildReportsPanel(lang, isAdmin) : ''}
      `;
    }

    const content = `
      ${buildScopedStyles()}
      <div class="ad04-container">
        ${Components.pageHeader(
          lang === 'mm' ? 'ဘွတ်ကင်စုစည်းမှု / အစီရင်ခံစာ' : 'Booking Aggregation / Report',
          lang === 'mm'
            ? `${targetMonth} · ဘွတ်ကင်နှင့် အစီရင်ခံစာ အကျဉ်းချုပ်`
            : `${targetMonth} · Booking & Reports Summary`
        )}

        ${buildKPISection(kpis, lang)}
        ${buildFilterToolbar(lang)}
        ${buildViewNav(lang)}
        ${buildExportOverlay(lang)}

        ${activeContent}

        ${isDownloadModalOpen ? buildDownloadModal(lang) : ''}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('reservation_reports'), content);
  }

  // ---- Export trigger ----
  function triggerExport(format) {
    const lang = I18n.getLang();
    const auth = Router.getAuth();
    const operatorName = auth ? auth.name : 'System Operator';

    // Simulate async path for older/large months
    const [year, month] = targetMonth.split('-').map(Number);
    const isLargeDataset = year < 2026 || (year === 2026 && month < 5);

    if (isLargeDataset) {
      isExporting = true;
      exportProgress = 0;
      exportFormat = format;
      exportMessage = lang === 'mm'
        ? 'ဒေတာပမာဏ များပြားသောကြောင့် နောက်ကွယ်မှ Job အနေဖြင့် ထုတ်လုပ်နေပါသည်...'
        : 'Large dataset detected — running asynchronous export job...';
      render();
      const iv = setInterval(() => {
        exportProgress += 20;
        if (exportProgress >= 100) {
          clearInterval(iv);
          isExporting = false;
          exportProgress = 0;
          showToast('success',
            lang === 'mm' ? 'ထုတ်ယူမှု ပြီးစီးပါပြီ' : 'Export Complete',
            lang === 'mm' ? 'ဒေါင်းလုဒ်လင့်ခ် အဆင်သင့်ဖြစ်ပါပြီ' : 'Download link is ready.'
          );
          MockData.auditLogs && MockData.auditLogs.unshift({ id: 'log-' + Date.now(), type: 'report_exported', operator: operatorName, target: `${targetMonth} ${format} (async)`, status: 'completed', timestamp: new Date().toISOString() });
          openDownloadModal({ id: 'RPT-07', file: `RPT-07_archive_${targetMonth}.${format === 'Excel' ? 'xlsx' : format.toLowerCase()}`, period: targetMonth, format, size: '2.8 MB', generatedAt: new Date().toLocaleString() });
        } else { render(); }
      }, 400);
    } else {
      openDownloadModal({ id: 'RPT-07', file: `RPT-07_export_${targetMonth}.${format === 'Excel' ? 'xlsx' : format.toLowerCase()}`, period: targetMonth, format, size: '1.2 MB', generatedAt: new Date().toLocaleString() });
    }
  }

  function openDownloadModal(fileOrObj) {
    if (typeof fileOrObj === 'string') {
      const found = monthlyReports.find(r => r.file === fileOrObj);
      downloadModalData = found
        ? { id: found.id, file: found.file, period: found.period, format: found.format, size: found.size, generatedAt: found.generatedAt }
        : { id: 'RPT-07', file: fileOrObj, period: targetMonth, format: fileOrObj.endsWith('.xlsx') ? 'Excel' : 'PDF', size: '—', generatedAt: new Date().toLocaleString() };
    } else {
      downloadModalData = fileOrObj;
    }
    isDownloadModalOpen = true;
    render();
  }

  function closeDownloadModal() {
    isDownloadModalOpen = false;
    downloadModalData = null;
    render();
  }

  function confirmDownload() {
    const lang = I18n.getLang();
    const auth = Router.getAuth();
    const operatorName = auth ? auth.name : 'System Operator';
    const fname = downloadModalData ? downloadModalData.file : 'report';
    showToast('success',
      lang === 'mm' ? 'ဒေါင်းလုဒ် စတင်ပါပြီ' : 'Download Started',
      fname
    );
    MockData.auditLogs && MockData.auditLogs.unshift({ id: 'log-' + Date.now(), type: 'report_downloaded', operator: operatorName, target: fname, status: 'completed', timestamp: new Date().toISOString() });
    closeDownloadModal();
  }

  function regenerateReport(period) {
    const lang = I18n.getLang();
    const auth = Router.getAuth();
    showToast('info',
      lang === 'mm' ? 'အစီရင်ခံစာ ပြန်လည်လုပ်ဆောင်နေသည်' : 'Report Regeneration Triggered',
      lang === 'mm' ? `${period} အတွက် အစီရင်ခံစာများကို ပြန်လည်ထုတ်လုပ်နေပါသည်...` : `Regenerating reports for ${period}...`
    );
    MockData.auditLogs && MockData.auditLogs.unshift({ id: 'log-' + Date.now(), type: 'report_regenerated', operator: auth ? auth.name : 'super_admin', target: `BAT-12 manual (${period})`, status: 'completed', timestamp: new Date().toISOString() });
  }

  return {
    render,
    setView,
    setDisplayMode,
    setShopPage,
    setReportPage,
    handleSearch,
    handleReportTypeFilter,
    updateFilter,
    triggerExport,
    openDownloadModal,
    closeDownloadModal,
    confirmDownload,
    regenerateReport
  };
})();

window.ScreenAD52 = ScreenAD52;
