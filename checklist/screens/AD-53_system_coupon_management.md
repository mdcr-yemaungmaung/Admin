# Screen Gap Checklist: [AD-53] クーポン管理

| Property | Value |
|---|---|
| Screen ID | AD-53 |
| Screen Name | クーポン管理 (System-Wide Platform Coupon Management) |
| Target Role | operator / super_admin |
| Release Package | Pkg1の後 (Post-Pkg1) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad53-coupons.js` (`ScreenAD53`) |
| Primary Source | `docs/01_bd/EzBookNow_画面設計書.md` §1.4 (L177), §3.37 (L2093-L2095); `docs/01_bd/EzBookNow_DB設計書.md` §3.18 (L865-L887); `EzBookNow_ID再採番対応表.md` §3.3 (L214) |
| Linked Function & Flow | B-54 (クーポン管理: 運営) / FL-04 |
| Loaded From | `docs/06_mockup/admin/index.html:50`, `docs/06_mockup/shared/js/app.js:141` (Router `/admin/coupons`) |
| Source Hashes | BD: `f738d3d18bfd7ac7040e441469ab135e850ac05ecf247054534ee3f988db1a7b` \| Mockup: `eeb3d4e403ed4f8b68d122ac83cda1ca9aa59d156818fce8d1eba17487b6b410` |
| Generated At | 2026-10-28 09:49 MMT |
| Last Updated | 2026-10-28 09:49 MMT |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **80.0%** | **80.0%** | **0.0%** | **24** | **6** | **0** | **0** | **30** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) | Coverage = APPROVED / Active*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **5** | **1** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-PURP-001 | Platform administrator interface to create, inspect, and manage system-wide cross-shop marketing coupons (`shop_id IS NULL`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L865 (§3.18) `[8746dad4]` | `ad53-coupons.js:1-7, 43-48` | |
| [x] | CHK-SCR-AD53-PURP-002 | Allows promotional campaign creation applicable across all participating restaurant reservations | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L177 (§1.4) `[f738d3d1]` | `ad53-coupons.js:72-117` | |
| [x] | CHK-SCR-AD53-NAVI-001 | Inbound route `#/admin/coupons` registered in Router table and accessible via Admin sidebar | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L177 (§1.4) `[b1523fd4]` | `docs/06_mockup/shared/js/app.js:141` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-DISP-001 | Coupon Code Column: Monospace stylized coupon code badge (e.g. `SYSTEM50`, `WELCOME2026`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L868 (§3.18) `[8746dad4]` | `ad53-coupons.js:13` | |
| [x] | CHK-SCR-AD53-DISP-002 | Campaign Name & Validity: Displays campaign description with expiration date | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L869, L876 `[8746dad4]` | `ad53-coupons.js:14-17` | |
| [x] | CHK-SCR-AD53-DISP-003 | Discount Value Column: Formats percentage discounts (e.g. `15%`) or fixed cash discounts (e.g. `5,000 MMK`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L871-L872 `[8746dad4]` | `ad53-coupons.js:10, 18` | |
| [x] | CHK-SCR-AD53-DISP-004 | Min Order Constraint: Minimum order amount required to apply coupon (e.g. `15,000 MMK`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L873 (§3.18) `[8746dad4]` | `ad53-coupons.js:19` | |
| [x] | CHK-SCR-AD53-DISP-005 | Status Badge: Displays semantic badge (`Active` green vs `Inactive` gray) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L877 (§3.18) `[8746dad4]` | `ad53-coupons.js:20` | |
| [ ] | CHK-SCR-AD53-DISP-006 | Usage Limit & Redemptions Count: Display `used_count` vs `usage_limit` (e.g. `142 / 500 Used`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L874-L875 `[8746dad4]` | `ad53-coupons.js:35` (omitted from table) | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-VALD-001 | Coupon Code Input: Uppercase alphanumeric string validation | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L868 `[8746dad4]` | `ad53-coupons.js:82, 125` | |
| [x] | CHK-SCR-AD53-VALD-002 | Discount Type Selector: Validates selection of `percentage` or `fixed` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L871 `[8746dad4]` | `ad53-coupons.js:90-95` | |
| [x] | CHK-SCR-AD53-VALD-003 | Discount Value Validation: Positive integer validation (1-100 for percent, > 0 for MMK) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L872 `[8746dad4]` | `ad53-coupons.js:96-99, 132` | |
| [ ] | CHK-SCR-AD53-VALD-004 | Valid From Date Input: Date picker specifying promotion start date (`valid_from`) | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L876 `[8746dad4]` | `ad53-coupons.js:107` (only end date provided) | |
| [ ] | CHK-SCR-AD53-VALD-005 | Maximum Budget / Usage Limit Input: Positive integer input for maximum coupon redemptions | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L875 `[8746dad4]` | `ad53-coupons.js:101-105` | |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-ACTN-001 | Create Cross-Shop Coupon CTA: Button opening modal to register new platform campaign | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L177 `[f738d3d1]` | `ad53-coupons.js:31, 71-118` | |
| [x] | CHK-SCR-AD53-ACTN-002 | Delete Coupon Action: Opens confirmation modal warning about removal from active user wallets | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L177 `[f738d3d1]` | `ad53-coupons.js:23, 52-69` | |
| [ ] | CHK-SCR-AD53-ACTN-003 | Active / Inactive Toggle Action: Quick toggle to pause or reactivate coupon without physical deletion | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L877 `[8746dad4]` | `ad53-coupons.js:20` | |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-PERM-001 | Role Access: Accessible to `operator` and `super_admin` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L161, L177 `[f738d3d1]` | `ad53-coupons.js:49` | |
| [ ] | CHK-SCR-AD53-PERM-002 | Coupon Creation Audit Logging: Writes `create_coupon` and `delete_coupon` events to `operation_logs` | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_DB設計書.md:L998 (§3.26) `[8746dad4]` | `ad53-coupons.js:65, 141` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-STAT-001 | Normal List State: Renders table rows cleanly with search filter support | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L177 `[f738d3d1]` | `ad53-coupons.js:34-40` | |
| [x] | CHK-SCR-AD53-STAT-002 | Creation Modal State: Backdrop overlay modal with keyboard ESC and outside click dismissal | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L177 `[f738d3d1]` | `ad53-coupons.js:73, 113` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-I18N-001 | Localization Architecture: Page header, labels, and action buttons integrated with central `I18n.t()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad53-coupons.js:43, 49, 113` | |
| [x] | CHK-SCR-AD53-I18N-002 | Zero Raw Emojis: Canonical vector SVGs used via `Components.icon()` | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L16 (§3) `[bcec4c89]` | `ad53-coupons.js:31` | |
| [x] | CHK-SCR-AD53-I18N-003 | Responsive Layout: Card container with responsive horizontal table scroll wrapper | MATCH | PENDING_REVIEW | NONE | ALIGNED | .agents/AGENTS.md:L11 (§11) `[bcec4c89]` | `ad53-coupons.js:44` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD53-DB-001 | `coupons` | `id`, `shop_id`, `code`, `title`, `discount_type`, `discount_value`, `min_spend`, `valid_from`, `valid_until`, `is_active` | `docs/01_bd/EzBookNow_DB設計書.md:L865-L887 (§3.18)` | MATCH | PENDING_REVIEW | NONE | ALIGNED | Central platform coupon storage where `shop_id IS NULL` | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD53-API-001 | `/api/v1/admin/coupons` | GET | operator, super_admin | Returns list of cross-shop coupons (`shop_id IS NULL`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L865 | |
| [x] | CHK-SCR-AD53-API-002 | `/api/v1/admin/coupons` | POST | operator, super_admin | Creates new platform promotional coupon | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L865 | |
| [x] | CHK-SCR-AD53-API-003 | `/api/v1/admin/coupons/:id` | DELETE | super_admin | Soft-deletes / revokes coupon across platform | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_DB設計書.md:L865 | |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD53-SCID-001 | AD-53 | KEEP | `/admin/coupons` | Full Page | Renumbered from legacy AD-05 in BD §1.4 L177 and ID table L214 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L214 | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD53-GAP-001 | Screen ID Realignment: Renamed from legacy `ad05-coupons.js` to `ad53-coupons.js` and canonical symbol `ScreenAD53` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:L214 `[b1523fd4]` | `ad53-coupons.js:5, 149` | |
| [ ] | CHK-SCR-AD53-GAP-002 | Bilingual Title Support: Basic Design mandates Burmese campaign name (`title_mm`) alongside English | MISSING_IN_MOCK | PENDING_REVIEW | P1 | BD_UPDATE_REQUIRED | docs/01_bd/EzBookNow_画面設計書.md:L54 `[f738d3d1]` | `ad53-coupons.js:86` | |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **None**: Elements align with standard CRUD coupon administration.

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **Usage Progress Indicator**: Add a visual progress indicator showing `used_count / usage_limit` to track campaign budget exhaustion.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Coupon Stacking Policy**: Confirm whether platform-wide coupons can be stacked with shop-specific restaurant coupons in Post-Pkg1 checkout.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All fields exist in authoritative table `coupons` (§3.18).

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PATCH /api/v1/admin/coupons/:id/status`
  - **Auth / Role**: `operator`, `super_admin`
  - **Payload**: `{ "is_active": boolean }`
  - **Status Codes**: `200 OK`, `404 Not Found`

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-53** | クーポン管理 | `KEEP` | `/admin/coupons` | Pkg1の後 | Authoritative Platform Coupon Management (BD §1.4, §3.37) |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|:---:|:---:|---|
| Initial Run | AI Generator (v2.3.0) | 2026-10-28 | REVIEW_REQUIRED | 30-item clean-room gap checklist generated. Conformance: 80.0%, Alignment: 80.0%. 5 P1 major gaps identified for remediation. |
