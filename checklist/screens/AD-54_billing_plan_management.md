# Screen Gap Checklist: [AD-54] 課金・プラン管理

| Property | Value |
|---|---|
| Screen ID | AD-54 |
| Screen Name | 課金・プラン管理 (Billing & Subscription Plan Management) |
| Target Role | super_admin / operator |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad54-billing.js` (`ScreenAD54`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L178), §3.37 (L2093-L2095); `docs/01_bd/EzBookNow_DB設計書.md` §3.36-3.38; `EzBookNow_ID再採番対応表.md` §3.3 (L215) |
| Linked Function & Flow | B-55 (課金・プラン管理) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:51`, `docs/06_mockup/shared/js/app.js:142` (Router `/admin/billing`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `c2c36151a8a566d89cc4a44adb5a6d5f9f61b5c1ad1027653580905aa25d9a98` |
| Generated At | 2026-10-28 09:51 MMT |
| Last Updated | 2026-10-28 09:51 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **66.7%** | **66.7%** | **0.0%** | **20** | **6** | **4** | **0** | **30** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **8** | **2** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-PURP-001 | Centralized administration console for shop subscription contracts, billing statuses, manual offline payment confirmations, and plan changes | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L178 (§1.4) `[f738d3d1]` | `ad54-billing.js:1-5, 40-48` | |
| [x] | CHK-SCR-AD54-NAVI-001 | Inbound route `#/admin/billing` (and alias `#/admin/plans`) registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L178 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:142-143` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-DISP-001 | Subscription Contracts Table: Displays Contract ID, Restaurant / Shop Name, Monthly Base Price, Status, Last Payout Date, and Actions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1140 (§3.37) `[8746dad4]` | `ad54-billing.js:14-30` | |
| [ ] | CHK-SCR-AD54-DISP-002 | Authoritative Plan Tier Display: Basic Design establishes `Starter` (0 MMK, 75 quota) and `Standard` (70,000 MMK, unlimited) tiers; mockup uses legacy `Core`, `Growth`, `Enterprise` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1255 (§3.24) `[f738d3d1]` | `ad54-billing.js:7-10, 18, 99-101` | |
| [x] | CHK-SCR-AD54-DISP-003 | Status Badge: Displays semantic status badges (`paid`, `unpaid`, `overdue`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1972 (§3.36) `[f738d3d1]` | `ad54-billing.js:20` | |
| [ ] | CHK-SCR-AD54-DISP-004 | Monthly Quota & Usage Progress: Basic Design tracks monthly completed visits against quota from `subscription_usages` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L1155 (§3.38) `[8746dad4]` | `ad54-billing.js:34` (missing usage column) | |
| [ ] | CHK-SCR-AD54-DISP-005 | Free Trial Status & Expiry: Displays 60-day Free Trial status (`is_trial=TRUE`) and days remaining | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1274 (§3.24) `[f738d3d1]` | `ad54-billing.js:7-11` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-VALD-001 | Search Input: Filter shop contracts by name or contract ID | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1970 (§3.36) `[f738d3d1]` | `ad54-billing.js:36` | |
| [ ] | CHK-SCR-AD54-VALD-002 | Plan Selection Dropdown: Must offer `Starter` (0 MMK) and `Standard` (70,000 MMK) with additional shop add-ons (50,000 MMK) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1266 (§3.24) `[f738d3d1]` | `ad54-billing.js:98-102` | |
| [ ] | CHK-SCR-AD54-VALD-003 | Plan Downgrade Constraint: Blocking downgrade from Standard to Starter if owned shop count exceeds 1 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1985 (§3.36) `[f738d3d1]` | `ad54-billing.js:117-127` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-ACTN-001 | Manual Payment Action: Opens modal to confirm receipt of offline / bank transfer payment and updates status to `paid` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1982 (§3.36) `[f738d3d1]` | `ad54-billing.js:25, 50-84` | |
| [x] | CHK-SCR-AD54-ACTN-002 | Change Plan Action: Opens modal to adjust subscription tier and updates contract pricing | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1984 (§3.36) `[f738d3d1]` | `ad54-billing.js:27, 86-127` | |
| [ ] | CHK-SCR-AD54-ACTN-003 | Export Monthly Usages CSV Action: Button to export RPT-08 billing CSV for accounting reconciliation | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1995 (§3.36) `[f738d3d1]` | `ad54-billing.js:33` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-PERM-001 | Role Access: Accessible to `super_admin` and `operator` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L178 `[f738d3d1]` | `ad54-billing.js:47` | |
| [ ] | CHK-SCR-AD54-PERM-002 | Plan Modification Privilege: Plan changes and offline write-offs restricted to `super_admin` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1984 (§3.36) `[f738d3d1]` | `ad54-billing.js:86` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-STAT-001 | Normal Operational State: Displays active contract rows with conditional action buttons based on status | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1971 `[f738d3d1]` | `ad54-billing.js:24-28` | |
| [x] | CHK-SCR-AD54-STAT-002 | Modal Dismissal State: Supports backdrop click and close button dismissals | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1982 `[f738d3d1]` | `ad54-billing.js:53, 89` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-I18N-001 | I18n Central Integration: Header, badges, and action labels use `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad54-billing.js:25, 27, 41, 47, 56` | |
| [ ] | CHK-SCR-AD54-I18N-002 | Raw Emoji Prohibition: Mockup uses raw Unicode emoji `📅` on line 21; must be replaced with `Components.icon('calendar', 14)` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad54-billing.js:21` (`📅 ${c.lastPayment}`) | |
| [x] | CHK-SCR-AD54-I18N-003 | Responsive Table Container: Overflow-hidden card container preventing broken horizontal viewport overflow | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad54-billing.js:42` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD54-DB-001 | `subscriptions` | `id`, `owner_id`, `plan_id`, `status`, `trial_ends_at`, `current_period_start`, `current_period_end` | `docs/01_bd/EzBookNow_DB設計書.md:L1135 (§3.37)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Subscription contract records | |
| [x] | CHK-SCR-AD54-DB-002 | `shop_plans` | `id`, `code`, `name`, `monthly_price_mmk`, `monthly_reservation_quota`, `overage_price_mmk` | `docs/01_bd/EzBookNow_DB設計書.md:L1120 (§3.36)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Shop plan definitions | |
| [ ] | CHK-SCR-AD54-DB-003 | `subscription_usages` | `subscription_id`, `month`, `completed_visits`, `quota`, `overage_visits`, `total_amount_mmk` | `docs/01_bd/EzBookNow_DB設計書.md:L1155 (§3.38)` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | Monthly usage records | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD54-API-001 | `/api/v1/admin/subscriptions` | GET | operator, super_admin | Returns list of subscription contracts with plan, pricing, and billing statuses | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1970 | |
| [x] | CHK-SCR-AD54-API-002 | `/api/v1/admin/subscriptions/:id/manual-payment` | POST | super_admin | Records offline payment receipt and marks contract paid | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1982 | |
| [x] | CHK-SCR-AD54-API-003 | `/api/v1/admin/subscriptions/:id/plan` | PATCH | super_admin | Updates subscription plan tier effective next billing cycle | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L1984 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD54-SCID-001 | AD-54 | KEEP | `/admin/billing` | Full Page | Renumbered from legacy AD-06 in BD §1.4 L178 and ID table L215 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L215 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD54-GAP-001 | Screen ID Realignment: Renamed from legacy `ad06-billing.js` to `ad54-billing.js` and canonical symbol `ScreenAD54` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L215 `[b1523fd4]` | `ad54-billing.js:5, 132` | |
| [ ] | CHK-SCR-AD54-GAP-002 | Plan Model Alignment: Replace deprecated "Growth" and "Core" with canonical "Starter" and "Standard" plans | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1255 `[f738d3d1]` | `ad54-billing.js:7-10` | |
| [ ] | CHK-SCR-AD54-GAP-003 | Raw Emoji Elimination: Replace raw `📅` emoji with Lucide calendar icon | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad54-billing.js:21` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Deprecate Core / Growth / Enterprise Tiers**: Remove outdated plan tier names from dropdown and mock data; align with Basic Design §3.24 Starter (0 MMK) and Standard (70,000 MMK).

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Quota & Overage Tracking**: Add monthly completed visits and overage calculation display from `subscription_usages`.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Plan Change Effective Timing**: Basic Design §3.36 dictates that plan changes take effect on the 1st of the subsequent calendar month (`effective_from`). Confirm whether immediate mid-cycle upgrades should be permitted in Post-Pkg1.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All fields exist in tables `subscriptions` (§3.37), `shop_plans` (§3.36), and `subscription_usages` (§3.38).

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/admin/subscriptions/:id/transition-paid`
  - **Auth / Role**: `super_admin`
  - **Payload**: `{ "plan_id": "standard", "paid_start_date": "YYYY-MM-DD" }`
  - **Status Codes**: `200 OK`, `400 Bad Request`, `403 Forbidden`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-54** | 課金・プラン管理 | `KEEP` | `/admin/billing` | Pkg1の後 | Authoritative Billing & Plan Management (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 30-item clean-room gap checklist generated. Conformance: 66.7%, Alignment: 66.7%. 8 P1 gaps identified including plan tier conflict and raw emoji. |
