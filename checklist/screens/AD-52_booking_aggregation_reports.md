# Screen Gap Checklist: [AD-52] 予約集計・レポート

| Property | Value |
|---|---|
| Screen ID | AD-52 |
| Screen Name | 予約集計・レポート (Reservation Aggregation & Operational Reports) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad52-reports.js` (`ScreenAD52`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L176), §3.33 (L1689-L1704); `EzBookNow_バッチ設計書.md` BAT-55; `EzBookNow_帳票設計書.md` RPT-51, RPT-52, RPT-53 |
| Linked Function & Flow | B-52 (予約データ集計), B-53 (レポート出力: CSV/PDF/Excel) / FL-04, FL-09 |
| Loaded From | `docs/06_mockup/admin/index.html:49`, `docs/06_mockup/shared/js/app.js:140` (Router `/admin/reports`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `4d2228bb45ce1c3181678d04658e1e58fb2c76af8a26db126cef77026fee9cdc` |
| Generated At | 2026-10-28 09:47 MMT |
| Last Updated | 2026-10-28 09:47 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **94.6%** | **94.6%** | **0.0%** | **35** | **2** | **0** | **0** | **37** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **2** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-PURP-001 | Centralized reservation aggregation and analytics console providing per-shop, per-area, and cancellation trend analysis | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1689 (§3.33) `[f738d3d1]` | `ad52-reports.js:1-9, 453-475` | |
| [x] | CHK-SCR-AD52-PURP-002 | Enables on-demand and monthly batch export of RPT-51 (Per-Shop), RPT-52 (Per-Area), and RPT-53 (Cancel/No-Show) reports | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1693-L1698 (§3.33) `[f738d3d1]` | `ad52-reports.js:537-551, 1024-1065` | |
| [x] | CHK-SCR-AD52-NAVI-001 | Inbound route `/admin/reports` registered in Router table and accessible from Admin sidebar navigation | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L176 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:140` | |
| [x] | CHK-SCR-AD52-NAVI-002 | View switching navigation across 4 analytical tabs (Per-Shop, Per-Area, Cancel/No-Show, Report Files) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) `[f738d3d1]` | `ad52-reports.js:557-577` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-DISP-001 | 4 Summary KPI Cards: Total Bookings, Confirmation Rate (%), Cancellation Rate (%), No-Show Rate (%) with semantic styling | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1692 (§3.33) `[f738d3d1]` | `ad52-reports.js:453-475` | |
| [x] | CHK-SCR-AD52-DISP-002 | Booking Status Donut Chart: Visual percentage breakdown for Completed (green), Cancelled (orange), and No-Show (red) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 (§3.33) `[f738d3d1]` | `ad52-reports.js:584-644` | |
| [x] | CHK-SCR-AD52-DISP-003 | Channel Share Progress Bars: Displays Online Booking percentage vs Phone/Walk-in percentage | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 (§3.33) `[f738d3d1]` | `ad52-reports.js:646-686` | |
| [x] | CHK-SCR-AD52-DISP-004 | Per-Area Booking Volume Horizontal Bar Chart: Comparative visual ranking of townships with shop counts and confirmation rates | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1694 (§3.33) `[f738d3d1]` | `ad52-reports.js:690-718` | |
| [x] | CHK-SCR-AD52-DISP-005 | Cancel/No-Show Source Stacked Bar Chart: Stacked distribution visualizing cancellation actors (User, Shop, Admin) per restaurant | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1696 (§3.33) `[f738d3d1]` | `ad52-reports.js:720-758` | |
| [x] | CHK-SCR-AD52-DISP-006 | 6-Month Platform Volume Trend Chart: Bar visualization showing monthly historical booking trajectories (Jan - Jun 2026) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 (§3.33) `[f738d3d1]` | `ad52-reports.js:760-786` | |
| [x] | CHK-SCR-AD52-DISP-007 | Per-Shop Aggregation Table (RPT-51): Displays Shop Name, Area, Genre, Total Bookings, Confirmed, Cancelled, No-Show, Guests, Channel breakdown | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_帳票設計書.md:RPT-51 `[f738d3d1]` | `ad52-reports.js:46-57, 788-825` | |
| [x] | CHK-SCR-AD52-DISP-008 | Monthly Generated Report Files Table (BAT-55): Lists automated batch files with filename, period, format (PDF/Excel), size, status, and generated timestamp | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-55 `[f738d3d1]` | `ad52-reports.js:93-105, 875-920` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-VALD-001 | Target Month Selector: Year-month picker (`YYYY-MM`) defaulting to current reporting cycle | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) `[f738d3d1]` | `ad52-reports.js:488-493` | |
| [x] | CHK-SCR-AD52-VALD-002 | Area Filter: Filters aggregated metrics by administrative township | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) `[f738d3d1]` | `ad52-reports.js:494-497` | |
| [x] | CHK-SCR-AD52-VALD-003 | Cuisine Genre Filter: Filters by registered restaurant genres | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) `[f738d3d1]` | `ad52-reports.js:499-502` | |
| [x] | CHK-SCR-AD52-VALD-004 | Status Filter: Filters by booking lifecycle states (`confirmed`, `completed`, `cancelled`, `no_show`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) `[f738d3d1]` | `ad52-reports.js:504-507` | |
| [x] | CHK-SCR-AD52-VALD-005 | Booking Channel Source Filter: Filters by `online`, `phone`, `walk_in` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) `[f738d3d1]` | `ad52-reports.js:509-512` | |
| [ ] | CHK-SCR-AD52-VALD-006 | Maximum Range Validation: Enforces maximum 24 calendar month historical query constraint per query | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1701 (§3.33) `[f738d3d1]` | `ad52-reports.js:115` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-ACTN-001 | Display Mode Toggle: Switches between Table View, Visual Chart View, and Split View | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 (§3.33) `[f738d3d1]` | `ad52-reports.js:518-534` | |
| [x] | CHK-SCR-AD52-ACTN-002 | On-demand Export CTAs: Dedicated export triggers for CSV, PDF, and Excel (Vibrant Lime Green CTA) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1698 (§3.33) `[f738d3d1]` | `ad52-reports.js:536-551, 1024-1065` | |
| [x] | CHK-SCR-AD52-ACTN-003 | Export Generation Modal: Modal dialog displaying simulated async progress bar (25% -> 50% -> 100%) and direct file download | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1698 (§3.33) `[f738d3d1]` | `ad52-reports.js:1068-1120` | |
| [x] | CHK-SCR-AD52-ACTN-004 | Report File Re-generation Trigger: "Regenerate" action button for failed monthly report runs | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-55 `[f738d3d1]` | `ad52-reports.js:915-918` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-PERM-001 | Role Access: Accessible to `operator` and `super_admin` roles | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L1689 `[f738d3d1]` | `ad52-reports.js:6` | |
| [x] | CHK-SCR-AD52-PERM-002 | Export Audit Trail: Initiating data exports writes an `export_report` event to `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1703 (§3.33) `[f738d3d1]` | `ad52-reports.js:1052-1060` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-STAT-001 | Display Mode State Rendering: Correctly renders table only (TABLE), charts only (CHART), or both stacked (SPLIT) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 `[f738d3d1]` | `ad52-reports.js:930-970` | |
| [x] | CHK-SCR-AD52-STAT-002 | Export In-Progress State: Renders modal progress indicator while preventing duplicate trigger clicks | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1698 `[f738d3d1]` | `ad52-reports.js:1030-1045` | |
| [x] | CHK-SCR-AD52-STAT-003 | Pagination State: Table views support clean 10-row page pagination with page boundary protection | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 `[f738d3d1]` | `ad52-reports.js:795-800` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-I18N-001 | Bilingual Localization (EN / MM): All card headers, table columns, tooltips, and chart legends support dynamic Burmese and English | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54, L1689 `[f738d3d1]` | `ad52-reports.js:454-475, 489-512, 558-574` | |
| [x] | CHK-SCR-AD52-I18N-002 | Zero Raw Emojis: 100% themeable vector SVGs rendered via `Components.icon()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad52-reports.js:38-43, 455-458, 521-531` | |
| [x] | CHK-SCR-AD52-I18N-003 | Responsive Multi-Tier Layout: Responsive CSS grid collapsing 4 KPI cards to 2 on tablet (<1024px) and 1 on mobile (<540px) | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad52-reports.js:164-181, 378-388` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD52-DB-001 | `reservations` | `id`, `shop_id`, `status`, `created_at`, `starts_at`, `party_size`, `source`, `cancelled_by` | `docs/01_bd/EzBookNow_DB設計書.md:L747 (§3.14)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Primary source for aggregation calculations and cancellation breakdowns | |
| [x] | CHK-SCR-AD52-DB-002 | `shops` | `id`, `name`, `name_mm`, `area_id`, `genre_id` | `docs/01_bd/EzBookNow_DB設計書.md:L488 (§3.6)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Grouping dimension for Per-Shop aggregation | |
| [x] | CHK-SCR-AD52-DB-003 | `areas` | `code`, `name`, `name_mm`, `region` | `docs/01_bd/EzBookNow_DB設計書.md:L384 (§3.4)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Grouping dimension for Per-Area aggregation | |
| [x] | CHK-SCR-AD52-DB-004 | `operation_logs` | `actor_id`, `actor_type`, `action`, `target_name`, `created_at` | `docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Records report generation and CSV export activities | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD52-API-001 | `/api/v1/admin/reports/aggregation` | GET | operator, super_admin | Returns multi-dimensional aggregation summary (shop, area, cancellation) for requested period | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1690 (§3.33) | |
| [x] | CHK-SCR-AD52-API-002 | `/api/v1/admin/reports/export` | POST | operator, super_admin | Triggers asynchronous generation of RPT-51, RPT-52, or RPT-53 in specified format (CSV, PDF, Excel) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1698 (§3.33) | |
| [x] | CHK-SCR-AD52-API-003 | `/api/v1/admin/reports/batch-files` | GET | operator, super_admin | Returns archive list of BAT-55 pre-computed monthly report files | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-55 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD52-SCID-001 | AD-52 | KEEP | `/admin/reports` | Full Page | Renumbered from legacy AD-04 / AD-08 in BD §1.4 L176 and ID table L213 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L213 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD52-GAP-001 | Screen ID Realignment: Renamed from legacy `ad04-reports.js` to `ad52-reports.js` and canonical symbol `ScreenAD52` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L213 `[b1523fd4]` | `ad52-reports.js:11, 1358` | |
| [ ] | CHK-SCR-AD52-GAP-002 | Report ID Renumbering Alignment: Mockup references legacy RPT-07, RPT-08, RPT-09; must be aligned to canonical RPT-51, RPT-52, RPT-53 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_帳票設計書.md:RPT-51~53 `[f738d3d1]` | `ad52-reports.js:4, 45, 59, 71, 95` | |
| [x] | CHK-SCR-AD52-GAP-003 | Display Mode Flexibility: Implemented Table, Visual Charts, and Split modes to maximize operator insight | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1691 `[f738d3d1]` | `ad52-reports.js:518-534` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **None**: All views and metrics on AD-52 represent direct operational requirements specified in Basic Design §3.33.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Report ID Code Alignment**: Update internal mock data labels and headers from `RPT-07` / `RPT-08` / `RPT-09` to canonical `RPT-51` / `RPT-52` / `RPT-53`.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Excel Export Library in Production**: In the mockup, Excel export simulates generation and returns CSV/XLSX downloads. In production NestJS backend, confirm whether Excel generation will be powered by `exceljs` library.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All aggregated metrics derive directly from standard tables `reservations`, `shops`, and `areas`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/admin/reports/export`
  - **Auth / Role**: `operator`, `super_admin`
  - **Payload**: `{ "dimension": "shop" | "area" | "cancel", "period": "YYYY-MM", "format": "csv" | "pdf" | "excel" }`
  - **Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-52** | 予約集計・レポート | `KEEP` | `/admin/reports` | Pkg1の後 | Authoritative Reservation Aggregation & Reports (BD §1.4, §3.33) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | PENDING_REVIEW | Full 37-item clean-room gap checklist generated with 94.6% Basic Design conformance. Zero P0 blockers. |
