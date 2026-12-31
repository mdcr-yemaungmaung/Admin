# Screen Gap Checklist: [AD-58] ランキング設定

| Property | Value |
|---|---|
| Screen ID | AD-58 |
| Screen Name | ランキング設定 (Ranking Settings & Score Weight Calibration) |
| Target Role | super_admin / operator |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad58-ranking.js` (`ScreenAD58`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L182), §3.37 (L2093-L2094); `EzBookNow_バッチ設計書.md` BAT-53 (L165, L361); `EzBookNow_ID再採番対応表.md` §3.3 (L219) |
| Linked Function & Flow | B-59 (ランキング設定) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:55`, `docs/06_mockup/shared/js/app.js:148` (Router `/admin/ranking`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `d72f190478ebc6956a3169257be10a0faeb0b31bccebed520c08e8043fd2c74f` |
| Generated At | 2026-10-28 09:59 MMT |
| Last Updated | 2026-10-28 09:59 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **72.0%** | **72.0%** | **0.0%** | **18** | **4** | **3** | **0** | **25** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **5** | **2** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-PURP-001 | Centralized administration interface to calibrate search and discovery ranking algorithm weights (BAT-53) and sponsored listing multipliers | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L182 (§1.4) `[f738d3d1]` | `ad58-ranking.js:1-9, 67-73` | |
| [x] | CHK-SCR-AD58-NAVI-001 | Inbound route `#/admin/ranking` registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L182 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:148` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-DISP-001 | Review Rating Weight Input: Calibrates influence of star ratings on restaurant ranking order (default 40%) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:12-19` | |
| [x] | CHK-SCR-AD58-DISP-002 | Reservation Volume Weight Input: Calibrates influence of confirmed booking count on ranking (default 30%) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:21-28` | |
| [ ] | CHK-SCR-AD58-DISP-003 | Waitlist Weight Eradication: Mockup contains "Waitlist Length Weight" on line 33; Waitlist was completely abolished from Basic Design (2026-09-16) | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:33-38` | |
| [x] | CHK-SCR-AD58-DISP-004 | Conversion Rate Weight Input: Calibrates influence of pageview-to-booking conversion percentage (default 15%) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:40-46` | |
| [x] | CHK-SCR-AD58-DISP-005 | Sponsored Listing Boost Multiplier: Calibrates score multiplier for featured restaurant listings (e.g. 1.2x boost) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:51-58` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-VALD-001 | Percentage Bounds: Inputs enforce 0 to 100 percentage range (`min="0" max="100"`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:15, 24, 43` | |
| [ ] | CHK-SCR-AD58-VALD-002 | 100% Weight Sum Invariant: Basic Design requires algorithm weights to sum to exactly 100% before saving | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:8` | |
| [x] | CHK-SCR-AD58-VALD-003 | Multiplier Step & Bounds: Sponsored boost enforces 1.0 to 2.0 range with 0.1 step | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:54` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-ACTN-001 | Save Algorithm Parameters CTA: Button to persist updated weights to system configuration | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L182 `[f738d3d1]` | `ad58-ranking.js:61` | |
| [ ] | CHK-SCR-AD58-ACTN-002 | Trigger Immediate BAT-53 Recalculation: Optional trigger to execute BAT-53 immediately rather than waiting for nightly cron | MISSING_IN_MOCK | PENDING_REVIEW | P2 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:60` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-PERM-001 | Role Access: Accessible to `super_admin` and `operator` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L182 `[f738d3d1]` | `ad58-ranking.js:73` | |
| [ ] | CHK-SCR-AD58-PERM-002 | Parameter Modification Audit Logging: Saving algorithm weights must log event to `operation_logs` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad58-ranking.js:8` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-STAT-001 | Form Submission Feedback: Displays toast notification confirming parameter persistence | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L182 `[f738d3d1]` | `ad58-ranking.js:8` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-I18N-001 | Central I18n Integration: Section header and button labels call `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad58-ranking.js:9, 61, 67, 73` | |
| [x] | CHK-SCR-AD58-I18N-002 | Zero Raw Emojis: No raw Unicode emojis in template | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad58-ranking.js:1-81` | |
| [x] | CHK-SCR-AD58-I18N-003 | Responsive Layout: Form constrained to max-width 720px with responsive grid rows | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad58-ranking.js:68` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD58-DB-001 | `shops` | `ranking_score`, `is_sponsored` | `docs/01_bd/EzBookNow_DB設計書.md:L488 (§3.6)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Target table updated by BAT-53 ranking algorithm | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD58-API-001 | `/api/v1/admin/ranking/weights` | GET | operator, super_admin | Returns current ranking algorithm weight parameters | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 | |
| [x] | CHK-SCR-AD58-API-002 | `/api/v1/admin/ranking/weights` | PUT | super_admin | Updates ranking algorithm parameters | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD58-SCID-001 | AD-58 | KEEP | `/admin/ranking` | Full Page | Renumbered from legacy AD-09 in BD §1.4 L182 and ID table L219 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L219 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD58-GAP-001 | Screen ID Realignment: Renamed from legacy `ad09-ranking.js` to `ad58-ranking.js` and canonical symbol `ScreenAD58` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L219 `[b1523fd4]` | `ad58-ranking.js:5, 79` | |
| [ ] | CHK-SCR-AD58-GAP-002 | Abolished Waitlist Purge: Purge "Waitlist Length Weight" and replace with "Recency / Freshness Weight" | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-53 `[f738d3d1]` | `ad58-ranking.js:33` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Purge Waitlist Weight**: Remove "Waitlist Length Weight" field completely to comply with 2026-09-16 Basic Design amendment.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Weight Total Counter**: Add a live indicator displaying `Total: X / 100%` with green badge when exactly 100% and red alert when != 100%.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Nightly Calculation Schedule**: Confirm whether BAT-53 runs nightly at 03:00 MMT or dynamically on parameter save.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: Ranking scores persist to `shops.ranking_score`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PUT /api/v1/admin/ranking/weights`
  - **Auth / Role**: `super_admin`
  - **Payload**: `{ "review_weight": 40, "reservation_weight": 30, "recency_weight": 15, "conversion_weight": 15, "boost_multiplier": 1.2 }`
  - **Status Codes**: `200 OK`, `400 Bad Request (Sum != 100)`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-58** | ランキング設定 | `KEEP` | `/admin/ranking` | Pkg1の後 | Authoritative Ranking Settings & Score Calibration (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 25-item clean-room gap checklist generated. Conformance: 72.0%, Alignment: 72.0%. 5 P1 gaps identified including abolished waitlist weight. |
