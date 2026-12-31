# Design Alignment Proposal: admin

| Property | Value |
|---|---|
| Variant | `admin` |
| Scope | Admin Portal Governance (AD-01 Dashboard, AD-02 Login, AD-03 Account Mgmt, AD-04 Shop Mgmt, AD-05 User Mgmt, AD-06 Master Mgmt, AD-07 Audit Log View) |
| Authoritative SSOT | `docs/01_bd/` (Basic Design Specifications) |
| Associated Run ID | GAP-FIX-20261125-162500 |
| Release Status | **`REVIEW_REQUIRED`** |
| Last Updated | 2026-11-25 16:25 +06:30 |

---

## 1. Executive Summary & Purpose

This design alignment proposal establishes the authoritative baseline audit for the EzBookNow Admin Portal across seven core screens:
- **AD-01 (Management Dashboard / 管理ダッシュボード)**: Central system governance overview with live MockData-backed KPI cards, interactive Leaflet OpenStreetMap geo analytics, Section ⑦ Action Required Notifications queue, diagnostic connectivity strip, and EN/MM/JA localization (**68.8% Conformance, 66.3% Alignment; 2026-11-25 P1 remediation approved & synced**).
- **AD-02 (Admin Login / 管理者ログイン)**: Administrative portal authentication with IP whitelisting and 2FA TOTP enforcement (**100.0% Conformance, 100.0% Alignment**).
- **AD-03 (Admin Account Management / 運営者アカウント管理)**: Platform operator account management, role assignment, IP whitelist editor, and session revocation (**100.0% Conformance, 100.0% Alignment**).
- **AD-04 (Shop Registration & Management / 店舗登録・管理)**: Partner restaurant onboarding, lifecycle management (`approved`/`active`/`suspended`/`closed`), owner & subscription governance, and continuity handling (**100.0% Conformance, 100.0% Alignment**).
- **AD-05 (User Management / ユーザー一覧管理)**: Member account administration, suspension/reactivation enforcement, administrative withdrawal, password reset link dispatch, and single-reservation inspection (**100.0% Conformance, 100.0% Alignment**).
- **AD-06**: Areas, Plans, and Billing Rules are present. Billing history edit/delete, non-deactivation removal, and tab counts require review (**77.1% Conformance, 71.9% Alignment**).
- **AD-07 (Operation Audit Log View / 操作ログ閲覧)**: Central administrative operation audit log viewer with 4 KPI cards, 6 category tabs, range partition display, Sentry ID tracking, slide-over JSONB inspector, and asynchronous CSV export with Audit-the-Auditor compliance (**100.0% Conformance, 100.0% Alignment**).

The 2026-11-25 P1 remediation pass on AD-01 resolved 20 P1 findings (`DISP-003`–`005`, `DISP-007`–`008`, `DISP-016`, `DISP-019`–`020`, `ACTN-004`, `ACTN-008`–`010`, `PERM-003`, `I18N-001`, `DB-002`–`005`, `DB-007`, `GAP-003`), 3 P2 alignments (`DISP-011`, `STAT-006`, `NOTI-001`), and retired dead/broken extra `DISP-027`, raising AD-01 to 68.8% Conformance and 66.3% Alignment with 5 deferred/BD-level P1 items remaining. Other screens' prior published figures remain carried forward until a full reconciliation.

---

## 2. Key Metrics & Audit Matrix

| Scope / Cluster | Active Items | MATCH | MISSING_IN_MOCK | CONFLICT | EXTRA_IN_MOCK | UNCLEAR | Conformance Rate | Alignment Rate | Review Coverage |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **AD-01 Dashboard** | **80** | **53** | **3** | **10** | **3** | **11** | **68.8%** | **66.3%** | **25.0%** |
| **AD-02 Admin Login** | **51** | **50** | **0** | **0** | **1** | **0** | **100.0%** | **98.0%** | **51.0%** |
| **AD-03 Account Mgmt** | **71** | **71** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **AD-04 Shop Mgmt (prior overview count; not re-verified)** | **97** | **97** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **AD-05 User Mgmt** | **90** | **90** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **AD-06 Master Mgmt** | **89** | **64** | **0** | **5** | **6** | **14** | **77.1%** | **71.9%** | **0.0%** |
| **AD-07 Audit Log View** | **104** | **104** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **All seven screens (other screens carry forward published rows)** | **582** | **529** | **3** | **15** | **10** | **25** | **92.5%** | **90.9%** | **70.1%** |

AD-01 was remediated and synced on 2026-11-25; all other screen rows are carried forward from their respective latest audits. Aggregate values use the displayed rows.

---

## 3. Priority Findings (P0 Blockers & P1 Major Gaps)

| Priority | Finding ID / Summary | Screen / Flow | Primary Source | Mockup Evidence | Recommended Disposition |
|:---:|---|:---:|---|---|:---:|
| P1 | CHK-SCR-AD06-GAP-001: Billing Rules Tab (`billing_settings`) Missing | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `ad16-master.js:L123-L273` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-002: Plan Billing Attributes (shop_limit, quotas, trial terms) Missing | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `ad16-master.js:L267, L368-L414` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-003: Legacy Tier Codes (`core`/`growth`/`enterprise` vs `trial`/`starter`/`unlimited`) | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `shared/js/mock-data.js:L815-L819` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-004: Raw Unicode Emojis in Interface Icons (`✏️`, `🔒`, `⠿`) | AD-06 | `.agents/AGENTS.md:§3` | `ad16-master.js:L152, L170, L195` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-005: Absence of Role Enforcement (`super_admin` only) | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `ad16-master.js:L11-L15, L292` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD05-GAP-001: Legacy Script Filename `ad03-users.js` vs Authoritative ID AD-05 | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§1.4, §3.32` | `ad03-users.js:L31` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-002: Default Email Masking (PDPA) & Audit Logged Unmasking Action | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js:L307-L311` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-003: Contradiction in Suspend Modal: Bookings Kept vs Cancelled | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32.1(2)` | `ad03-users.js:L444` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-004: Reactivation Action Lacks Confirmation Dialog & Reason Input | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32.1(4)` | `ad03-users.js:L536-L553` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-005: Absence of Member Profile Drawer & 90-Day No-Show Metric | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-006: Absence of User Reservation History List with Filters | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-007: Absence of Single-Reservation Detail Modal (Review No.41) | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-008: Missing Password Reset Email Dispatch Action with SSO Lock | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-009: Missing Force Logout of All Sessions Action | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD04-GAP-001: Omission of New Shop Registration (BD §3.36 ⓪) | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ⓪` | `ad04-shop-management.js:L582-L788` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-002: Raw Unicode Emojis in Interface Icons (Replaced with Lucide SVGs) | AD-04 | `.agents/AGENTS.md:§3` | `ad04-shop-management.js` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-003: Absence of `approved` (Reception Ready) Status & Toggle | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ①` | `ad04-shop-management.js:L287-L310` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-004: Missing Future Booking Handling on Shop Closure | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ①` | `ad04-shop-management.js:L313-L393` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-005: Absence of Owner & Subscription Management Tab | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ③` | `ad04-shop-management.js:L931-L1044` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-006: Missing 2FA Reset Link Transmission for Shop Owners | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.21.2, §3.36 ②` | `ad04-shop-management.js:L491-L503` | **RESOLVED** |
| P1 | CHK-SCR-AD03-GAP-002: Missing "表示言語" (Preferred Language) on Self Row | AD-03 | `docs/01_bd/EzBookNow_画面設計書.md:§3.35 ③` | `ad15-operators.js:L294-L318` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD02-GAP-001: Legacy ID AD-10 in Mockup Code | AD-02 | `docs/01_bd/EzBookNow_ID再採番対応表.md:L206` | `ad02-login.js` | **RESOLVED** |
| P2 | CHK-SCR-AD05-GAP-012: Auxiliary Active Bookings Column in User Table | AD-05 | `docs/06_mockup/admin/DESIGN.md` | `ad03-users.js:L330-L337` | **ACCEPTED_DEVIATION** |
| P2 | CHK-SCR-AD03-GAP-005: Auxiliary 4th KPI Card (IP Whitelist Security) | AD-03 | `docs/01_bd/EzBookNow_画面設計書.md:§3.35 ①` | `ad03-operators.js` | **RESOLVED** |
| P2 | CHK-SCR-AD02-GAP-003: Inline Simulator in UI Body Card | AD-02 | `.github/instructions/mockup.instructions.md:§0.2` | `ad02-login.js (StateDock)` | **RESOLVED** |

---

## 4. Technical & Architectural Proposals

### 4.1 Safe Database Proposals (Advisory Only — Pure Table Format)
*Note: In accordance with Governance Rule §8, raw SQL blocks are forbidden in master reports. Executable DDL is maintained in Section 12.4 of screen checklists.*

| No | Target Table | Proposed Field / Change | Data Type & Constraint | Target Screen & Feature | Business Purpose & Problem Solved | User & System Impact | Default Value & Backfill |
|:---:|---|---|---|---|---|---|---|
| 1 | `admin_users` | Direct schema alignment | Existing schema verified | AD-01, AD-02, AD-03, AD-07 | Baseline DB schema fully satisfies admin authentication and management | Zero schema impact | Already configured |
| 2 | `operation_logs` | Direct schema alignment | Existing schema verified | AD-01, AD-03, AD-04, AD-05, AD-06, AD-07 | Synchronous audit logging for administrative mutations & Audit the Auditor | Zero schema impact | Already configured |
| 3 | `shops` | Direct schema alignment | Existing schema verified | AD-04 Shop Management | Restaurant profile, status, area, and unique reservation slug | Zero schema impact | Already configured |
| 4 | `subscriptions` | Direct schema alignment | Existing schema verified | AD-04 Shop Management | Contract tier, trial dates, and agreed billing parameters | Zero schema impact | Already configured |
| 5 | `subscription_usages` | Direct schema alignment | Existing schema verified | AD-04 Shop Management | Monthly visit quotas, completed visits, and billing aggregates | Zero schema impact | Already configured |
| 6 | `users` | Direct schema alignment | Existing schema verified | AD-05 User Management | General member profile, provider, status, phone, language, soft deletion | Zero schema impact | Already configured |
| 7 | `reservations` | Direct schema alignment | Existing schema verified | AD-05 User Management | Booking history, seat allocation, menu snapshot, price, and cancellation | Zero schema impact | Already configured |
| 8 | `shop_plans` | Direct schema alignment | Existing schema verified | AD-06 Master Management | Subscription plans pricing, limits, quotas, and trial terms | Zero schema impact | Already configured |
| 9 | `billing_settings` | Direct schema alignment | Existing schema verified | AD-06 Master Management | Global billing policy master with effective_from versioning | Zero schema impact | Already configured |

### 4.2 Backend REST API Endpoint Proposals

| No | Method | Endpoint URL | Auth / Role | Target Screen | Business Purpose & Payload Gap |
|:---:|:---:|---|---|---|---|
| 1 | `POST` | `/api/v1/auth/admin/login` | `guest` | AD-02 | Authenticate admin credentials with IP whitelist and 2FA |
| 2 | `POST` | `/api/v1/auth/admin/mfa/verify` | `operator` | AD-02 | Second-step verification for TOTP and recovery codes |
| 3 | `POST` | `/api/v1/admin/batch/rerun` | `super_admin` | AD-01 | Re-execute failed critical batch jobs from dashboard alert |
| 4 | `GET` | `/api/v1/admin/operators` | `super_admin` | AD-03 | List operator accounts with role, status, 2FA status, and IP whitelist |
| 5 | `POST` | `/api/v1/admin/operators/invite` | `super_admin` | AD-03 | Invite new operator via Supabase Auth with Set Password link |
| 6 | `PUT` | `/api/v1/admin/operators/:id/ip-whitelist` | `super_admin` | AD-03 | Update JSONB IP whitelist array for specified operator |
| 7 | `POST` | `/api/v1/admin/operators/:id/force-logout` | `super_admin` | AD-03 | Revoke all active Supabase Auth refresh tokens immediately |
| 8 | `PATCH` | `/api/v1/admin/operators/:id/status` | `super_admin` | AD-03 | Toggle active/suspended state with automatic token revocation |
| 9 | `DELETE` | `/api/v1/admin/operators/:id` | `super_admin` | AD-03 | Soft delete operator with last super_admin protection guard |
| 10 | `PATCH` | `/api/v1/admin/operators/me/language` | `operator` | AD-03 | Update `preferred_lang` (`en`, `my`, `ja`) for operator self row |
| 11 | `POST` | `/api/v1/admin/shops` | `super_admin` | AD-04 | 1-transaction creation of owner, subscription, shop, phones, and users with MAIL-14 |
| 12 | `POST` | `/api/v1/admin/shops/:id/close` | `super_admin` | AD-04 | Shop closure with mandatory future booking disposition and guest counts |
| 13 | `GET` | `/api/v1/admin/shops/:id/unnotified-bookings.csv` | `super_admin, operator` | AD-04 | Stream CSV of guest bookings lacking email for telephone outreach |
| 14 | `POST` | `/api/v1/admin/shops/:id/owners/:ownerId/reset-2fa` | `super_admin, operator` | AD-04 | Dispatch 1-time 1-hour 2FA recovery link to shop owner email |
| 15 | `GET` | `/v1/admin/users` | `operator, super_admin` | AD-05 | Returns paginated list of users with default email masking and status filtering |
| 16 | `GET` | `/v1/admin/users/metrics` | `operator, super_admin` | AD-05 | Returns aggregated user counts (total, active, suspended, deleted) |
| 17 | `GET` | `/v1/admin/users/:id/reservations` | `operator, super_admin` | AD-05 | Returns read-only reservation history for specified user |
| 18 | `GET` | `/v1/admin/reservations/:id` | `operator, super_admin` | AD-05 | Returns complete single-reservation snapshot and notification log (Review No.41) |
| 19 | `POST` | `/v1/admin/users/:id/suspend` | `operator, super_admin` | AD-05 | Suspends account with mandatory reason, revokes tokens, keeps existing bookings |
| 20 | `POST` | `/v1/admin/users/:id/reactivate` | `operator, super_admin` | AD-05 | Restores account to active status with mandatory reason logging |
| 21 | `POST` | `/v1/admin/users/:id/withdraw` | `operator, super_admin` | AD-05 | Irreversibly deletes account, auto-cancels upcoming bookings, anonymizes PII |
| 22 | `POST` | `/v1/admin/users/:id/password-reset` | `operator, super_admin` | AD-05 | Dispatches password reset email (MAIL-02); blocked for SSO accounts |
| 23 | `POST` | `/v1/admin/users/:id/force-logout` | `operator, super_admin` | AD-05 | Revokes all refresh tokens while keeping account active |
| 24 | `POST` | `/v1/admin/users/:id/unmask-email` | `operator, super_admin` | AD-05 | Unmasks raw email and synchronously records access audit log |
| 25 | `GET` | `/api/v1/admin/master/billing-settings` | `super_admin` | AD-06 | List billing rules configurations with active indication |
| 26 | `POST` | `/api/v1/admin/master/billing-settings` | `super_admin` | AD-06 | Create new billing rule row with future effective_from month and reason |
| 27 | `GET` | `/api/v1/admin/audit-logs` | `operator, super_admin` | AD-07 | Retrieves paginated log records bounded by date range, actor_type, action, target_type |
| 28 | `GET` | `/api/v1/admin/audit-logs/:id` | `operator, super_admin` | AD-07 | Retrieves single log record with unmasked metadata and full JSONB request payload |
| 29 | `POST` | `/api/v1/admin/audit-logs/export` | `operator, super_admin` | AD-07 | Asynchronously queues RPT-07 CSV export and creates immutable export_rpt10 log |
| 30 | `GET` | `/api/v1/admin/audit-logs/stats` | `operator, super_admin` | AD-07 | Returns summary KPI counts for active monthly partitions (total, admin, system, exports) |

### 4.3 Screen ID & Route Reconciliation

| Screen ID | Current Route | Canonical Route | Action | Rationale |
|:---:|---|---|:---:|---|
| AD-01 | `/admin/dashboard` | `/admin/dashboard` | `KEEP` | Authoritative System Management Dashboard (BD §1.4, §3.31) |
| AD-02 | `/admin/login` | `/admin/login` | `KEEP` | Aligned with Basic Design §1.3 and §2.2 |
| AD-03 | `/admin/operators` | `/admin/operators` | `KEEP` | Authoritative Admin Account Management (renumbered from legacy AD-15) |
| AD-04 | `/admin/shop-management` | `/admin/shop-management` | `KEEP` | Authoritative Shop Registration & Management (BD §1.4, §3.36) |
| AD-05 | `/admin/users` | `/admin/users` | `KEEP` | Authoritative User Management (BD §1.4, §3.32, renumbered from legacy AD-03) |
| AD-06 | `/admin/master` | `/admin/master` | `KEEP` | Authoritative Admin Master Data Management (BD §1.4, §3.24) |
| AD-07 | `/admin/audit-log` | `/admin/audit-log` | `KEEP` | Authoritative Operation Audit Log View (BD §1.4, §3.34) |
| AD-03 | `/admin/users` | `/admin/users` | `ALIAS` | Legacy mockup filename `ad03-users.js` retained as code alias |
| AD-08 | `/admin/audit-log` | `/admin/audit-log` | `ALIAS` | Legacy mockup filename `ad08-audit-log.js` retained as code alias |
| AD-10 | `/admin/login` | `/admin/login` | `ALIAS` | Retain legacy identifier as backward compatibility alias |
| AD-15 | `/admin/operators` | `/admin/operators` | `ALIAS` | Legacy mockup filename `ad15-operators.js` retained as code alias |
| AD-16 | `/admin/master` | `/admin/master` | `ALIAS` | Legacy mockup filename `ad16-master.js` retained as code alias |
| AD-17 | `/admin/shop-management` | `/admin/shop-management` | `ALIAS` | Legacy mockup filename `ad17-shop-management.js` retained as code alias |
| AD-18 | `/admin/shop-management` | `/admin/shop-management` | `RETIRE` | Retired legacy comment header formally superseded by AD-04 |
| AD-AUDIT | `/admin/audit` | `/admin/audit` | `ALIAS` | Convenience short route alias registered in application router |
| AD-EXPORT | `/admin/export` | `/admin/export` | `RETIRE` | Retired legacy route formally superseded by dedicated reporting routes |

---

## 5. Next Steps & Release Recommendations

1. **Date Range Validation & Feedback (AD-07)**: Implement maximum 3-month query restriction (`msg.valid.period_too_long`) and chronological order check (`From <= To`) in `ad08-audit-log.js`.
2. **Emoji Removal & Token Hygiene (AD-07)**: Replace raw Unicode emojis (`🗓️`, `👤`, `🎯`, `📊`, `🔒`) in the export confirmation modal with Lucide SVGs via `Components.icon()`, and replace hardcoded colors with `var(--ez-*)`.
3. **AD-06 current findings**: Review append-only billing history, remove the separate soft-delete path if no waiver is approved, and reconcile active/total counts. Keep Cuisine Genres out of Pkg1 while the design detail is corrected.
4. **User Moderation Invariants (AD-05)**: Fix the contradiction in `ad03-users.js` to ensure the suspension modal correctly specifies that existing bookings are maintained, and add mandatory reason input to reactivation.
5. **Member Detail & Reservation Modal (AD-05)**: Implement the user detail drawer and single-reservation inspection modal per Review Issue No.41 with complete 10-point specifications.
6. **New Shop Registration (AD-04)**: Implement "+ Register Shop" CTA and modal to support 1-transaction creation of owners, subscriptions, shops, phones, and staff accounts per BD §3.36 ⓪.
