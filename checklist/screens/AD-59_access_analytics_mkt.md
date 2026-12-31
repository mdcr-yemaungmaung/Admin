# Screen Gap Checklist: [AD-59] アクセス解析・MKT

| Property | Value |
|---|---|
| Screen ID | AD-59 |
| Screen Name | アクセス解析・MKT (Access Analytics & Marketing Tracking Tag Deployment) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad59-analytics.js` (`ScreenAD59`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L183), §3.37 (L2093); `EzBookNow_外部インターフェース設計書.md` EXT-58 (L76); `EzBookNow_帳票設計書.md` RPT-62 (L119); `EzBookNow_ID再採番対応表.md` §3.3 (L220) |
| Linked Function & Flow | B-60 (アクセス解析連携: GA4 + Meta Pixel) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:56`, `docs/06_mockup/shared/js/app.js:149` (Router `/admin/analytics`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `ff80a14f1f77ebb6ae029f23817cb11971d090ac13f20b8db86eb8cfa617aa8f` |
| Generated At | 2026-10-28 10:01 MMT |
| Last Updated | 2026-10-28 10:01 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **78.3%** | **78.3%** | **0.0%** | **18** | **4** | **1** | **0** | **23** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **4** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-PURP-001 | Centralized administration interface for monitoring traffic KPIs, conversion rates, and deploying GA4 and Meta Pixel tracking tags | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 (§1.4) `[f738d3d1]` | `ad59-analytics.js:1-5, 37-45` | |
| [x] | CHK-SCR-AD59-NAVI-001 | Inbound route `#/admin/analytics` registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:149` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-DISP-001 | Daily Page Views KPI Card: Displays total platform pageviews with DoD delta (e.g. `42,900 Views, +15%`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:9` | |
| [x] | CHK-SCR-AD59-DISP-002 | Daily Active Users (DAU) KPI Card: Displays active user count and reservation conversion rate (e.g. `5,240 DAU`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:10` | |
| [x] | CHK-SCR-AD59-DISP-003 | Avg Session Duration KPI Card: Displays average dwell time and engagement retention rating (e.g. `4m 32s`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:11` | |
| [ ] | CHK-SCR-AD59-DISP-004 | Overall Conversion Rate KPI Card: Basic Design §1.4 specifies 4th KPI card tracking visitor-to-booking conversion percentage | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:8-12` (grid is 3 tiles) | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-VALD-001 | GA4 Measurement ID Input: Text input configuring Google Analytics 4 tracking tag | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_外部インターフェース設計書.md:EXT-58 `[f738d3d1]` | `ad59-analytics.js:20-23` | |
| [x] | CHK-SCR-AD59-VALD-002 | Meta / Facebook Pixel ID Input: Text input configuring Meta Pixel retargeting tracking | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_外部インターフェース設計書.md:EXT-58 `[f738d3d1]` | `ad59-analytics.js:25-29` | |
| [ ] | CHK-SCR-AD59-VALD-003 | Tracking Tag Regex Syntax Validation: Enforces `^G-[A-Z0-9]+$` for GA4 and `^[0-9]+$` for Meta Pixel | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_外部インターフェース設計書.md:EXT-58 `[f738d3d1]` | `ad59-analytics.js:21, 27` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-ACTN-001 | Save Tracking Tags CTA: Button persisting updated tracking codes to platform script injection engine | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:32` | |
| [ ] | CHK-SCR-AD59-ACTN-002 | Download Monthly Analytics Summary (RPT-62): Button to export monthly traffic report in PDF format | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_帳票設計書.md:RPT-62 `[f738d3d1]` | `ad59-analytics.js:37` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-PERM-001 | Role Access: Accessible to `super_admin` and `operator` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L183 `[f738d3d1]` | `ad59-analytics.js:45` | |
| [ ] | CHK-SCR-AD59-PERM-002 | Tag Deployment Audit Logging: Updating tracking tags must record operator identity to `operation_logs` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad59-analytics.js:16` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-STAT-001 | Save Feedback State: Displays toast notification confirming successful pixel deployment | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:16` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-I18N-001 | Central I18n Integration: Header title and field labels call `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad59-analytics.js:20, 26, 32, 38, 45` | |
| [x] | CHK-SCR-AD59-I18N-002 | Zero Raw Emojis: Template is free of raw Unicode emojis | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad59-analytics.js:1-53` | |
| [x] | CHK-SCR-AD59-I18N-003 | Responsive Layout: Form constrained to max-width 720px with responsive 3-column KPI card grid | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad59-analytics.js:8, 40` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD59-DB-001 | `system_settings` | `key='analytics_config'`, `value_jsonb` | `docs/01_bd/EzBookNow_DB設計書.md:L1170` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Stores global tracking tag configurations | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD59-API-001 | `/api/v1/admin/analytics/summary` | GET | operator, super_admin | Returns daily pageviews, DAU, and dwell times | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L183 | |
| [x] | CHK-SCR-AD59-API-002 | `/api/v1/admin/analytics/tags` | PUT | super_admin | Updates GA4 and Meta Pixel tracking parameters | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_外部インターフェース設計書.md:EXT-58 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD59-SCID-001 | AD-59 | KEEP | `/admin/analytics` | Full Page | Renumbered from legacy AD-12 in BD §1.4 L183 and ID table L220 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L220 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD59-GAP-001 | Screen ID Realignment: Renamed from legacy `ad12-analytics.js` to `ad59-analytics.js` and canonical symbol `ScreenAD59` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L220 `[b1523fd4]` | `ad59-analytics.js:5, 51` | |
| [ ] | CHK-SCR-AD59-GAP-002 | Conversion KPI Tile Addition: Add 4th KPI tile for Platform Conversion Rate to fulfill BD §1.4 | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L183 `[f738d3d1]` | `ad59-analytics.js:8` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **None**: All fields support essential platform analytics tracking.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Download RPT-62**: Add a direct download trigger for the monthly analytics PDF summary report.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Cookie Consent Integration**: Confirm whether GA4 and Meta Pixel tracking script injection complies with user consent preferences managed under PDPA (BAT-08).

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: Tracking parameters stored in `system_settings`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PUT /api/v1/admin/analytics/tags`
  - **Auth / Role**: `super_admin`
  - **Payload**: `{ "ga4_measurement_id": string, "meta_pixel_id": string }`
  - **Status Codes**: `200 OK`, `400 Bad Request`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-59** | アクセス解析・MKT | `KEEP` | `/admin/analytics` | Pkg1の後 | Authoritative Access Analytics & Marketing Tracking (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 23-item clean-room gap checklist generated. Conformance: 78.3%, Alignment: 78.3%. 4 P1 gaps identified. |
