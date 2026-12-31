# Screen Gap Checklist: [AD-56] 返金管理

| Property | Value |
|---|---|
| Screen ID | AD-56 |
| Screen Name | 返金管理 (Refund Management & Payment Gateway Reconciliation) |
| Target Role | operator (threshold capped) / super_admin (unlimited) |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad56-refunds.js` (`ScreenAD56`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L180), §3.23 (L1220-L1230); `docs/01_bd/EzBookNow_DB設計書.md` §3.22 (L928-L946); `EzBookNow_ID再採番対応表.md` §3.3 (L217); `EzBookNow_メール設計書.md` MAIL-58 |
| Linked Function & Flow | B-57 (返金管理) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:53`, `docs/06_mockup/shared/js/app.js:146` (Router `/admin/refunds`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `ab41488316283b38665fa2bb2025d6839cf2e576b50cf3f83315cf2eebb5d7d0` |
| Generated At | 2026-10-28 09:55 MMT |
| Last Updated | 2026-10-28 09:55 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **71.4%** | **71.4%** | **0.0%** | **20** | **5** | **3** | **0** | **28** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **6** | **2** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-PURP-001 | Centralized administration queue to review, approve, and execute customer booking deposit refunds via payment gateways | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1220 (§3.23) `[f738d3d1]` | `ad56-refunds.js:1-5, 36-42` | |
| [x] | CHK-SCR-AD56-NAVI-001 | Inbound route `#/admin/refunds` registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L180 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:146` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-DISP-001 | Refund Queue Table: Displays Refund ID, Reservation ID, Restaurant Name, Customer Name, Amount Due, Status, Requested Date, and Actions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1222 (§3.23) `[f738d3d1]` | `ad56-refunds.js:9-26` | |
| [x] | CHK-SCR-AD56-DISP-002 | Amount Due Formatting: Currency formatting in MMK with error color accent for visibility | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1223 `[f738d3d1]` | `ad56-refunds.js:15` | |
| [x] | CHK-SCR-AD56-DISP-003 | Semantic Status Badges: Displays status chips (`requested`, `approved`, `refunded`, `rejected`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L933 (§3.22) `[8746dad4]` | `ad56-refunds.js:16` | |
| [ ] | CHK-SCR-AD56-DISP-004 | Payment Gateway Provider Column: Basic Design schema tracks `gateway` (`kbzpay`, `wavemoney`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L932 `[8746dad4]` | `ad56-refunds.js:29` (missing gateway column) | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-VALD-001 | Search Query Filter: Table search filtering by customer name, reservation ID, or refund ID | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1221 `[f738d3d1]` | `ad56-refunds.js:31` | |
| [ ] | CHK-SCR-AD56-VALD-002 | Operator Threshold Constraint: In Basic Design §3.23, operators can approve refunds up to 100,000 MMK; higher amounts require `super_admin` approval | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1225 (§3.23) `[f738d3d1]` | `ad56-refunds.js:46-58` | |
| [ ] | CHK-SCR-AD56-VALD-003 | Mandatory Rejection Reason: Requires operator explanation before rejecting refund request | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1227 (§3.23) `[f738d3d1]` | `ad56-refunds.js:19-24` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-ACTN-001 | Execute Refund Action: Triggers confirmation modal detailing amount and payment gateway connection | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1224 (§3.23) `[f738d3d1]` | `ad56-refunds.js:21, 45-58` | |
| [x] | CHK-SCR-AD56-ACTN-002 | Release Hold Confirmation: Confirms payout with gateway API and transitions status to `approved` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1224 (§3.23) `[f738d3d1]` | `ad56-refunds.js:60-78` | |
| [ ] | CHK-SCR-AD56-ACTN-003 | Reject Refund Request Action: Action button to deny refund request with notification | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1227 (§3.23) `[f738d3d1]` | `ad56-refunds.js:19` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-PERM-001 | Role Access: Accessible to `operator` and `super_admin` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L180 `[f738d3d1]` | `ad56-refunds.js:42` | |
| [x] | CHK-SCR-AD56-PERM-002 | Refund Execution Audit Trail: Executing refund automatically logs `refund_executed` in `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad56-refunds.js:66-74` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-STAT-001 | Dynamic Row Action State: "Execute Refund" button is rendered ONLY when status is `requested` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1222 `[f738d3d1]` | `ad56-refunds.js:20-22` | |
| [x] | CHK-SCR-AD56-STAT-002 | Toast Feedback State: Shows success toast with gateway payout confirmation details upon execution | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1224 `[f738d3d1]` | `ad56-refunds.js:75` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-I18N-001 | I18n Dictionary Integration: Header titles, subtitles, and button labels reference central `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad56-refunds.js:21, 36, 42, 49` | |
| [ ] | CHK-SCR-AD56-I18N-002 | Raw Emoji Prohibition Violation: Line 17 contains raw Unicode emoji `📅`; must be replaced with `Components.icon('calendar', 14)` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad56-refunds.js:17` (`<td>📅 ${ref.requestedAt}</td>`) | |
| [x] | CHK-SCR-AD56-I18N-003 | Responsive Container: Data table wrapped in card container preventing overflow | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad56-refunds.js:37` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD56-DB-001 | `refunds` | `id`, `reservation_id`, `amount`, `status`, `requested_at`, `approved_at`, `processed_by` | `docs/01_bd/EzBookNow_DB設計書.md:L928-L946 (§3.22)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Gateway refund requests table | |
| [x] | CHK-SCR-AD56-DB-002 | `operation_logs` | `actor_id`, `actor_type`, `action`, `target_name`, `details` | `docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Operator refund audit trail | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD56-API-001 | `/api/v1/admin/refunds` | GET | operator, super_admin | Returns refund requests queue | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1220 | |
| [x] | CHK-SCR-AD56-API-002 | `/api/v1/admin/refunds/:id/execute` | POST | operator, super_admin | Executes gateway refund and triggers customer notification | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1224 | |
| [ ] | CHK-SCR-AD56-API-003 | `/api/v1/admin/refunds/:id/reject` | POST | super_admin | Rejects refund request with reason | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1227 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD56-SCID-001 | AD-56 | KEEP | `/admin/refunds` | Full Page | Renumbered from legacy AD-14 in BD §1.4 L180 and ID table L217 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L217 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD56-GAP-001 | Screen ID Realignment: Renamed from legacy `ad14-refunds.js` to `ad56-refunds.js` and canonical symbol `ScreenAD56` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L217 `[b1523fd4]` | `ad56-refunds.js:5, 83` | |
| [ ] | CHK-SCR-AD56-GAP-002 | Raw Emoji Elimination: Replace raw `📅` emoji on line 17 with Lucide vector SVG | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad56-refunds.js:17` | |
| [ ] | CHK-SCR-AD56-GAP-003 | Operator Threshold Gating: Basic Design enforces 100,000 MMK threshold limit for operators | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1225 `[f738d3d1]` | `ad56-refunds.js:20-22` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Purge Raw Emoji**: Remove raw Unicode calendar icon `📅` on line 17 and use `Components.icon('calendar', 14)`.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Operator Threshold Warning**: Display an escalation badge on refund rows > 100,000 MMK indicating that `super_admin` authorization is required.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Partial Refund Policy**: Basic Design §3.23 mentions partial refund support for modified party sizes. Confirm whether partial refund amount inputs should be exposed in the execution modal.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All columns map cleanly to table `refunds` (§3.22).

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/admin/refunds/:id/execute`
  - **Auth / Role**: `operator` (<= 100k MMK) / `super_admin` (> 100k MMK)
  - **Payload**: `{ "amount": number, "gateway_ref": string, "notes": string }`
  - **Status Codes**: `200 OK`, `400 Bad Request`, `403 Forbidden (Threshold Exceeded)`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-56** | 返金管理 | `KEEP` | `/admin/refunds` | Pkg1の後 | Authoritative Refund Management (BD §1.4, §3.23) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 28-item clean-room gap checklist generated. Conformance: 71.4%, Alignment: 71.4%. 6 P1 gaps identified including operator threshold and raw emoji. |
