# Screen Gap Checklist: [AD-51] 店舗審査・承認

| Property | Value |
|---|---|
| Screen ID | AD-51 |
| Screen Name | 店舗審査・承認 (Shop Review & Approval Queue) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad51-shop-review.js` (`ScreenAD51`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L175), §3.22 (L1095-L1219); `EzBookNow_ID再採番対応表.md` §3.3 (L212); `EzBookNow_メール設計書.md` MAIL-51, MAIL-52, MAIL-53 |
| Linked Function & Flow | B-51 (店舗審査・承認), S-11 (Shop Account Provisioning) / FL-04, FL-05 |
| Loaded From | `docs/06_mockup/admin/index.html:48`, `docs/06_mockup/shared/js/app.js:137` (Router `/admin/shop-review`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `6fd32cca9c439616554b5b8aa5fb805473f8686efad6d90c7c0e0db20a0718a7` |
| Generated At | 2026-10-28 09:45 MMT |
| Last Updated | 2026-10-28 09:45 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **94.7%** | **94.7%** | **0.0%** | **36** | **2** | **0** | **0** | **38** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **2** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-PURP-001 | 2-Stage operator verification queue for reviewing incoming shop partner onboarding applications | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1095 (§3.22) `[f738d3d1]` | `ad51-shop-review.js:1-11, 497-505` | |
| [x] | CHK-SCR-AD51-PURP-002 | Enables operator approval, return for revision, or rejection of partner restaurant applications | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1120-L1139 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:782-796, 1103-1243` | |
| [x] | CHK-SCR-AD51-NAVI-001 | Inbound routing via `#/admin/shop-review` (and aliases `#/admin/shops`, `#/admin/applications`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L175, L212 `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:137-139` | |
| [x] | CHK-SCR-AD51-NAVI-002 | Quick back navigation button from Detail view returning to Applications Queue list | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1098 (§3.22) `[f738d3d1]` | `ad51-shop-review.js:863-866` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-DISP-001 | 4 KPI Summary Cards: Pending Queue, Approved Shops, Rejected / Revision, Average Verification Time (SLA Target < 4 Hours) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1100-L1115 (§3.22.1) `[f738d3d1]` | `ad51-shop-review.js:508-552` | |
| [x] | CHK-SCR-AD51-DISP-002 | Application Queue List: Full-width cards with 3 visual zones (Zone A: Identity & Status, Zone B: Applicant Metadata, Zone C: Submitted info & Review CTA) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1105-L1118 (§3.22.1) `[f738d3d1]` | `ad51-shop-review.js:613-666` | |
| [x] | CHK-SCR-AD51-DISP-003 | Fraud History Match Warning Banner: Displays prominent red warning if applicant phone or email matches a previously rejected application | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1125 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:691-716` | |
| [x] | CHK-SCR-AD51-DISP-004 | Applicant Profile Grid: 4 information cards showing Applicant Name, Contact Phone, Contact Email (with verified badge), Location Zone | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1122 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:734-739` | |
| [x] | CHK-SCR-AD51-DISP-005 | Business Description card: Displays restaurant concept, seating capacity, cuisine specialties | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1123 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:741-749` | |
| [x] | CHK-SCR-AD51-DISP-006 | Document Inspector Canvas: Visual rendering of Official Business License, Commercial Tax Certificate, Premises Lease Agreement | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1140-L1153 (§3.22.3) `[f738d3d1]` | `ad51-shop-review.js:833-857` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-VALD-001 | Search Query input filtering shop name (EN/MM), applicant name, contact phone, contact email, reference code | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1110 (§3.22.1) `[f738d3d1]` | `ad51-shop-review.js:472-482, 556-563` | |
| [x] | CHK-SCR-AD51-VALD-002 | Area Filter dropdown accepting active township zones (`areas` master) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1111 (§3.22.1) `[f738d3d1]` | `ad51-shop-review.js:565-568` | |
| [x] | CHK-SCR-AD51-VALD-003 | Status Filter dropdown supporting `ALL`, `pending`, `active`, `rejected`, `revision` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1112 (§3.22.1) `[f738d3d1]` | `ad51-shop-review.js:570-576` | |
| [x] | CHK-SCR-AD51-VALD-004 | Sort Order dropdown (Oldest First for SLA priority vs Newest First) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1113 (§3.22.1) `[f738d3d1]` | `ad51-shop-review.js:486-490, 578-581` | |
| [x] | CHK-SCR-AD51-VALD-005 | Mandatory Decision Comment on Rejection or Revision: Validates that decision comment is non-empty before permitting submission | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1134 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:1109-1112` | |
| [ ] | CHK-SCR-AD51-VALD-006 | Application Number Format Validation: Enforces `A{YYYYMMDD}-{Base32 6 digits}` format for applicant reference numbers | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1892 (§3.36) `[f738d3d1]` | `ad51-shop-review.js:622` (uses APP-2026 fallback) | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-ACTN-001 | Quick Rejection / Return Reason Templates: Dropdown inserting bilingual EN/MM text for 4 standard reasons (Blurry license, Address mismatch, Invalid contact, Incompatible category) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1131-L1136 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:28-57, 763-771, 1055-1063` | |
| [x] | CHK-SCR-AD51-ACTN-002 | Document Inspector Controls: Zoom Out (-20%), Zoom In (+20%, 50%~200% bounds), and Rotate 90 degrees | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1142 (§3.22.3) `[f738d3d1]` | `ad51-shop-review.js:816-825, 914-915` | |
| [x] | CHK-SCR-AD51-ACTN-003 | Generate Signed URL: Dispatches signed token request to Supabase Storage with 1-hour validity and provides Copy URL and Open URL actions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1144 (§3.22.3) `[f738d3d1]` | `ad51-shop-review.js:917-1053` | |
| [x] | CHK-SCR-AD51-ACTN-004 | Decision Action Trigger: "Reject", "Return for Revision", and "Approve & Create Shop" open confirmation modal | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1128-L1138 (§3.22.2) `[f738d3d1]` | `ad51-shop-review.js:782-795, 1103-1193` | |
| [x] | CHK-SCR-AD51-ACTN-005 | Decision Execution: Updates status to `active`/`approved`, `rejected`, or `revision`, sets timestamp and operator ID, and logs to `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1138, L1215 `[f738d3d1]` | `ad51-shop-review.js:1196-1243` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-PERM-001 | Role Access: Accessible to `operator` and `super_admin` roles; denied to unauthenticated guests | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L1096 `[f738d3d1]` | `ad51-shop-review.js:1204-1206` | |
| [x] | CHK-SCR-AD51-PERM-002 | Operator Audit Identification: Decision execution records operator identity from active session to `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1215 (§3.22.4) `[f738d3d1]` | `ad51-shop-review.js:1204-1234` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-STAT-001 | List View vs Detail View State: Cleanly alternates between queue overview and detailed application inspection | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1098 `[f738d3d1]` | `ad51-shop-review.js:498, 683` | |
| [x] | CHK-SCR-AD51-STAT-002 | Empty Queue State: Renders dedicated placeholder illustration when no applications match search or filter | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1119 `[f738d3d1]` | `ad51-shop-review.js:670-675` | |
| [x] | CHK-SCR-AD51-STAT-003 | Detail View Tab State: Switches between "Overview & Decision" and "Documents Inspector" without losing input | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1120, L1140 `[f738d3d1]` | `ad51-shop-review.js:886-901` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-NOTI-001 | Rejection Email Dispatch Notice: Notifies applicant with MAIL-52 rejection reason upon rejection execution | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メール設計書.md:MAIL-52 `[f738d3d1]` | `ad51-shop-review.js:1127-1130, 1237` | |
| [x] | CHK-SCR-AD51-NOTI-002 | Revision Request Email Dispatch Notice: Notifies applicant with MAIL-53 revision details upon return execution | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メール設計書.md:MAIL-53 `[f738d3d1]` | `ad51-shop-review.js:1132-1135, 1237` | |
| [x] | CHK-SCR-AD51-I18N-001 | Bilingual Localization (EN / MM): All headers, labels, KPI titles, badges, and rejection templates localize dynamically | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54, L1097 `[f738d3d1]` | `ad51-shop-review.js:28-57, 502-552, 616-620` | |
| [x] | CHK-SCR-AD51-I18N-002 | Zero Raw Emojis: All icons rendered via `Components.icon()` Lucide vector SVGs | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad51-shop-review.js:59-65, 511, 522, 533, 544` | |
| [x] | CHK-SCR-AD51-I18N-003 | Responsive Layout: 4-tier responsive behavior (collapsing KPI grid, responsive app cards, stacked detail grids) | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad51-shop-review.js:112-122, 296-302, 434-438` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD51-DB-001 | `shops` | `id`, `name`, `status`, `area_id`, `created_at`, `approved_at`, `approved_by` | `docs/01_bd/EzBookNow_DB設計書.md:L488 (§3.6)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Evaluates shop application records and review statuses | |
| [x] | CHK-SCR-AD51-DB-002 | `operation_logs` | `actor_id`, `actor_type`, `action`, `target_id`, `details` | `docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Records approval, revision, and rejection operator audits | |
| [x] | CHK-SCR-AD51-DB-003 | `areas` | `code`, `name`, `name_mm`, `region`, `is_active` | `docs/01_bd/EzBookNow_DB設計書.md:L384 (§3.4)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Populates township zone filter and display names | |
| [ ] | CHK-SCR-AD51-DB-004 | `shop_applications` | `application_no`, `documents_jsonb`, `applicant_name`, `applicant_phone`, `applicant_email` | `docs/01_bd/EzBookNow_DB設計書.md:L495` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | Store application document attachments and verification states | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD51-API-001 | `/api/v1/admin/shop-applications` | GET | operator, super_admin | Returns paginated list of shop partner applications with status and SLA metrics | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1100 (§3.22.1) | |
| [x] | CHK-SCR-AD51-API-002 | `/api/v1/admin/shop-applications/:id/decision` | POST | operator, super_admin | Submits review decision (`approved`, `revision`, `rejected`) with mandatory comment and dispatches email | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1138 (§3.22.2) | |
| [x] | CHK-SCR-AD51-API-003 | `/api/v1/admin/storage/sign-url` | POST | operator, super_admin | Generates secure signed URL for license, tax, and lease agreement inspection with 1-hour expiration | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1144 (§3.22.3) | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD51-SCID-001 | AD-51 | KEEP | `/admin/shop-review` | Full Page | Renumbered from legacy AD-02 in BD §1.4 L175 and ID table L212 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L212 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD51-GAP-001 | Screen ID Realignment: Renamed from legacy `ad02-shop-review.js` to `ad51-shop-review.js` and canonical symbol `ScreenAD51` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L212 `[b1523fd4]` | `ad51-shop-review.js:13, 1269` | |
| [x] | CHK-SCR-AD51-GAP-002 | Fraud warning detection matching prior rejected phone or email | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1125 `[f738d3d1]` | `ad51-shop-review.js:691-716` | |
| [x] | CHK-SCR-AD51-GAP-003 | Supabase Storage Signed URL generation with token expiry simulation | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1144 `[f738d3d1]` | `ad51-shop-review.js:917-1053` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **None**: All elements on AD-51 correspond directly to authorized Basic Design specifications in §3.22.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Application Number Format Generator**: Ingest canonical `application_no` pattern (`A{YYYYMMDD}-{Base32 6 digits}`) into mock data generators to replace legacy `APP-2026` slugs.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **SLA Priority Queue Alerting**: In §3.22.1, applications exceeding 4 hours in pending queue trigger escalation alerts. Confirm whether push notification or SMS alert to on-duty operator is required in Post-Pkg1.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All data attributes on AD-51 map directly to existing columns in `shops`, `areas`, and `operation_logs`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/admin/shop-applications/:id/decision`
  - **Auth / Role**: `operator`, `super_admin`
  - **Payload**: `{ "decision": "approved" | "revision" | "rejected", "comment": string, "template_key": string }`
  - **Status Codes**: `200 OK`, `400 Bad Request (Comment Required)`, `401 Unauthorized`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-51** | 店舗審査・承認 | `KEEP` | `/admin/shop-review` | Pkg1の後 | Authoritative Shop Review & Approval Queue (BD §1.4, §3.22) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | PENDING_REVIEW | Full 38-item clean-room gap checklist generated with 94.7% Basic Design conformance. Zero P0 blockers. |
