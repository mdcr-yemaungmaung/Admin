# Screen Gap Checklist: [AD-55] お知らせ管理

| Property | Value |
|---|---|
| Screen ID | AD-55 |
| Screen Name | お知らせ管理 (System Announcements & Emergency Broadcast Management) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad55-announcements.js` (`ScreenAD55`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L179), §3.37 (L2093-L2095); `docs/01_bd/EzBookNow_DB設計書.md` §3.24 (L970-L985); `EzBookNow_ID再採番対応表.md` §3.3 (L216) |
| Linked Function & Flow | B-56 (お知らせ配信) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:52`, `docs/06_mockup/shared/js/app.js:144` (Router `/admin/announcements`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `06687ef897f3de7f8a8c683fb8382d74605aeae36b9e12bd86309c79b5dbe55c` |
| Generated At | 2026-10-28 09:53 MMT |
| Last Updated | 2026-10-28 09:53 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **76.5%** | **76.5%** | **0.0%** | **26** | **5** | **3** | **0** | **34** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **7** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-PURP-001 | Centralized broadcast and announcement console for publishing operational news, maintenance alerts, and SEV1 platform emergency banners | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 (§1.4) `[f738d3d1]` | `ad55-announcements.js:1-5, 47-133` | |
| [x] | CHK-SCR-AD55-NAVI-001 | Inbound route `#/admin/announcements` (and alias `#/admin/announcements-mgmt`) registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:144-145` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-DISP-001 | SEV1 Emergency Broadcast Control Panel: Displays live broadcasting status badge, target audience, and live activation timestamp | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 (§1.4) `[f738d3d1]` | `ad55-announcements.js:47-80` | |
| [x] | CHK-SCR-AD55-DISP-002 | Quick Template Selector: Displays pre-formulated templates for KBZPay outage, Emergency maintenance, and SMS gateway delays | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 (§1.4) `[f738d3d1]` | `ad55-announcements.js:15-34, 86-98` | |
| [x] | CHK-SCR-AD55-DISP-003 | Announcements List Table: Displays Title (EN/MM), Content preview, Target Audience badge, Posted Date, and Actions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L970 (§3.24) `[8746dad4]` | `ad55-announcements.js:184-217` | |
| [x] | CHK-SCR-AD55-DISP-004 | SEV1 Visual Highlight in Table: Critical emergency announcements highlighted with red row styling and SEV1 badge | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L975 `[8746dad4]` | `ad55-announcements.js:191, 194` | |
| [ ] | CHK-SCR-AD55-DISP-005 | Expiration Date Display: Basic Design schema mandates display of `expires_at` column to show auto-sunset timing | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L977 `[8746dad4]` | `ad55-announcements.js:202` (omitted in table) | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-VALD-001 | Bilingual Title Inputs: Title in English (1-200 chars) and Burmese (1-400 chars) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad55-announcements.js:146-155, 342-348` | |
| [x] | CHK-SCR-AD55-VALD-002 | Bilingual Body Textareas: Body in English and Burmese | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad55-announcements.js:165-174, 344-348` | |
| [ ] | CHK-SCR-AD55-VALD-003 | Audience Target Options: Basic Design specifies `all`, `shops`, and `users`; mockup only offers `all` and `shops` | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L974 `[8746dad4]` | `ad55-announcements.js:159-162` | |
| [ ] | CHK-SCR-AD55-VALD-004 | Expiration Date Picker: Input to set auto-expiration timestamp (`expires_at`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L977 `[8746dad4]` | `ad55-announcements.js:157` | |
| [ ] | CHK-SCR-AD55-VALD-005 | Pin to Top Toggle: Checkbox for `is_pinned` parameter ensuring high visibility on user/shop feeds | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L976 `[8746dad4]` | `ad55-announcements.js:174` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-ACTN-001 | Emergency Broadcast Toggle Switch: Interactive slider toggle instantly activating or deactivating platform-wide SEV1 alert banner | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:73-78, 236-299` | |
| [x] | CHK-SCR-AD55-ACTN-002 | Apply Quick Template Action: Ingests pre-formulated incident texts into title and body fields | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:90-94, 301-320` | |
| [x] | CHK-SCR-AD55-ACTN-003 | Create Announcement Action: Submits standard announcement form and prepends to active list | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:176-179, 340-374` | |
| [x] | CHK-SCR-AD55-ACTN-004 | Delete Announcement Action: Removes announcement record from database | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:204-206, 376-387` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-PERM-001 | Role Access: Accessible to `operator` and `super_admin` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L179 `[f738d3d1]` | `ad55-announcements.js:233` | |
| [x] | CHK-SCR-AD55-PERM-002 | Emergency Toggle Audit Logging: Activating or deactivating SEV1 broadcast automatically records `EMERGENCY_BROADCAST_ON` / `OFF` in `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad55-announcements.js:265-274, 284-293` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-STAT-001 | Active vs Idle Emergency State: Dynamically shifts card borders, background colors, and badge indicators when emergency broadcast is active | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:48, 52, 58, 70` | |
| [x] | CHK-SCR-AD55-STAT-002 | Form Reset State: Clears title and body input fields upon successful publication | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:368-372` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-I18N-001 | Full Bilingual Support (EN / MM): Emergency templates, form headers, and announcement cards support Burmese and English | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad55-announcements.js:16-33, 56-64, 87-97` | |
| [ ] | CHK-SCR-AD55-I18N-002 | Raw Emoji Prohibition Violation: Mockup contains raw Unicode emojis (`🚨`, `⚡`, `📌`, `📢`, `✨`, `🗑️`, `📋`) which must be replaced with Lucide vector SVGs | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad55-announcements.js:53, 88, 125, 141, 177, 205, 227` | |
| [x] | CHK-SCR-AD55-I18N-003 | Responsive Layout: Form grid collapses to single column on mobile devices via `.form-row-responsive` | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad55-announcements.js:83` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD55-DB-001 | `announcements` | `id`, `title`, `title_mm`, `body`, `body_mm`, `audience`, `severity`, `is_published`, `published_at` | `docs/01_bd/EzBookNow_DB設計書.md:L970-L985 (§3.24)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Platform announcements table | |
| [x] | CHK-SCR-AD55-DB-002 | `operation_logs` | `actor_id`, `actor_type`, `action`, `target_name`, `details` | `docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Records emergency broadcast activation audits | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD55-API-001 | `/api/v1/admin/announcements` | GET | operator, super_admin | Returns list of platform announcements and active emergency alerts | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L970 | |
| [x] | CHK-SCR-AD55-API-002 | `/api/v1/admin/announcements` | POST | operator, super_admin | Creates new system announcement or SEV1 emergency alert | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L970 | |
| [x] | CHK-SCR-AD55-API-003 | `/api/v1/admin/announcements/:id` | DELETE | super_admin | Deactivates or removes announcement | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L970 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD55-SCID-001 | AD-55 | KEEP | `/admin/announcements` | Full Page | Renumbered from legacy AD-07 in BD §1.4 L179 and ID table L216 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L216 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD55-GAP-001 | Screen ID Realignment: Renamed from legacy `ad07-announcements.js` to `ad55-announcements.js` and canonical symbol `ScreenAD55` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L216 `[b1523fd4]` | `ad55-announcements.js:6, 400` | |
| [ ] | CHK-SCR-AD55-GAP-002 | Raw Unicode Emoji Elimination: Replace 7 instances of emojis (`🚨`, `⚡`, `📌`, `📢`, `✨`, `🗑️`, `📋`) with Lucide vector SVGs | CONFLICT | PENDING_REVIEW | P1 | DECISION_REQUIRED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad55-announcements.js:53, 88, 125, 141, 177, 205, 227` | |
| [x] | CHK-SCR-AD55-GAP-003 | Emergency Broadcast Integration: Integrated SEV1 emergency broadcast control panel with live toggle and templates | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L179 `[f738d3d1]` | `ad55-announcements.js:47-133` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Purge Raw Emojis**: Replace raw Unicode characters with `Components.icon()` Lucide vector SVGs to comply with AGENTS.md Rule 3.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Audience Targeting Extension**: Add `users` option to audience select dropdown to allow targeting customers without notifying restaurants.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Push Notification Integration**: In Post-Pkg1, confirm whether publishing an announcement triggers automated mobile push notifications or Viber broadcast (gated by user consent).

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All fields exist in authoritative table `announcements` (§3.24).

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `POST /api/v1/admin/announcements/emergency-toggle`
  - **Auth / Role**: `super_admin`, `operator`
  - **Payload**: `{ "active": boolean, "template_key": string, "title_en": string, "title_mm": string, "body_en": string, "body_mm": string }`
  - **Status Codes**: `200 OK`, `401 Unauthorized`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-55** | お知らせ管理 | `KEEP` | `/admin/announcements` | Pkg1の後 | Authoritative Announcements & Broadcasts Management (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 34-item clean-room gap checklist generated. Conformance: 76.5%, Alignment: 76.5%. 7 P1 gaps identified including raw emoji purge. |
