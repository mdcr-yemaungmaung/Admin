# Screen Gap Checklist: [AD-60] ポイント管理

| Property | Value |
|---|---|
| Screen ID | AD-60 |
| Screen Name | ポイント管理 (Loyalty Points & Membership Management) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad60-points.js` (`ScreenAD60`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L184), §3.37 (L2093); `docs/01_bd/EzBookNow_DB設計書.md` §3.30 (L1085-L1101); `EzBookNow_バッチ設計書.md` BAT-65; `EzBookNow_帳票設計書.md` RPT-66; `EzBookNow_ID再採番対応表.md` §3.3 (L221) |
| Linked Function & Flow | ポイント管理 (運営) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:57`, `docs/06_mockup/shared/js/app.js:150` (Router `/admin/points`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `4fe6f015718c83f58062508892383803d0fad8b26b91dbd89a1764ac5757cc6c` |
| Generated At | 2026-10-28 10:03 MMT |
| Last Updated | 2026-10-28 10:03 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **75.0%** | **75.0%** | **0.0%** | **18** | **5** | **1** | **0** | **24** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **5** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-PURP-001 | Centralized administration console for configuring platform loyalty point expiration periods, redemption conversion ratios, and anti-fraud velocity limits | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L184 (§1.4) `[f738d3d1]` | `ad60-points.js:1-5, 54-61` | |
| [x] | CHK-SCR-AD60-NAVI-001 | Inbound route `#/admin/points` (and alias `#/admin/settings`) registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L184 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:150-151` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-DISP-001 | Total Points Issued KPI Card: Displays total cumulative loyalty points credited across active user base (e.g. `124,500 PTS`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1085 (§3.30) `[8746dad4]` | `ad60-points.js:9` | |
| [x] | CHK-SCR-AD60-DISP-002 | Points Redeemed KPI Card: Displays points redeemed for booking discounts and conversion percentage (e.g. `42,900 PTS, 34.4%`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1085 (§3.30) `[8746dad4]` | `ad60-points.js:10` | |
| [x] | CHK-SCR-AD60-DISP-003 | Fraud Alerts Queue KPI Card: Displays count of anomalous loyalty generation alerts flagged by velocity monitors | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1085 (§3.30) `[8746dad4]` | `ad60-points.js:11` | |
| [ ] | CHK-SCR-AD60-DISP-004 | Fraud Alerts CTA Link: Action button on Fraud Alerts tile linking directly to filtered suspicious user accounts in AD-05 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L1615 (§3.32) `[f738d3d1]` | `ad60-points.js:11` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-VALD-001 | Global Expiry Period Selector: Dropdown configuring point validity (`1 Year`, `2 Years`, `Never`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_バッチ設計書.md:BAT-65 `[f738d3d1]` | `ad60-points.js:21-27` | |
| [x] | CHK-SCR-AD60-VALD-002 | Redemption Cash Conversion Ratio: Paired numeric inputs defining points-to-MMK exchange rate (default `10 Points = 100 MMK`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1088 `[8746dad4]` | `ad60-points.js:29-37` | |
| [x] | CHK-SCR-AD60-VALD-003 | Anti-Fraud Detection Toggle: Checkbox activating velocity threshold monitoring across booking accounts | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1095 `[8746dad4]` | `ad60-points.js:40-46` | |
| [ ] | CHK-SCR-AD60-VALD-004 | Daily Point Velocity Limit Input: Numeric constraint setting maximum points a single customer can earn per 24-hour cycle | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L1095 `[8746dad4]` | `ad60-points.js:40` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-ACTN-001 | Save Configuration CTA: Button persisting loyalty parameters to platform database | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L184 `[f738d3d1]` | `ad60-points.js:49` | |
| [ ] | CHK-SCR-AD60-ACTN-002 | Download Points Ledger Summary (RPT-66): Button in header to export points issuance and liability report in PDF | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_帳票設計書.md:RPT-66 `[f738d3d1]` | `ad60-points.js:55` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-PERM-001 | Role Access: Accessible to `super_admin` and `operator` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L184 `[f738d3d1]` | `ad60-points.js:62` | |
| [ ] | CHK-SCR-AD60-PERM-002 | Loyalty Configuration Audit Trail: Modifying conversion ratios or expiry terms must record audit entry to `operation_logs` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad60-points.js:16` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-STAT-001 | Form Submission Feedback: Displays toast notification confirming loyalty rule updates | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L184 `[f738d3d1]` | `ad60-points.js:16` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-I18N-001 | Central I18n Integration: Page headers, section titles, and action buttons call `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad60-points.js:17, 49, 55, 62` | |
| [x] | CHK-SCR-AD60-I18N-002 | Zero Raw Emojis: All icons rendered via `Components.kpiCard` using Lucide vector SVGs | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad60-points.js:9-11` | |
| [x] | CHK-SCR-AD60-I18N-003 | Responsive Layout: Form centered at max-width 720px with responsive 3-column KPI card grid | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad60-points.js:8, 57` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD60-DB-001 | `loyalty_points` | `id`, `user_id`, `points`, `type`, `expires_at`, `created_at` | `docs/01_bd/EzBookNow_DB設計書.md:L1085-L1101 (§3.30)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | User loyalty points ledger | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD60-API-001 | `/api/v1/admin/points/summary` | GET | operator, super_admin | Returns cumulative points issued, redeemed, and active liability | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L1085 | |
| [x] | CHK-SCR-AD60-API-002 | `/api/v1/admin/points/rules` | PUT | super_admin | Updates point expiration period and redemption exchange ratio | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L184 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD60-SCID-001 | AD-60 | KEEP | `/admin/points` | Full Page | Renumbered from legacy AD-13 in BD §1.4 L184 and ID table L221 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L221 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD60-GAP-001 | Screen ID Realignment: Renamed from legacy `ad13-points.js` to `ad60-points.js` and canonical symbol `ScreenAD60` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L221 `[b1523fd4]` | `ad60-points.js:5, 68` | |
| [ ] | CHK-SCR-AD60-GAP-002 | Velocity Limits Integration: Ingest daily point earning ceiling input to mitigate fraud | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L1095 `[8746dad4]` | `ad60-points.js:40` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **None**: All fields support loyalty rule governance.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Velocity Limit Inputs**: Add numeric inputs defining the maximum points an account may acquire per 24-hour cycle.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Batch Expiration Job (BAT-65)**: In Post-Pkg1, BAT-65 runs daily at 00:00 MMT to expire points older than the configured expiry period. Confirm whether email notifications should precede expiration by 30 days.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All data attributes map to `loyalty_points` (§3.30) and `system_settings`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PUT /api/v1/admin/points/rules`
  - **Auth / Role**: `super_admin`
  - **Payload**: `{ "expiry_years": number, "points_ratio": number, "cash_ratio": number, "anti_fraud_enabled": boolean, "daily_velocity_limit": number }`
  - **Status Codes**: `200 OK`, `400 Bad Request`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-60** | ポイント管理 | `KEEP` | `/admin/points` | Pkg1の後 | Authoritative Loyalty Points & Membership Management (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 24-item clean-room gap checklist generated. Conformance: 75.0%, Alignment: 75.0%. 5 P1 gaps identified. |
