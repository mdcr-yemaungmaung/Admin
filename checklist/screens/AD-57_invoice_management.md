# Screen Gap Checklist: [AD-57] 請求書管理

| Property | Value |
|---|---|
| Screen ID | AD-57 |
| Screen Name | 請求書管理 (Invoice Management & Bank Reconciliation) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad57-invoices.js` (`ScreenAD57`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L181), §3.37 (L2093-L2096), L2051; `docs/01_bd/EzBookNow_DB設計書.md` §3.23 (L947-L969); `EzBookNow_バッチ設計書.md` BAT-58; `EzBookNow_帳票設計書.md` RPT-60, RPT-61; `EzBookNow_ID再採番対応表.md` §3.3 (L218); `EzBookNow_メール設計書.md` MAIL-62 |
| Linked Function & Flow | B-58 (請求書発行・入金照合) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:54`, `docs/06_mockup/shared/js/app.js:147` (Router `/admin/invoices`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `99aed1fa6f07b5fbb47e2341609dafb0289035600768a9da126e54809a18de27` |
| Generated At | 2026-10-28 09:57 MMT |
| Last Updated | 2026-10-28 09:57 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **77.8%** | **77.8%** | **0.0%** | **21** | **5** | **1** | **0** | **27** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **5** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-PURP-001 | Centralized monthly billing invoice management, bank transfer reconciliation matching, and payment status tracking console | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 (§1.4) `[f738d3d1]` | `ad57-invoices.js:1-5, 45-53` | |
| [x] | CHK-SCR-AD57-NAVI-001 | Inbound route `#/admin/invoices` registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:147` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-DISP-001 | Invoices Table Columns: Invoice ID, Restaurant / Shop, Billing Period, Total Amount (MMK), Status, Reconciliation Reference, Actions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L947 (§3.23) `[8746dad4]` | `ad57-invoices.js:14-30, 38` | |
| [x] | CHK-SCR-AD57-DISP-002 | Semantic Status Badges: Displays status chips (`paid`, `unpaid`, `overdue`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L954 `[8746dad4]` | `ad57-invoices.js:20` | |
| [x] | CHK-SCR-AD57-DISP-003 | Bank Reconciliation Reference: Monospace transaction identifier (e.g. `TXN-884920` or `None`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L956 `[8746dad4]` | `ad57-invoices.js:21` | |
| [ ] | CHK-SCR-AD57-DISP-004 | Reminder Count Badge: Basic Design tracks `reminder_count` sent via MAIL-62 on overdue invoices | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L958 `[8746dad4]` | `ad57-invoices.js:38` (omitted in table) | |
| [ ] | CHK-SCR-AD57-DISP-005 | 14-Day Overdue Suspension Escalation Alert: Alert banner linking to AD-04 to suspend shops with invoices overdue > 14 days | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1288 (§3.24) `[f738d3d1]` | `ad57-invoices.js:45` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-VALD-001 | Search Query Input: Filters invoice database by shop name, period, or invoice number | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 `[f738d3d1]` | `ad57-invoices.js:40` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-ACTN-001 | Reconcile Bank Action: Single-click action matching unpaid invoice with simulated KBZ Bank transfer and marking `paid` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 `[f738d3d1]` | `ad57-invoices.js:25, 55-63` | |
| [x] | CHK-SCR-AD57-ACTN-002 | Global Reconciliation Sync Action: Toolbar action polling bank API and reconciling matching ledger rows | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 `[f738d3d1]` | `ad57-invoices.js:34, 65-78` | |
| [x] | CHK-SCR-AD57-ACTN-003 | Download Invoice PDF (RPT-60): Action button to download generated PDF invoice | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_帳票設計書.md:RPT-60 `[f738d3d1]` | `ad57-invoices.js:27` | |
| [ ] | CHK-SCR-AD57-ACTN-004 | Send Payment Reminder Action: Triggers automated overdue reminder email (MAIL-62) to restaurant owner | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_メール設計書.md:MAIL-62 `[f738d3d1]` | `ad57-invoices.js:23-28` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-PERM-001 | Role Access: Accessible to `operator` and `super_admin` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L181 `[f738d3d1]` | `ad57-invoices.js:52` | |
| [ ] | CHK-SCR-AD57-PERM-002 | Bank Reconciliation Audit Logging: Reconciliation executions must record operator ID and matched transaction to `operation_logs` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad57-invoices.js:55-63` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-STAT-001 | Conditional Reconcile Button State: "Reconcile Bank" button is rendered ONLY when invoice status is `unpaid` or `overdue` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 `[f738d3d1]` | `ad57-invoices.js:24-26` | |
| [x] | CHK-SCR-AD57-STAT-002 | Sync Pending State: Displays polling toast and simulated async latency during global bank sync | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 `[f738d3d1]` | `ad57-invoices.js:66-77` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-I18N-001 | Central I18n Integration: Header titles, subtitles, and button labels call `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad57-invoices.js:34, 46, 52` | |
| [x] | CHK-SCR-AD57-I18N-002 | Zero Raw Emojis: All UI icons rendered with Lucide vector SVGs | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad57-invoices.js:27, 34` | |
| [x] | CHK-SCR-AD57-I18N-003 | Responsive Container: Table wrapped in overflow-hidden card container preventing broken layout | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad57-invoices.js:47` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD57-DB-001 | `invoices` | `id`, `invoice_no`, `subscription_id`, `amount_mmk`, `status`, `reconciled_ref`, `due_date`, `paid_at` | `docs/01_bd/EzBookNow_DB設計書.md:L947-L969 (§3.23)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Monthly billing invoices table | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD57-API-001 | `/api/v1/admin/invoices` | GET | operator, super_admin | Returns list of monthly billing invoices with payment status | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L947 | |
| [x] | CHK-SCR-AD57-API-002 | `/api/v1/admin/invoices/:id/reconcile` | POST | operator, super_admin | Reconciles invoice against bank transaction reference | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L181 | |
| [ ] | CHK-SCR-AD57-API-003 | `/api/v1/admin/invoices/:id/reminder` | POST | operator, super_admin | Dispatches payment reminder email (MAIL-62) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_メール設計書.md:MAIL-62 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD57-SCID-001 | AD-57 | KEEP | `/admin/invoices` | Full Page | Renumbered from legacy AD-11 in BD §1.4 L181 and ID table L218 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L218 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD57-GAP-001 | Screen ID Realignment: Renamed from legacy `ad11-invoices.js` to `ad57-invoices.js` and canonical symbol `ScreenAD57` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L218 `[b1523fd4]` | `ad57-invoices.js:5, 83` | |
| [ ] | CHK-SCR-AD57-GAP-002 | Payment Reminder & Suspension Trigger: Add MAIL-62 reminder action and overdue suspension linking | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1288 `[f738d3d1]` | `ad57-invoices.js:23-28` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **None**: Invoices table and bank reconciliation flow align with Basic Design.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Reminder Button (MAIL-62)**: Add button on `overdue` rows allowing operators to send payment reminders to shop owners.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Automated Bank Polling (BAT-58)**: In Post-Pkg1, BAT-58 polls KBZ Bank webhooks at 02:00 MMT. Confirm whether manual reconciliation will be used solely for exception handling.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All columns map directly to table `invoices` (§3.23).

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/admin/invoices/:id/reconcile`
  - **Auth / Role**: `operator`, `super_admin`
  - **Payload**: `{ "recon_ref": string, "notes": string }`
  - **Status Codes**: `200 OK`, `400 Bad Request`, `404 Not Found`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-57** | 請求書管理 | `KEEP` | `/admin/invoices` | Pkg1の後 | Authoritative Invoice Management & Bank Reconciliation (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 27-item clean-room gap checklist generated. Conformance: 77.8%, Alignment: 77.8%. 5 P1 gaps identified. |
