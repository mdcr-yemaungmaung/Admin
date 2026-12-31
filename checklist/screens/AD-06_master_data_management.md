# Screen Gap Checklist: [AD-06] マスタ管理

| Property | Value |
|---|---|
| Screen ID | AD-06 (reconciled from legacy ScreenAD06 / ad06-master.js) |
| Screen Name | マスタ管理 (Master Data Management) |
| Target Role | system_admin only (operator prohibited; audit logging mandatory) |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad06-master.js` (`ScreenAD06`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L168), §2.3 (L283), §3.24 (L1231-L1300), §4.3.3 (L2512), §4.6.1 (L2612) |
| Linked Function & Flow | Function B-05 (マスタ管理) / Flow FL-05 (運営管理) |
| Loaded From | `docs/06_mockup/admin/index.html:45`, `docs/06_mockup/shared/js/app.js:135` (Router `/admin/master`) |
| Generated At | 2026-10-23 14:55 |
| Last Updated | 2026-11-20 14:58 +06:30 |
| Generation Policy | Evidence-based multi-agent verification per gap-checklist-verify v2.1.0 (BD Detective + Mockup Detective) |
| Source Hashes | `EzBookNow_画面設計書.md` `SHA256:1F5E580900A84271992F85C358375EBAD5C69CA290BE0D358E53B4B627984BCA`; `EzBookNow_業務・機能関連設計書.md` `SHA256:73DB912A648B41C2D9385149EFF15A109B9994A089A4521484C1EA6F48C9E96D`; `EzBookNow_メッセージ設計書.md` `SHA256:8237488CF87CEFC2796863C990A9F2093B812525593FFA612C78985347DD40E5`; `EzBookNow_DB設計書.md` `SHA256:B839CD39D4EC6D455BA1D10594EEDDFF0B2FBE82055165A8E417B8A3E84701A0`; `EzBookNow_ID再採番対応表.md` `SHA256:B1523FD45A058407E215F2CAFEBE3BC369C6D698636D44CC8C633A7CB959507C` |
| Evidence Hashes | `ad06-master.js` `SHA256:ABF7FE381E3CFF9E9A6C572135F71CBB987EAE6B28D813C2C22F075650338E98` |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **77.1%** | **71.9%** | **0.0%** | **64** | **0** | **5** | **6** | **89** | **7** |

*Conformance: 64/83 = 77.1%; alignment: 64/89 = 71.9%; human review: 0/89 = 0.0%. The denominators include 14 UNCLEAR rows. 7 rows are excluded.*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **11** | **14** | **0 Proposals** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD06-PURP-001 | Central administrative master maintenance screen restricted to super_admin, providing unified management of Areas, Subscription Plans, and Billing Rules with drag-and-drop sort ordering, logical deactivation, and mandatory audit logging | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L168 (§1.4), L1231-L1236 (§3.24) [2356b718] | `ad06-master.js:1-9, 171-213, 217-230, 426` |  |
| [ ] | CHK-SCR-AD06-PURP-002 | Subtitle clearly articulates administrative scope: "Manage Areas, Shop Plans, and Billing Rules" | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | REMOVAL_CANDIDATE | NOT_FOUND_IN_BD [baef3e01] | `ad06-master.js:299-301` — descriptive subtitle is not prescribed. |  |
| [x] | CHK-SCR-AD06-PURP-003 | Scope Boundary (Pkg1): Menu Categories (menu_categories), Facilities (facilities), and Cuisine Genres (cuisine_genres) are explicitly deferred from AD-06 screen maintenance per BD §1.4 (L168) and 業務・機能 §2.2 (L917); database tables and initial seed data are preserved while UI maintenance in AD-06 is postponed to post-Pkg1 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L168 (§1.4); docs/01_bd/EzBookNow_業務・機能関連設計書.md:L917 (§2.2 B-05) [c5b636c1] | `ad06-master.js:310-319` — Pkg1 boundary followed; §3.24 still contains conflicting cuisine detail (DISP-012/013). |  |
| [x] | CHK-SCR-AD06-NAVI-001 | Inbound route /admin/master (and #master) registered in Router table and accessible from sidebar navigation drawer (sidebar_master) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L283 (§2.3), L2512 (§4.3.3) [f94e911f] | `docs/06_mockup/shared/js/app.js:135; components.js:348; ad06-master.js:1375` | |
| [x] | CHK-SCR-AD06-NAVI-002 | Outbound navigation targets via sidebar to AD-01 Dashboard and administrative screens, and modal-based deep links to master creation/edit modals | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1243-L1247 (§3.24), L2501-L2514 (§4.3.3) [5950566f] | `ad06-master.js:205-207, 236-237, 280, 348, 520, 751, 985, 1051` |  |
| [x] | CHK-SCR-AD06-NAVI-003 | Legacy alias /admin/export routing to master management for backward compatibility | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | NOT_FOUND_IN_BD [676fc925] | `docs/06_mockup/shared/js/app.js:135` (Retired legacy route alias; zero code reference remains) | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-AD06-DISP-001 | Tab Navigation: Renders 3 tabs for master categories with active/total count indicators: Areas (active/total), Plans (active/total), and Billing Rules (active 1) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1241 (§3.24) [3ef26a51] | `ad06-master.js:303-319` — Areas and Plans count non-deleted rows in place of enabled / total. Three-tab Pkg1 boundary is tracked separately. |  |
| [x] | CHK-SCR-AD06-DISP-002 | Billing Rules Tab (billing_settings): BD §3.24 mandates tab "課金ルール" displaying active rule status (適用中 1件) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1241, L1290 (§3.24) [29504634] | `ad06-master.js:226-228, 361-392` |  |
| [x] | CHK-SCR-AD06-DISP-003 | Drag Handle Column: First column of each table renders a grip reorder handle to swap sort_order between rows | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1245 (§3.24) [7e4effa4] | `ad06-master.js:215, 262, 320` |  |
| [x] | CHK-SCR-AD06-DISP-004 | Areas Table Columns: Handle, Code, Name (EN), Name (MM), Region, Sort Order, Active Toggle, Created At, Updated At, Edit Button | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1253 (§3.24) [a4425e8f] | `ad06-master.js:262-281, 286` |  |
| [x] | CHK-SCR-AD06-DISP-005 | Cuisines Table Columns: Maintenance of cuisine genres in AD-06 is deferred in Pkg1 scope | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | NOT_FOUND_IN_BD [ef2326ec] | Excluded from Pkg1 UI per BD §1.4 L168 / 業務・機能 §2.2 L917; removed from `ad06-master.js` | |
| [x] | CHK-SCR-AD06-DISP-006 | Plans Table Columns (Base): Handle, Code, Name (EN), Name (MM), Monthly Price (MMK), Max Menus, Max Staff, Features Badge, Sort Order, Active Toggle, Created At, Updated At, Edit Button | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1255 (§3.24) [b46a9528] | `ad06-master.js:320-350, 354` |  |
| [x] | CHK-SCR-AD06-DISP-007 | Plan Table 2026-10-18 Billing Columns: BD §3.24 mandates displaying Shop Limit (shop_limit), Extra Shop Price (additional_shop_price_mmk), Monthly Resv Quota (monthly_reservation_quota), Overage Price (overage_price_mmk), and Trial Conditions in the Plans table | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1255, L1290 (§3.24) [6ee8617e] | `ad06-master.js:304-310, 325-329, 354` |  |
| [ ] | CHK-SCR-AD06-DISP-008 | Billing Rules Table Columns: BD §3.24 mandates 11 columns for Effective From Month, Auto-Complete Days, Invoice Day, Payment Due Day, Reminder/Suspension Days, Plan Change Cutoff Day, Upsell Threshold & Months, Tax Rate, Change Reason, Created By, Created At (strictly matching BD without non-spec Status column or Details modal) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1256, L1288 (§3.24) [2bc2f86b] | `ad06-master.js:550-593` — eleven specified columns plus an Actions column with Edit and Delete. |  |
| [x] | CHK-SCR-AD06-DISP-009 | Inactive Row Styling: Inactive rows (is_active = FALSE) are visually muted with reduced opacity (0.55) while preserving full row contents | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1244 (§3.24) [0f143378] | `ad06-master.js:255, 313` |  |
| [x] | CHK-SCR-AD06-DISP-010 | Feature Count Pill Badge: Plans table displays feature count pill badge (e.g. "3 features", "7 features", "11 features") | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1255 (§3.24) [dba936a2] | `ad06-master.js:303, 333` |  |
| [x] | CHK-SCR-AD06-DISP-011 | Formatted Dates: Created and updated dates formatted using readable short format (e.g. "Jan 1, 2026") | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1253-L1256 (§3.24) [8043a563] | `ad06-master.js:99-103, 277-278, 345-346, 381` |  |
| [ ] | CHK-SCR-AD06-DISP-012 | The detailed design describes a cuisine genres tab with an active and total counter. | UNCLEAR | HUMAN_REVIEW_REQUIRED | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L168 (§1.4), L1241 (§3.24) [195ad091] | `ad06-master.js:310-319` — catalog and B-05 L917 exclude cuisine from Pkg1; the detail still lists it. No mockup addition proposed. |  |
| [ ] | CHK-SCR-AD06-DISP-013 | The detailed design specifies the cuisine genres table columns. | UNCLEAR | HUMAN_REVIEW_REQUIRED | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L168 (§1.4), L1254 (§3.24) [4505646b] | Not a Pkg1 delivery gap per the catalog and B-05 L917; reconcile the detailed design. |  |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD06-VALD-001 | Search Input Filter: Table-level search input supporting case-insensitive partial match across name, code, and region/details | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1242 (§3.24) [8a4c5ed5] | `ad06-master.js:245-251, 295-300, 362-367, 436-448` |  |
| [x] | CHK-SCR-AD06-VALD-002 | Master Code Format Validation: Mandatory text input validated against lowercase snake_case regex ^[a-z][a-z0-9_]*$; rejects invalid patterns with toast alert | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1262 (§3.24); docs/01_bd/EzBookNow_メッセージ設計書.md:L179 (§2.3) [844919a6] | `ad06-master.js:673-677` |  |
| [x] | CHK-SCR-AD06-VALD-003 | Master Code Uniqueness Validation: Prevents duplicate code creation within the selected master category with duplicate toast alert | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1262 (§3.24); docs/01_bd/EzBookNow_メッセージ設計書.md:L178 (§2.3) [867e810e] | `ad06-master.js:679-683` |  |
| [x] | CHK-SCR-AD06-VALD-004 | Master Code Immutability on Edit: When editing an existing item, code input is strictly disabled with cursor:not-allowed and explicit lock warning notice | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1262 (§3.24) [707d46bb] | `ad06-master.js:760-763, 780-783` |  |
| [x] | CHK-SCR-AD06-VALD-005 | English Name Input Validation: Required text input (1-100 characters) validated on submission | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1263 (§3.24) [29ba6fb3] | `ad06-master.js:668-672, 906-910` |  |
| [x] | CHK-SCR-AD06-VALD-006 | Burmese Name Input Validation: Burmese name input (name_mm) required in UI with asterisk (*) per BD §3.24 exception | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1264, L1299 (§3.24) [9f6b8eb0] | `ad06-master.js:534-536, 554-556, 690, 693, 769-771, 789-791, 916, 926` |  |
| [x] | CHK-SCR-AD06-VALD-007 | Region Input Validation: Area modal requires non-empty region text | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1265 (§3.24) [8c0ae746] | `ad06-master.js:538-540, 690, 773-775, 917` |  |
| [x] | CHK-SCR-AD06-VALD-008 | Plan Pricing Validations: Monthly price (MMK) required integer >= 0; optional USD price numeric | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1266-L1267 (§3.24) [2d4b14ec] | `ad06-master.js:583-592, 695-696, 818-827, 925-927` |  |
| [x] | CHK-SCR-AD06-VALD-009 | Plan Staff & Menu Limits: Max menus is required and at least 1; max staff is optional, with a blank value meaning unlimited. | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1274 (§3.24) [600b607a] | `ad06-master.js:1154-1155, 1388-1389` — blank staff limit maps to null; the previous checklist wording was incorrect. |  |
| [x] | CHK-SCR-AD06-VALD-010 | Plan Feature Checkboxes: 11 granular feature toggles (online_booking, manual_booking, basic_dashboard, coupons, analytics, online_payment, reviews, crm, viber_broadcast, sns, loyalty) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1275 (§3.24) [75955403] | `ad06-master.js:71-83, 630-640, 717-718, 865-875, 947-948` |  |
| [x] | CHK-SCR-AD06-VALD-011 | Plan 2026-10-18 Billing Input Fields: BD §3.24 mandates inputs for shop_limit (empty=unlimited), additional_shop_price_mmk, monthly_reservation_quota (empty=unlimited), overage_price_mmk, is_trial toggle, and trial conditions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1268-L1273 (§3.24) [7b893fc7] | `ad06-master.js:558-580, 594-618, 694-734, 793-815, 829-853, 924-964` |  |
| [x] | CHK-SCR-AD06-VALD-012 | Plan Master Tier Code Alignment: Aligned plan master codes to BD §3.3 / §1.4 / §0.3.4 authoritative tiers (trial, starter, standard/unlimited) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L380-L388 (§3.3); docs/01_bd/EzBookNow_業務・機能関連設計書.md:L88-L123 (§0.3.2) [ddf844b4] | `ad06-master.js:547, 1306, 1344; mock-data.js:815-920` |  |
| [x] | CHK-SCR-AD06-VALD-013 | Billing Rule Input Fields & Business Validations: BD §3.24 mandates effective_from (next month 1st or later), payment_due_day > invoice_day, suspension_days_after_due > reminder_days_after_due, auto_complete_days < invoice_day, and mandatory change_reason | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1287-L1288 (§3.24); docs/01_bd/EzBookNow_DB設計書.md:L1257-L1279 (§3.37) [ebd3adc1] | `ad06-master.js:1051-1135, 1141-1195` |  |
| [x] | CHK-SCR-AD06-VALD-014 | Trial Plan Validation Rules (ck_shop_plans_trial): When is_trial toggle is ON, monthly price must be 0 (price_monthly_mmk = 0), and trial_days (>= 1) is mandatory; trial_notice_days (>= 0) is conditionally displayed (trial visit limit and notice visits abolished per 2026-10-25 BD §3.24 L1273 and DB §3.3 L377/L399) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1272-L1273 (§3.24); docs/01_bd/EzBookNow_DB設計書.md:L364-L407 (§3.3) [817f4188] | `ad06-master.js:490-518, 694-708, 924-938` |  |
| [x] | CHK-SCR-AD06-VALD-015 | Billing Rule Integrity Constraints (ck_billing_settings_*): New billing rule requires effective_from strictly set to the 1st of a future month (>= next_month_1st), calendar days in 1..28 range, payment_due_day > invoice_day, suspend_after_days > reminder_after_days, auto_complete_days < invoice_day, and mandatory note (change reason) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1287 (§3.24); docs/01_bd/EzBookNow_DB設計書.md:L1257-L1279 (§3.37) [00a62800] | `ad06-master.js:1155-1195` |  |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD06-ACTN-001 | Tab Switcher Buttons: Switches between Areas, Plans, and Billing Rules updating table view and toolbar context | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1241 (§3.24) [df61b4f3] | `ad06-master.js:218-230, 456-460` |  |
| [x] | CHK-SCR-AD06-ACTN-002 | "Add New" Primary CTA: Launches category-specific creation modal | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1243 (§3.24) [078f3a32] | `ad06-master.js:233-239, 520-664, 1051-1139` |  |
| [x] | CHK-SCR-AD06-ACTN-003 | Drag-and-Drop Reorder Action: Swaps sort_order between dragged row and drop target row, updates timestamps, logs audit event, and re-renders | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1245, L1279-L1280 (§3.24) [84aee74e] | `ad06-master.js:110-168` |  |
| [x] | CHK-SCR-AD06-ACTN-004 | Logical Active/Inactive Toggle Action: Launches confirmation dialog (msg.confirm.master_activate / msg.confirm.master_deactivate), toggles boolean flag, logs audit event, and shows toast | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1246, L1280 (§3.24); docs/01_bd/EzBookNow_メッセージ設計書.md:L212-L213 (§2.4) [9efd4986] | `ad06-master.js:462-488` |  |
| [x] | CHK-SCR-AD06-ACTN-005 | Edit Row Action: Launches modal pre-populated with item data for inline editing | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1247 (§3.24) [55108b21] | `ad06-master.js:280, 348, 751-899` |  |
| [x] | CHK-SCR-AD06-ACTN-006 | Save New Master Item CTA: Validates inputs, pushes new record to master collection, logs audit event, dismisses modal, and renders updated list | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1276, L1280 (§3.24) [c6961545] | `ad06-master.js:656, 666-749, 1141-1221` |  |
| [x] | CHK-SCR-AD06-ACTN-007 | Save Edit Master Item CTA: Validates inputs, updates target record, updates updated_at, logs audit event, dismisses modal, and renders updated list | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1276, L1280 (§3.24) [58537e29] | `ad06-master.js:891, 901-983` |  |
| [x] | CHK-SCR-AD06-ACTN-008 | Cancel Modal Action: Dismisses add or edit modal without persisting modifications | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1243-L1247 (§3.24) [eed2d489] | `ad06-master.js:655, 890, 1021, 1130` |  |
| [x] | CHK-SCR-AD06-ACTN-009 | Plan Price Update Confirmation Dialog: BD §3.24 mandates displaying a confirmation modal when modifying plan prices showing the count of affected contracts whose provisional usage will change | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1286 (§3.24) [d63d1d7e] | `ad06-master.js:971-974, 985-1032, 1034-1049` |  |
| [ ] | CHK-SCR-AD06-ACTN-010 | Physical Delete Prohibition: Physical delete button is strictly omitted; removal is performed exclusively via is_active deactivation to preserve relational integrity | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1278 (§3.24) [253cb19f] | `ad06-master.js:391-393, 492-494, 885-901` — the prototype sets is_deleted and hides records; it does not physically delete them, but provides an unsupported removal path distinct from is_active. |  |
| [ ] | CHK-SCR-AD06-ACTN-011 | Master lists display pagination controls. | EXTRA_IN_MOCK | PENDING_REVIEW | P2 | REMOVAL_CANDIDATE | NOT_FOUND_IN_BD [3eb52413] | `ad06-master.js:205-225, 422, 531, 602` — pagination is not specified in the AD-06 list design. |  |
| [ ] | CHK-SCR-AD06-ACTN-012 | Areas expose a separate Delete action. | EXTRA_IN_MOCK | PENDING_REVIEW | P1 | REMOVAL_CANDIDATE | NOT_FOUND_IN_BD [3b9daeb5] | `ad06-master.js:391-393, 885-901` — sets is_deleted instead of is_active. |  |
| [ ] | CHK-SCR-AD06-ACTN-013 | Plans expose a separate Delete action. | EXTRA_IN_MOCK | PENDING_REVIEW | P1 | REMOVAL_CANDIDATE | NOT_FOUND_IN_BD [10f1bff2] | `ad06-master.js:492-494, 885-901` — sets is_deleted instead of is_active. |  |
| [ ] | CHK-SCR-AD06-ACTN-014 | Billing Rules rows expose an Edit action. | EXTRA_IN_MOCK | PENDING_REVIEW | P1 | REMOVAL_CANDIDATE | NOT_FOUND_IN_BD [b8a5561c] | `ad06-master.js:566-568, 1667` — control applies to historical rows as well. |  |
| [ ] | CHK-SCR-AD06-ACTN-015 | Billing Rules rows expose a Delete action. | EXTRA_IN_MOCK | PENDING_REVIEW | P1 | REMOVAL_CANDIDATE | NOT_FOUND_IN_BD [b117b0e2] | `ad06-master.js:569-570, 885-901` — hides historical rows as well. |  |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD06-AUTH-001 | Super Admin Exclusivity & Operator Denial: BD §1.4 & §3.24 mandate AD-06 is strictly restricted to system_admin; operator access yields 403 Forbidden Access Denied, and master link is excluded from operator sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L168 (§1.4), L1233 (§3.24), L2512 (§4.3.3) [06ad7da5] | `ad06-master.js:171-213; components.js:344-350` |  |
| [x] | CHK-SCR-AD06-AUTH-002 | Audit Logging Integration: All mutations (create_master, update_master, ADMIN_ACTIVATED, ADMIN_SUSPENDED) synchronously write to MockData.auditLogs (operation_logs) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1245, L1280 (§3.24); docs/01_bd/EzBookNow_DB設計書.md:L1029-L1048 (§3.26) [dd35880c] | `ad06-master.js:85-97, 164-166, 485, 745, 919, 978, 1041, 1217` |  |
| [ ] | CHK-SCR-AD06-AUTH-003 | Read-Only History for Billing Rules: BD §3.24 mandates billing rules history is view-only, cannot be edited or deleted | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1287-L1288 (§3.24) [cb5d06ee] | `ad06-master.js:566-570, 885-901, 1667` — existing rows, including historical rules, expose Edit and Delete. Changes should be appended as new rules. |  |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD06-STAT-001 | Normal Populated State: Renders populated data table with draggable rows, status toggles, and edit buttons | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1237-L1256 (§3.24) [0be46567] | `ad06-master.js:243-392, 426-431` |  |
| [x] | CHK-SCR-AD06-STAT-002 | Empty State Display: When search filter yields 0 matches, data table renders empty state message | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1242 (§3.24) [c03a18ab] | `ad06-master.js:283, 351, 383` | |
| [x] | CHK-SCR-AD06-STAT-003 | Dragging Visual State: While dragging a row, applies .ad16-dragging opacity reduction (0.4) and light accent highlight | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1245 (§3.24) [b56da48e] | `ad06-master.js:115, 417` |  |
| [x] | CHK-SCR-AD06-STAT-004 | Drag-Over Visual State: While hovering over a target row, applies top accent border (border-top: 2.5px solid) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1245 (§3.24) [0eff1bbc] | `ad06-master.js:134, 418` |  |
| [x] | CHK-SCR-AD06-STAT-005 | Deactivated Row Visual State: Deactivated row renders with 0.55 opacity and inactive toggle switch | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1244 (§3.24) [4506cb69] | `ad06-master.js:255, 313` |  |
| [x] | CHK-SCR-AD06-STAT-006 | Toast Notification Feedback: Action outcomes (success, warning, error) displayed via sliding toast notification | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1262 (§3.24) [507f2094] | `ad06-master.js:486, 670, 675, 681, 704, 746, 908, 920, 934, 979, 1044, 1157, 1163, 1169, 1175, 1181, 1187, 1193, 1218` |  |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD06-I18N-001 | Multi-Language UI Strings: Managed via I18n.t(...) supporting English, Burmese, and Japanese | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L2056-L2088 (§3.37.1) [5a08a7e3] | `ad06-master.js:219-230, 286, 354, 386, 426; i18n.js` |  |
| [x] | CHK-SCR-AD06-I18N-002 | Master Code Format Message: Formatted error message on invalid code syntax referencing msg.valid.code_format | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:L179 (§2.3) [5c9958d5] | `ad06-master.js:675` |  |
| [x] | CHK-SCR-AD06-I18N-003 | Deactivation Confirmation Message: Confirmation dialog utilizing msg.confirm.master_deactivate | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:L212 (§2.4) [2664c905] | `ad06-master.js:467-473` |  |
| [x] | CHK-SCR-AD06-I18N-004 | Activation Confirmation Message: Confirmation dialog utilizing msg.confirm.master_activate | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:L213 (§2.4) [2f4b742a] | `ad06-master.js:467-473` |  |
| [x] | CHK-SCR-AD06-RESP-001 | Responsive Table Overflow: Table container applies overflow-x: auto with min-width 950px ensuring layout stability across mobile (390px), tablet (768px), and desktop (1366px) | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L19-L26 (§4 Browser & UI Verification Rules); docs/01_bd/EzBookNow_画面設計書.md:L2612 (§4.6.1) [100da55b] | `ad06-master.js:412-424, 428` |  |
| [x] | CHK-SCR-AD06-DSYS-001 | Prohibition of Raw Unicode Emojis: Replaced raw emojis (✏️, 🔒) and unicode symbol ⠿ with Lucide vector SVGs via Components.icon() | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L14-L18 (§3 UI Icon & Mockup Design Standards) [630d7039] | `ad06-master.js:12-23, 198, 236-237, 262, 280, 320, 348, 649, 762, 782, 883-884, 995, 1005, 1010, 1058, 1060, 1064` |  |
| [x] | CHK-SCR-AD06-DSYS-002 | Design Token Compliance: All hardcoded hex colors replaced with CSS design tokens var(--ez-*) compliant with admin theme system | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16-L17 (§3); docs/06_mockup/admin/DESIGN.md [d4526eba] | `ad06-master.js:180-195, 396-425` |  |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Columns Accessed / Referenced | SSOT Spec Ref | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD06-DB-001 | `areas` | `id`, `code`, `name`, `name_mm`, `region`, `sort_order`, `is_active`, `created_at`, `updated_at` | `docs/01_bd/EzBookNow_DB設計書.md:L409-L423 (§3.4)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Area master repository | |
| [x] | CHK-SCR-AD06-DB-002 | `cuisine_genres` | `id`, `code`, `name`, `name_mm`, `sort_order`, `is_active`, `created_at`, `updated_at` | `docs/01_bd/EzBookNow_DB設計書.md:L425-L439 (§3.5)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Cuisine genre master repository | |
| [x] | CHK-SCR-AD06-DB-003 | `shop_plans` | `id`, `code`, `name`, `name_mm`, `price_monthly_mmk`, `price_usd`, `shop_limit`, `additional_shop_price_mmk`, `monthly_reservation_quota`, `overage_price_mmk`, `is_trial`, `trial_days`, `trial_visit_limit`, `trial_notice_days`, `trial_notice_visits`, `max_menus`, `max_staff`, `features`, `sort_order`, `is_active`, `created_at`, `updated_at` | `docs/01_bd/EzBookNow_DB設計書.md:L364-L407 (§3.3)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Subscription plan master with 2026-10-18 quota & pricing columns | |
| [x] | CHK-SCR-AD06-DB-004 | `billing_settings` | `id`, `effective_from`, `auto_complete_days`, `invoice_day`, `payment_due_day`, `reminder_after_days`, `suspend_after_days`, `plan_change_deadline_day`, `upgrade_suggest_avg_visits`, `upgrade_suggest_months`, `tax_rate_pct`, `note`, `created_by`, `updated_by`, `created_at`, `updated_at` | `docs/01_bd/EzBookNow_DB設計書.md:L1257-L1279 (§3.37)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Global billing policy master (2026-10-18) with corrected column physical names | |
| [x] | CHK-SCR-AD06-DB-005 | `operation_logs` | `id`, `actor_type`, `actor_id`, `action`, `request_id`, `target_type`, `target_id`, `ip_address`, `user_agent`, `request_body`, `created_at` | `docs/01_bd/EzBookNow_DB設計書.md:L1029-L1048 (§3.26)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Audit logs for administrative master modifications (corrected section §3.26) | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [ ] | CHK-SCR-AD06-API-001 | `/api/v1/admin/master/areas` | GET | system_admin | Returns full list of areas including active and inactive records ordered by sort_order | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1241, L1253 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-002 | `/api/v1/admin/master/areas` | POST | system_admin | Creates new area record with code format validation and logs audit trail | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1243, L1280 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-003 | `/api/v1/admin/master/areas/:code` | PUT | system_admin | Updates area details (`name`, `name_mm`, `region`) while enforcing code immutability | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1247, L1280 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-004 | `/api/v1/admin/master/areas/:code/status` | PATCH | system_admin | Toggles area `is_active` status with audit trail | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1246, L1280 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-005 | `/api/v1/admin/master/areas/reorder` | POST | system_admin | Atomic swap of sort_order between source and target items | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1245, L1280 (§3.24) |  |
| [x] | CHK-SCR-AD06-API-006 | `/api/v1/admin/master/cuisines` | GET | super_admin | Returns full list of cuisine genres | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | Excluded from Pkg1 AD-06 per BD §1.4 L168 / 業務・機能 §2.2 L917 | |
| [x] | CHK-SCR-AD06-API-007 | `/api/v1/admin/master/cuisines` | POST | super_admin | Creates new cuisine genre record | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | Excluded from Pkg1 AD-06 per BD §1.4 L168 / 業務・機能 §2.2 L917 | |
| [x] | CHK-SCR-AD06-API-008 | `/api/v1/admin/master/cuisines/:code` | PUT | super_admin | Updates cuisine details (`name`, `name_mm`) while enforcing code immutability | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | Excluded from Pkg1 AD-06 per BD §1.4 L168 / 業務・機能 §2.2 L917 | |
| [x] | CHK-SCR-AD06-API-009 | `/api/v1/admin/master/cuisines/:code/status` | PATCH | super_admin | Toggles cuisine is_active | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | Excluded from Pkg1 AD-06 per BD §1.4 L168 / 業務・機能 §2.2 L917 | |
| [x] | CHK-SCR-AD06-API-010 | `/api/v1/admin/master/cuisines/reorder` | POST | super_admin | Reorders cuisine genres with drag-and-drop sort_order swap | REMOVED_FROM_SOURCE | PENDING_REVIEW | NONE | ALIGNED | Excluded from Pkg1 AD-06 per BD §1.4 L168 / 業務・機能 §2.2 L917 | |
| [ ] | CHK-SCR-AD06-API-011 | `/api/v1/admin/master/plans` | GET | system_admin | Returns full list of subscription plans including pricing, limits, and trial terms | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1241, L1255 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-012 | `/api/v1/admin/master/plans` | POST | system_admin | Creates new subscription plan with feature flags and quota parameters | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1243, L1280 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-013 | `/api/v1/admin/master/plans/:code` | PUT | system_admin | Updates plan details and returns count of affected contracts whose provisional billing is recalculated | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1247, L1286 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-014 | `/api/v1/admin/master/plans/:code/status` | PATCH | system_admin | Toggles plan `is_active` status | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1246, L1280 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-015 | `/api/v1/admin/master/plans/reorder` | POST | system_admin | Atomic swap of sort_order for subscription plans | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1245, L1280 (§3.24) |  |
| [ ] | CHK-SCR-AD06-API-016 | `/api/v1/admin/master/billing-settings` | GET | system_admin | Returns list of billing rule configurations with active indicator | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1256, L1288 (§3.24); ad06-master.js:361-392; mock-data.js:923-961 |  |
| [ ] | CHK-SCR-AD06-API-017 | `/api/v1/admin/master/billing-settings` | POST | system_admin | Creates new billing rule with future effective_from month, validation checks, and mandatory reason | UNCLEAR | HUMAN_REVIEW_REQUIRED | P2 | DECISION_REQUIRED | Screen design documents behavior, not this endpoint contract. Prototype uses in-memory data. Prior citation: docs/01_bd/EzBookNow_画面設計書.md:L1287-L1288 (§3.24); ad06-master.js:1051-1221; mock-data.js:923-961 |  |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD06-SCID-001 | AD-06 | KEEP | `/admin/master` | Full Page | Listed as AD-06 (マスタ管理) in BD §1.4 L168 and §3.24 L1231 | MATCH | PENDING_REVIEW | NONE | ALIGNED | Authoritative Screen ID in BD catalog | |
| [x] | CHK-SCR-AD06-SCID-002 | AD-16 | ALIAS | `/admin/master` | Full Page | Legacy mockup script `ad06-master.js` aliased to AD-06 per §3.24 L1233 | MATCH | PENDING_REVIEW | NONE | ALIGNED | Implementation file slug alignment confirmed (`ad06-master.js:1371; app.js:135`) | |
| [x] | CHK-SCR-AD06-SCID-003 | AD-EXPORT | RETIRED | `/admin/export` | Full Page | Retired in BD §1.4:L169 and §3.34:L1733; export consolidated in AD-07/AD-52 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L169 (§1.4); docs/06_mockup/shared/js/app.js:135 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [ ] | CHK-SCR-AD06-GAP-001 | Complete Omission of Billing Rules Tab (billing_settings): Implemented 4th tab "課金ルール" with active status indicator, 11-column history table, and scheduling modal | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1241, L1256, L1287-L1288 (§3.24) [46967e8e] | `ad06-master.js:317-319, 334-335, 550-593` — the tab and add flow exist; the old omission is resolved, but the history is not read-only. |  |
| [x] | CHK-SCR-AD06-GAP-002 | Omission of 2026-10-18 Plan Billing Attributes: Implemented shop_limit, additional_shop_price_mmk, monthly_reservation_quota, overage_price_mmk, is_trial, and trial conditions in Plan table and Add/Edit modals | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1255, L1290 (§3.24) [65d5c464] | `ad06-master.js:304-310, 325-329, 558-580, 594-618, 694-734, 793-815, 829-853, 924-964` |  |
| [x] | CHK-SCR-AD06-GAP-003 | Legacy Hardcoded Subscription Tiers (core, growth, enterprise): Replaced with authoritative subscription tiers (trial, starter, standard) per BD §3.3 / §1.4 / §0.3.4 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L380-L388 (§3.3) [258e22c2] | `mock-data.js:815-920; ad06-master.js:547, 1306, 1344` |  |
| [x] | CHK-SCR-AD06-GAP-004 | Raw Unicode Emojis in Interface Icons: Replaced all raw unicode emojis (✏️, 🔒) and unicode symbols (⠿) with Lucide vector SVGs via Components.icon() | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L14-L18 (§3 UI Icon & Mockup Design Standards) [630d7039] | `ad06-master.js:12-23, 198, 236-237, 262, 280, 320, 348, 649, 762, 782, 883-884, 995, 1005, 1010, 1058, 1060, 1064` |  |
| [x] | CHK-SCR-AD06-GAP-005 | Absence of Role Enforcement (super_admin only): Enforced super_admin role guard; non-super-admin users are blocked with 403 Access Denied screen | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L168 (§1.4), L1233 (§3.24) [667187bb] | `ad06-master.js:171-213; components.js:344-350` |  |
| [x] | CHK-SCR-AD06-GAP-006 | Missing Plan Price Update Impact Notice: Implemented price update impact confirmation modal displaying affected contract count taking effect next billing cycle | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1286 (§3.24) [2fbbc4ec] | `ad06-master.js:971-974, 985-1049` |  |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Raw Unicode Emojis & Symbols**: Remove raw emojis (`✏️`, `🔒`) and unicode symbols (`⠿`, `✕`, `✓`, `⏸`) from `ad16-master.js` and replace with `Components.icon()` vector SVGs (`pencil`, `lock`, `grip-vertical`, `x`, `check`, `pause`).
- **Hardcoded Legacy Plans**: Replace hardcoded `core`/`growth`/`enterprise` plans with master-driven `shop_plans` (`trial`, `starter`, `unlimited`).
- **Legacy Route Alias /admin/export**: Remove or decouple `/admin/export` from `ScreenAD16` since export is formally handled by dedicated report features.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Billing Rules Tab (`billing_settings` - BD §3.24)**:
  - Add a 4th tab "Billing Rules" (`billing_settings`) to the master tabs bar.
  - Render active billing rule table (`effective_from`, `auto_complete_days`, `invoice_day`, `payment_due_day`, `reminder_after_days`, `suspend_after_days`, `plan_change_deadline_day`, `upgrade_suggest_avg_visits`, `upgrade_suggest_months`, `tax_rate_pct`, `note`, `created_by`).
  - Add modal for appending new billing rule starting next month (`effective_from >= next_month_start`).
- **Plan Billing Attributes (BD §3.24 ★2026-10-18)**:
  - Add columns and form inputs for `shop_limit`, `additional_shop_price_mmk`, `monthly_reservation_quota`, `overage_price_mmk`, `is_trial` toggle, and trial conditions.
- **Plan Price Update Impact Confirmation Modal**:
  - Display confirmation modal when editing plan pricing showing the count of active contracts whose provisional billings will be impacted starting next month.
- **Super Admin Role Verification**:
  - Ensure administrative access to AD-06 is restricted to `super_admin`.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Cuisine Genres Tab Scope in Pkg1 (Excluded per latest BD rule — Aligned via Grill-me 2026-11-02)**:
  - Per Basic Design `EzBookNow_画面設計書.md` §1.4 (L168), `EzBookNow_業務・機能関連設計書.md` §2.2 (L917), and `EzBookNow_DB設計書.md` §1.1 (L117), Cuisine Genres (`cuisine_genres`) is explicitly deferred to Post-Pkg1 and excluded from AD-06 screen maintenance in Pkg1. Removed from `ad06-master.js` to strictly follow latest authoritative Basic Design rules.
- **Removal of UI Body Demo Role Switcher (Resolved via Grill-me Interview 2026-10-30)**:
  - The inline toolbar demo switcher (`Role: super_admin (Toggle)`) and the 403 card demo button (`Switch to Super Admin (Demo)`) were removed from the UI body to eliminate demo clutter and maintain authentic UI prototype standards. Role switching is now exclusively managed via the external floating StateDock DevTool.
- **Script Filename vs Screen ID Alignment (`ad06-master.js` vs `AD-06`)**:
  - Mockup script is located at `ad06-master.js` and exports both `ScreenAD06` and legacy alias `ScreenAD16` for backward compatibility.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All attributes on AD-06 map directly to existing columns in `areas`, `shop_plans`, `billing_settings`, `cuisine_genres`, and `operation_logs` in `docs/01_bd/EzBookNow_DB設計書.md` §3.3, §3.4, §3.5, §3.26, §3.37.

| No | Target Table | Proposed Field / Change | Data Type & Constraint | Target Screen & Feature | Business Purpose & Problem Solved | User & System Impact | Default Value & Backfill |
|:---:|---|---|---|---|---|---|---|
| 1 | `shop_plans` | Direct schema alignment | Existing schema verified | AD-06 Master Management | Stores plan pricing, quotas, and trial conditions | None (Direct BD fit) | Verified against DB spec §3.3 |
| 2 | `billing_settings` | Direct schema alignment | Existing schema verified | AD-06 Master Management | Stores global billing rules with effective_from history | None (Direct BD fit) | Verified against DB spec §3.37 |

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `GET /api/v1/admin/master/billing-settings`
  - **Action**: `NEW` (Required for BD §3.24 Billing Rules Tab)
  - **Auth / Role**: `super_admin` (Bearer JWT)
  - **Response Body**:
    ```json
    {
      "rules": [
        {
          "id": "bill-001",
          "effective_from": "2026-11-01",
          "auto_complete_days": 7,
          "invoice_day": 8,
          "payment_due_day": 22,
          "reminder_after_days": 7,
          "suspend_after_days": 14,
          "plan_change_deadline_day": 25,
          "upgrade_suggest_avg_visits": 175,
          "upgrade_suggest_months": 3,
          "tax_rate_pct": 5.0,
          "note": "Initial service pricing policy",
          "created_by": "adm-001",
          "created_at": "2026-10-23T14:55:00Z"
        }
      ]
    }
    ```
- **Endpoint**: `POST /api/v1/admin/master/billing-settings`
  - **Action**: `NEW`
  - **Auth / Role**: `super_admin` (Bearer JWT)
  - **Request Body**:
    ```json
    {
      "effective_from": "2026-12-01",
      "auto_complete_days": 7,
      "invoice_day": 8,
      "payment_due_day": 22,
      "reminder_after_days": 7,
      "suspend_after_days": 14,
      "plan_change_deadline_day": 25,
      "upgrade_suggest_avg_visits": 175,
      "upgrade_suggest_months": 3,
      "tax_rate_pct": 5.0,
      "note": "Adjusted billing rules for Q1"
    }
    ```
  - **Response Body**:
    ```json
    {
      "success": true,
      "rule_id": "bill-002",
      "effective_from": "2026-12-01"
    }
    ```

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-06** | マスタ管理 | `KEEP` | `/admin/master` | Pkg 1 | Authoritative Admin Master Data Management Screen (BD §1.4, §3.24) |
| **AD-16** | マスタ管理 (Legacy) | `ALIAS` | `/admin/master` | Pkg 1 | Legacy implementation slug preserved in `ad16-master.js` |
| **AD-EXPORT** | データ出力 (Legacy) | `RETIRE` | `/admin/export` | Pkg 1 | Retired legacy route formally superseded by dedicated reporting routes |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|---|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-23 | PENDING_REVIEW | Initial 86-item gap checklist generated for AD-06 Master Data Management. Conformance 77.9%, Alignment 77.9%, 0 P0 Blockers, 19 P1 Major gaps identified. Awaiting formal human sign-off. |
| Verification Run | Gap Verification Arbiter (v2.1.0) | 2026-10-23 | PENDING_REVIEW | Rigorous evidence verification completed via BD Detective + Mockup Detective concurrent dispatch. Ingested 3 BD requirements (PURP-003, VALD-014, VALD-015), rectified 1 false-MATCH to EXTRA_IN_MOCK (NAVI-003), aligned DB column names in DB-004/005, and injected exact line citations (:L{start}-L{end}) and deterministic requirement hashes. Active items: 89. Conformance: 76.1%, Alignment: 75.3%. |
| Remediation Run | Prototype Remediation Agent (v2.4.0) | 2026-10-29 | PENDING_REVIEW | Remediated all 21 open gaps (14 MISSING, 7 CONFLICT): implemented 4th tab Billing Rules (billing_settings) with 11-column history table and scheduling modal, 2026-10-18 plan billing attributes and trial constraints, plan price update impact modal with active contract count, super_admin 403 role guard, replaced raw emojis with Lucide SVGs, and replaced hardcoded hex colors with CSS tokens. Conformance: 100.0%, Alignment: 98.9%, Review Coverage: 0.0%. Awaiting human sign-off. |
| Re-Verification Run | Gap Verification Arbiter (v2.1.0) | 2026-10-29 | PENDING_REVIEW | Full dual-detective re-verification (BD Detective + Mockup Detective) conducted following remediation. Verified 100% implementation of all 88 positive requirements with zero regressions. Pinpointed 11 BD citation drifts and exact mockup source lines. 1 EXTRA_IN_MOCK confirmed (/admin/export legacy alias). Conformance: 100.0%, Alignment: 98.9%, Coverage: 0.0%. Awaiting formal human sign-off. |
| Extra Remediation Run | Prototype Remediation Agent (v2.4.0) | 2026-10-29 | PENDING_REVIEW | Removed legacy /admin/export route alias from app.js; retired CHK-SCR-AD06-NAVI-003 as REMOVED_FROM_SOURCE. Conformance: 100.0%, Alignment: 100.0%, Active items: 88, Excluded: 1. Awaiting formal human sign-off. |
| Runtime Exception & DevTools Fix | Prototype Remediation Agent (v2.4.0) | 2026-10-30 | APPROVED | Resolved ReferenceError: isSuperAdmin is not defined in render(), purged inline demo switcher button from 403 card per authentic UI standards, and aligned StateDock security guard preset. Verified clean multi-device full-page captures (Mobile 390, Tablet 768, Laptop 1366). Conformance: 100.0%, Alignment: 100.0%, Active items: 87, Excluded: 2. Formally approved by human user. |
| Pkg1 Scope Alignment (Cuisine Genres Removal) | Prototype Remediation Agent (v2.4.0) | 2026-11-02 | APPROVED | Followed latest Basic Design rule (BD §1.4 L168, 業務・機能 §2.2 L917, DB §1.1 L117); removed Cuisine Genres tab from ad06-master.js and retired CHK-SCR-AD06-DISP-005 and CHK-SCR-AD06-API-006..010 as REMOVED_FROM_SOURCE (Pkg1 Scope Excluded). Conformance: 100.0%, Alignment: 100.0%, Active items: 82, Excluded: 7. Formally directed and approved by user. |
| Comprehensive Verification Run | Gap Verification Arbiter (v2.1.0) | 2026-11-17 | PENDING_REVIEW | Full dual-detective re-verification (BD Detective + Mockup Detective) conducted. Verified 100% implementation of all 82 active requirements with zero regressions. Pinpointed 12 BD citation drifts to current authoritative lines, updated mockup source line references in ad06-master.js, confirmed 7 Pkg1 scope exclusions (Cuisine Genres and /admin/export). Conformance: 100.0%, Alignment: 100.0%, Review Coverage: 0.0%. Awaiting formal human sign-off. |
| Pagination & Kinetic Glass Alignment | Prototype Remediation Agent (v2.4.0) | 2026-11-18 | APPROVED | Refactored Data Table of AD-06 with interactive pagination matching AD-03 and AD-05 across all 3 tabs (areas, plans, billing_rules). Integrated Kinetic Glass .ad06-card, semantic .ad06-table, docked .ad06-table-footer with record counts (Showing X / Y) and disabled Prev/Next buttons. Reset page state on tab switch and live search filtering. Removed artificial scroll lock and wheel interception for native buttery smooth vertical scrolling. Verified clean multi-device screenshots (Mobile 390, Tablet 768, Desktop 1440). Conformance: 100.0%, Alignment: 100.0%. Formally directed and approved by user. |
| Master Data Full Edit & Delete Support | Prototype Remediation Agent (v2.4.0) | 2026-11-18 | APPROVED | Implemented comprehensive Edit and Soft-Delete capabilities across all 3 master tabs (areas, plans, billing_rules) following /grill-me consensus. Soft-delete mechanism (is_active = false, is_deleted = true) preserves referential integrity with audit logging and reference impact notice modal. Compact action button pair ([Edit] + [Delete]) in Actions column, [Show Archived] toggle in toolbar with live archived counts, and record restoration ([Restore]). Integrated showEditBillingRuleModal with 11-field editing and business validation. Verified clean multi-device screenshots (Mobile 390, Tablet 768, Desktop 1440). Conformance: 100.0%, Alignment: 100.0%. Formally directed and approved by user. |
| Plans & Billing Rules Actions Icon Alignment | Prototype Remediation Agent (v2.4.0) | 2026-11-18 | APPROVED | Explicitly aligned and verified Edit and Delete action icons across Plans and Billing Rules tables. Unified button layout with Lucide pencil (12px) and trash (12px) SVGs, added sticky right-pinned positioning for the Actions column to guarantee visibility during horizontal scroll, and added pencil (16px) and close (14px) icons to the Billing Rule edit modal header. Captured full-page and interactive state screenshots for Baseline (Areas), Plans tab, and Billing Rules tab across Mobile (390px), Tablet (768px), and Desktop (1440px). Conformance: 100.0%, Alignment: 100.0%. Formally directed and approved by user. |
| Tab Icon Removal & Clean Typography Alignment | Prototype Remediation Agent (v2.4.0) | 2026-11-18 | APPROVED | Removed all tab icons from Master Data Management tabs (Areas, Plans, Billing Rules) per user feedback. Preserved clear count badges and active indicators with authentic typographic tab styling. Captured clean multi-device screenshots (Mobile 390px, Tablet 768px, Desktop 1440px) for all tabs. Conformance: 100.0%, Alignment: 100.0%. Formally directed and approved by user. |
| Drag Handle Table-Cell Box Model Alignment | Prototype Remediation Agent (v2.4.0) | 2026-11-18 | APPROVED | Fixed rogue horizontal underline under the drag & drop vertical grip icon. Converted drag handle cell from broken display: flex box model back to native table-cell with vertical-align: middle and text-align: center inside dedicated .col-drag class. Row bottom border now renders seamlessly and continuously across the entire width of the table. Verified on Areas and Plans tables across Desktop (1440px), Tablet (768px), and Mobile (390px). Conformance: 100.0%, Alignment: 100.0%. Formally directed and approved by user. |
