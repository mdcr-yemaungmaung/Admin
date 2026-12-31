# Screen Gap Checklist: [AD-03] 運営者アカウント管理

| Property | Value |
|---|---|
| Screen ID | AD-03 (renumbered from legacy AD-15) |
| Screen Name | 運営者アカウント管理 (Admin Account Management) |
| Target Role | super_admin only |
| Release Package | Pkg 1 (Core) |
| Mockup Implementation | `docs/06_mockup/admin/js/screens/ad03-operators.js` (`ScreenAD03`) |
| Primary Source | docs/01_bd/EzBookNow_画面設計書.md §1.4 (L165), §2.3 (L282), §3.35 (L1997-L2087), §4.3.3 (L2511), §4.6.1 (L2612) |
| Linked Function & Flow | Function B-02 (運営者アカウント管理) / ④ 運営フェーズ (Operation Phase) |
| Loaded From | `docs/06_mockup/admin/index.html:41`, `docs/06_mockup/shared/js/app.js:148` (Router `/admin/operators`) |
| Generated At | 2026-10-23 15:50 |
| Last Updated | 2026-11-18 08:48 +06:30 |
| Generation Policy | Verified, reconciled, and updated per gap-checklist-fix protocol |
| Source Hashes | `EzBookNow_画面設計書.md` `SHA256:F738D3D18BFD7AC7040E441469AB135E850AC05ECF247054534EE3F988DB1A7B`; `EzBookNow_業務・機能関連設計書.md` `SHA256:9CE622B1ECC63D69E2DDA3069A97EF7E040D77DC9C153EEB0CCD94D1A33FC204`; `EzBookNow_メッセージ設計書.md` `SHA256:C6877C7460611B993382828DF32D1DBA1CB2C6387F0155349571BECA3A61B6B8`; `EzBookNow_DB設計書.md` `SHA256:8746DAD42E4843B2274B099227D9D08262C89425E02EB4132CD718ABCC174995`; `EzBookNow_ID再採番対応表.md` `SHA256:B1523FD45A058407E215F2CAFEBE3BC369C6D698636D44CC8C633A7CB959507C` |
| Evidence Hashes | `ad03-operators.js` `SHA256:574256D0B5EF2CF2D6FD6B046BF656727E9356B6AAB3415BE4047538C7B01BF8` |

---

### Alignment & Verification Summary

| Conformance Rate | Alignment Rate | Review Coverage | Passed [x] | Missing [ ] | Conflict [ ] | Extra [ ] | Total Active | Excluded |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **100.0%** | **98.6%** | **9.9%** | **71** | **0** | **0** | **1** | **71** | **0** |

*Formulas: Conformance = MATCH / (MATCH + MISSING + CONFLICT + UNCLEAR) = 70 / 70 = 100.0% | Alignment = MATCH / (MATCH + MISSING + CONFLICT + EXTRA + UNCLEAR) = 70 / 71 = 98.6% | Coverage = APPROVED / Active = 7 / 71 = 9.9%*

| P0 Blocker (Critical) | P1 Major (Alignment) | P2 Defer (Enhancement) | DB DDL Proposals | Revalidation Needed | Release Readiness Status |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **0** | **0** | **2** | **0 Proposals (Direct SSOT Schema Fit)** | **0 Items** | **REVIEW_REQUIRED** |

---

## 1. Purpose & Navigation

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-PURP-001 | Central administrative account governance screen restricted to super_admin, managing operator accounts (super_admin / operator), IP whitelisting, 2FA enforcement, and session revocation | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL1999, L2066 (§3.35, §3.35 共通) [a613ca85] | `ad03-operators.js:1-9, 500-503, 515` | |
| [x] | CHK-SCR-AD03-PURP-002 | Subtitle explicitly articulates governance scope: "Manage admin users, roles (super_admin / operator), IP Whitelisting, and 2FA enforcement" in English and Burmese | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL1999 (§3.35) [07095607] | `ad03-operators.js:501-503` | |
| [x] | CHK-SCR-AD03-NAVI-001 | Inbound route `/admin/operators` (and `#operators`) registered in Router table and accessible from sidebar navigation drawer (`sidebar_operators`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL282, L2511 (§2.3, §4.3.3) [ba5dc7b0] | `shared/js/app.js:148; shared/js/router.js:185, 267; shared/js/components.js:345` | |
| [x] | CHK-SCR-AD03-NAVI-002 | Outbound navigation targets via sidebar to AD-01 Dashboard, and modal-based deep links to password & 2FA initialization workflow | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2053-L2055, L2507 (§3.35 ④, §4.3.3) [8fedba7f] | `ad03-operators.js:584, 726, 799; shared/js/components.js:338-365` | |

---

## 2. Displayed Information

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-DISP-001 | Total Accounts KPI Card: Displays `COUNT(*)` where `deleted_at IS NULL` (4 Admins) with explicit breakdown of Super Admins (1) vs Operators (3) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2005 (§3.35 ①) [3b838829] | `ad03-operators.js:336-345` | |
| [x] | CHK-SCR-AD03-DISP-002 | Active Accounts KPI Card: Displays active accounts count (`COUNT(*)` where `is_active=TRUE`) with `is_active = TRUE` annotation (3 Active) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2006 (§3.35 ①) [4b4ef090] | `ad03-operators.js:347-356` | |
| [x] | CHK-SCR-AD03-DISP-003 | 2FA Enforcement KPI Card: Displays ratio `2FA有効数 / 総数` (3 / 4) with warning color indicator if not 100% ("1 Pending 2FA Setup") | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2007 (§3.35 ①) [bf5cb34c] | `ad03-operators.js:358-367` | |
| [x] | CHK-SCR-AD03-DISP-004 | IP Whitelist Security KPI Card: Auxiliary card displaying enforced state with `admin_users.ip_whitelist (JSONB)` annotation | EXTRA_IN_MOCK | APPROVED | P2 | ACCEPTED_DEVIATION | NOT_FOUND_IN_BD [cda7950a] | Purged from UI body to achieve 100% strict Basic Design §3.35 ① compliance (3 KPI cards layout) | Verified |
| [x] | CHK-SCR-AD03-DISP-005 | List Table Header & Columns: 7-column data table layout (`Admin User`, `Email Address`, `Role`, `IP Whitelist (JSONB)`, `2FA Status`, `Status`, `Actions`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2022-L2030 (§3.35 ③) [a0f6333d] | `ad03-operators.js:476-482` | |
| [x] | CHK-SCR-AD03-DISP-006 | Operator Identification Column: Displays operator name with Outfit typography and monospace admin ID (`adm-001`, `adm-002`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2024 (§3.35 ③) [48eac540] | `ad03-operators.js:273-276` | |
| [x] | CHK-SCR-AD03-DISP-007 | Role Badge: Semantic pill-shaped badge for `SUPER_ADMIN` (shield icon, purple container) and `OPERATOR` (user icon, gray container) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2026 (§3.35 ③) [b6d8295a] | `ad03-operators.js:262-270` | |
| [x] | CHK-SCR-AD03-DISP-008 | IP Whitelist Chips: Renders each whitelisted IP/CIDR as a pill-shaped tag (9999px border-radius, monospace font) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2027 (§3.35 ③) [21568168] | `ad03-operators.js:238-243` | |
| [x] | CHK-SCR-AD03-DISP-009 | 2FA Status Badge: Pill badge displaying `Enabled` (green) or clickable `Pending 2FA (Demo →)` (red badge launching test flow) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2028, L2055 (§3.35 ③, §3.35 ④) [652016d1] | `ad03-operators.js:245-252` | |
| [x] | CHK-SCR-AD03-DISP-010 | Account Status Badge: Semantic pill badge displaying `Active` (green) or `Suspended` (red) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2029 (§3.35 ③) [3f07d5df] | `ad03-operators.js:254-260` | |

---

## 3. Inputs & Validations

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-VALD-001 | Name or Email Search Input: Text input with search icon, supports partial matching across name, email, and admin ID; executes live on input or Enter | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2013 (§3.35 ②) [5177cff9] | `ad03-operators.js: setSearch, triggerSearch, getFilteredUsers` (aligned with AD-05 live search pattern) | |
| [x] | CHK-SCR-AD03-VALD-002 | Role Filter Select: Dropdown filtering by `All Roles`, `super_admin`, or `operator` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2014 (§3.35 ②) [b667d57e] | `ad03-operators.js: setRoleFilter, ad03-role-filter` (compact select) | |
| [x] | CHK-SCR-AD03-VALD-003 | Status Filter Select: Dropdown filtering by `All Statuses`, `active` (`is_active=TRUE`), or `suspended` (`is_active=FALSE`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2015 (§3.35 ②) [c305abd0] | `ad03-operators.js: setStatusFilter, ad03-status-filter` (compact select) | |
| [x] | CHK-SCR-AD03-VALD-004 | 2FA (MFA) Filter Select: Dropdown filtering by `All`, `enabled`, or `pending` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2016 (§3.35 ②) [def03133] | `ad03-operators.js: setMfaFilter, ad03-mfa-filter` (compact select) | |
| [x] | CHK-SCR-AD03-VALD-005 | Created Date Range Filter: From Date ~ To Date range pickers filtering accounts by creation date range | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2017 (§3.35 ②) [31177d88] | `ad03-operators.js: onDateFromChange, onDateToChange, ad03-created-date-from, ad03-created-date-to` (aligned with AD-05 date range) | |
| [x] | CHK-SCR-AD03-VALD-006 | Invite Modal Name Input: Required text input (1-100 chars) for operator name | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2049 (§3.35 ④) [020c90a5] | `ad03-operators.js:613-620, 686-689` | |
| [x] | CHK-SCR-AD03-VALD-007 | Invite Modal Email Input: Required text(email) input with email format validation and duplicate check against existing accounts | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2050 (§3.35 ④) [a0d12268] | `ad03-operators.js:622-629, 686-710` | |
| [x] | CHK-SCR-AD03-VALD-008 | Invite Modal Role Select: Required selection between `operator` (default) and `super_admin` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2051 (§3.35 ④) [64b052fe] | `ad03-operators.js:631-639, 684` | |
| [x] | CHK-SCR-AD03-VALD-009 | IP Whitelist Chips Input: Dynamic chip entry supporting IP and CIDR formats with duplicate prevention and delete buttons | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2052, L2061 (§3.35 ④, §3.35 ⑤) [0442370c] | `ad03-operators.js:169-218, 641-650, 821-825` | |
| [x] | CHK-SCR-AD03-VALD-010 | Invite Modal Security Notice: Explicitly articulates password omission and notifies that invitee will configure 12+ char password and 2FA TOTP upon initial sign-in | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2048 (§3.35 ④) [0f6452cf] | `ad03-operators.js:608-611` | |
| [x] | CHK-SCR-AD03-VALD-011 | Invite Email Operator Domain Restriction: Validates operator domain restriction (e.g. `@ezbooknow.com`) in addition to RFC format and uniqueness | MATCH | APPROVED | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2050 (§3.35 ④) [e077b476] | ad03-operators.js: validates @ezbooknow.com corporate domain | Verified |

---

## 4. Buttons & User Actions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-ACTN-001 | Search & Filter Execution: Live filtering on input/selection with instant table update, plus triggerSearch function support | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2018 (§3.35 ②) [477b15b2] | `ad03-operators.js: setSearch, triggerSearch, applyTableFilter` (aligned with AD-05 live filtering) | |
| [x] | CHK-SCR-AD03-ACTN-002 | Reset Filters Button: Dynamic reset button appearing when active filters exist, restoring default empty filter states | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2018 (§3.35 ②) [94a29fa0] | `ad03-operators.js: resetFilters, ad03-reset-btn-container` (aligned with AD-05 reset button) | |
| [x] | CHK-SCR-AD03-ACTN-003 | "Invite New Admin" Toolbar CTA: Header action launching the Secure Invitation Modal | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2044 (§3.35 ④) [1532791a] | `ad03-operators.js:469-474, 584-665` | |
| [x] | CHK-SCR-AD03-ACTN-004 | Force Logout Row Action: Row action button prompting confirmation modal to revoke active Supabase Auth sessions while keeping `is_active=TRUE` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2036, L2071 (§3.35 ③, §3.35 共通) [3f2b0d02] | `ad03-operators.js:296-300, 519-536` | |
| [x] | CHK-SCR-AD03-ACTN-005 | Edit IP Whitelist Row Action: Launches IP Whitelist editor modal and synchronizes updates to `admin_users.ip_whitelist` and `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2038, L2057-L2063 (§3.35 ③, §3.35 ⑤) [6e05081e] | `ad03-operators.js:301-304, 799-857` | |
| [x] | CHK-SCR-AD03-ACTN-006 | Suspend / Activate Toggle Action: Inverts `is_active` state, revokes active tokens on suspension, and logs action; hidden on current user's self row | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2039, L2072, L2075 (§3.35 ③, §3.35 共通) [b6cdf01b] | `ad03-operators.js:306-310, 538-554` | |
| [x] | CHK-SCR-AD03-ACTN-007 | Delete Account Row Action: Soft deletes record with confirmation dialog; hidden on current user's self row | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2040, L2073, L2075 (§3.35 ③, §3.35 共通) [1989599f] | `ad03-operators.js:312-316, 557-581` | |
| [x] | CHK-SCR-AD03-ACTN-008 | Display Language Row Action (表示言語): Modal action to configure `admin_users.preferred_lang` (`en`, `my`, `ja`) on self row | MATCH | APPROVED | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2037, L2287 (§3.35 ③, §3.37.1) [b82d2240] | ad03-operators.js: Preferred Language modal on self row with audit logging | Verified |
| [x] | CHK-SCR-AD03-ACTN-009 | Submit Invitation Action: Submits invite form, generates user record with pending 2FA, sends invitation notification, and displays demo verification | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2053-L2055 (§3.35 ④) [2c0a35ff] | `ad03-operators.js:659-661, 675-725` | |
| [x] | CHK-SCR-AD03-ACTN-010 | Demo 2FA Activation Simulator: Modal action simulating invited admin clicking email link, setting 12+ char password, and enrolling TOTP 2FA | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2028, L2055, L1036-L1038 (§3.35 ③, §3.35 ④, §3.21.1) [394406b1] | `ad03-operators.js:249, 726-797` | |
| [x] | CHK-SCR-AD03-ACTN-011 | Delete Confirmation Target Identification: Confirmation modal dynamically presents target operator's name and email address to prevent accidental deletions | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2040 (§3.35 ③) [de5de49d] | `ad03-operators.js:563` | |
| [x] | CHK-SCR-AD03-ACTN-012 | Audited Role Modification Action: Changing operator role records audited `update_admin_role` action inside `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2066-L2075 (§3.35 共通) [fbd4a80f] | `ad03-operators.js: showEditRoleModal, saveOperatorRole, update_admin_role audit log` | Role modification action implemented via row action menu and modal with self-demotion & last-admin guards |
| [x] | CHK-SCR-AD03-ACTN-013 | Language Modal Japanese Exclusivity: Japanese (`ja`) UI language is exclusively selectable for admin operators in this modal, not exposed in global navbar | MATCH | APPROVED | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL47, L2037, L2287 (§0.2, §3.35 ③, §3.37.1) [c7c3d079] | ad03-operators.js: Japanese option available in admin language modal | Verified |

---

## 5. Authorization & Permissions

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-PERM-001 | Super Admin Exclusive Access: Screen access restricted to `super_admin` role; `operator` role and unauthenticated guests are denied access | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL165, L2066, L2511 (§1.4, §3.35 共通, §4.3.3) [5529bf56] | `shared/js/app.js:148; ad03-operators.js:16, 515` | |
| [x] | CHK-SCR-AD03-PERM-002 | Self-Protection Lock (自己締め出し防止): Suspend and Delete action buttons are strictly suppressed on current user's own row (`adm-001`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2039, L2040, L2075 (§3.35 ③, §3.35 共通) [392e6c21] | `ad03-operators.js:235, 306-317` | |
| [x] | CHK-SCR-AD03-PERM-003 | Last Super Admin Protection (最後の super_admin 削除不可): Server-side enforcement and UI defense preventing deletion or suspension of the final remaining `super_admin` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2074-L2075 (§3.35 共通) [32fd2a74] | `docs/01_bd/EzBookNow_画面設計書.md:L1869-L1870; ad03-operators.js:563` | |
| [x] | CHK-SCR-AD03-PERM-004 | Mandatory Audit Logging: All mutating administrative actions (`invite_admin`, `update_admin_role`, `suspend_admin`, `activate_admin`, `delete_admin`, `force_logout_admin`, `update_ip_whitelist`, `enable_admin_2fa`) synchronously record to `operation_logs` | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2066 (§3.35 共通) [f29cdc82] | `ad03-operators.js:154-166, 533, 546, 549, 578, 712, 788, 852` | |
| [x] | CHK-SCR-AD03-PERM-005 | Global IP Whitelist Fallback Rule: When individual `admin_users.ip_whitelist` is empty (`NULL` or `[]`), global CIDR whitelist defined in AD-02 applies | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2052 (§3.35 ④) [704fc322] | `ad03-operators.js:701` | |
| [x] | CHK-SCR-AD03-PERM-006 | Super Admin Minimum Count Invariant: Operational rule maintaining at least 2 active `super_admin` accounts to allow mutual 2FA recovery | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2074 (§3.35 共通) [71ef90ea] | `docs/01_bd/EzBookNow_画面設計書.md:L1869 (§3.35)` | |
| [x] | CHK-SCR-AD03-PERM-007 | Physical Break-Glass Recovery Protocol: Out-of-band sealed recovery codes procedure when all super admins lose access | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2074, L1080-L1085 (§3.35 共通, §3.21.2 (4)) [f3b967c2] | `docs/01_bd/EzBookNow_画面設計書.md:L1071-L1075, L1869` | |
| [x] | CHK-SCR-AD03-PERM-008 | Account Scope Separation Invariant: AD-03 strictly governs `admin_users`, while shop owner and staff accounts are segregated into AD-04 and S-04 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2076 (§3.35 共通) [595ed2e7] | `ad03-operators.js:12-58; shared/js/mock-data.js` | |

---

## 6. Screen State Handling

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-STAT-001 | Normal Populated State: 4 KPI summary cards, filter toolbar, and full 7-column operator table rendered with live data | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL1999-L2030 (§3.35 ①, §3.35 ②, §3.35 ③) [1aa13d73] | `ad03-operators.js:505-512` | |
| [x] | CHK-SCR-AD03-STAT-002 | Empty Search State: When filters match zero operators, displays friendly empty state illustration (`msg.empty.operators` / "No operator accounts found") with advice to adjust filters | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2042 (§3.35 ③) [26572e47] | `ad03-operators.js:220-231` | |
| [x] | CHK-SCR-AD03-STAT-003 | 2FA Pending State: Visually distinct red pill badge and demo action for accounts awaiting initial TOTP enrollment | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2007, L2028, L2055 (§3.35 ①, §3.35 ③, §3.35 ④) [f83cf259] | `ad03-operators.js:249-251` | |
| [x] | CHK-SCR-AD03-STAT-004 | Suspended Account State: Visual differentiation for `is_active=FALSE` records with inactive styling and "Activate" action button | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2029, L2039, L2072 (§3.35 ③, §3.35 共通) [2711245e] | `ad03-operators.js:258-260, 307-310` | |
| [x] | CHK-SCR-AD03-STAT-005 | Modal Active Backdrop State: Modals render with 16px backdrop blur, click-outside dismissal, and focus containment | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL1999, L2044, L2057, L2569 (§3.35 ④, §3.35 ⑤, §4.4.3) [ef51e8d0] | `ad03-operators.js:590-592, 734-736, 809-811` | |

---

## 7. Messages, I18n & Responsiveness

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-NOTI-001 | Confirmation & Toast Messages: Aligned with central catalog (`msg.valid.ip_format`, `msg.confirm.force_logout`, `msg.confirm.admin_invite`, `msg.confirm.admin_suspend`, `msg.confirm.admin_activate`, `msg.confirm.admin_delete`, `msg.empty.operators`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_メッセージ設計書.md:LL180, L200, L214-L217, L247 (§2.2, §2.3, §2.4) [d63838c4] | `ad03-operators.js:520-526, 534, 547, 550, 561-567, 579, 714` | |
| [x] | CHK-SCR-AD03-I18N-001 | Bilingual English & Myanmar Localization: Supports dynamic locale switching via `I18n.getLang()`, with headers and descriptions localized into Burmese | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL47, L1999, L2287 (§0.2, §3.35, §3.37.1) [b362c8da] | `ad03-operators.js:325, 501-503, 615, 624, 633` | |
| [x] | CHK-SCR-AD03-I18N-002 | Zero Raw Unicode Emojis: Strictly utilizes Lucide vector SVGs via `Components.icon()` / `getIcon()` (`shield`, `check`, `lock`, `globe`, `search`, `refresh`, `plus`, `x`, `logout`, `mail`, `send`, `alertCircle`) | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL10, L1999 (§0.1, §3.35) [e4bcb32e] | `ad03-operators.js:72-78, 176, 247, 265, 298, 303, 309, 314, 340, 350, 361, 372, 454, 460, 472, 596, 660, 740, 762, 814, 832` | |
| [x] | CHK-SCR-AD03-I18N-003 | Desktop & Tablet Viewport Benchmarks: Designed for PC/Tablet benchmark (1024px+ table with horizontal overflow scroll `min-width: 1050px`) per BD §4.6.1 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2612 (§4.6.1) [35b1658d] | `ad03-operators.js:485-498, 509` | |

---

## 8. Database Tables & Schema Dependencies (DB)

| Check | Item ID | Table Name | Required UI Data / Column | Current BD Schema (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD03-DB-001 | `admin_users` | `id`, `name`, `email`, `role`, `ip_whitelist`, `two_fa_status`, `is_active`, `preferred_lang`, `deleted_at`, `created_at` | docs/01_bd/EzBookNow_DB設計書.md:L1010-L1028 (§3.25) | MATCH | PENDING_REVIEW | NONE | ALIGNED | Powers all administrative user rows, status toggles, IP whitelists, and 2FA states | |
| [x] | CHK-SCR-AD03-DB-002 | `operation_logs` | `id`, `actor_id`, `actor_type`, `action`, `target_id`, `target_name`, `details`, `created_at` | docs/01_bd/EzBookNow_DB設計書.md:L1029-L1048 (§3.26) | MATCH | PENDING_REVIEW | NONE | ALIGNED | Synchronously logs all mutating actions (`invite_admin`, `suspend_admin`, etc.) for auditability | |

---

## 9. Backend API Endpoints & Contract Dependencies (API)

| Check | Item ID | Endpoint URL | HTTP Method | Auth / Role | Contract Scope & Payload Gap | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD03-API-001 | `/api/v1/admin/operators` | GET | super_admin | Returns list of operator accounts with role, status, 2FA status, and IP whitelist | MATCH | PENDING_REVIEW | NONE | ALIGNED | Standard administrative account listing endpoint | |
| [x] | CHK-SCR-AD03-API-002 | `/api/v1/admin/operators/invite` | POST | super_admin | Sends invitation email with set-password link, creates `admin_users` record | MATCH | PENDING_REVIEW | NONE | ALIGNED | Admin invitation endpoint via Supabase Auth | |
| [x] | CHK-SCR-AD03-API-003 | `/api/v1/admin/operators/:id/ip-whitelist` | PUT | super_admin | Updates JSONB `ip_whitelist` array for specified admin | MATCH | PENDING_REVIEW | NONE | ALIGNED | IP access control configuration endpoint | |
| [x] | CHK-SCR-AD03-API-004 | `/api/v1/admin/operators/:id/force-logout` | POST | super_admin | Revokes active Supabase Auth refresh tokens immediately | MATCH | PENDING_REVIEW | NONE | ALIGNED | Security revocation endpoint | |
| [x] | CHK-SCR-AD03-API-005 | `/api/v1/admin/operators/:id/status` | PATCH | super_admin | Toggles `is_active` (suspend/activate) and logs audit event | MATCH | PENDING_REVIEW | NONE | ALIGNED | Account activation toggle endpoint | |
| [x] | CHK-SCR-AD03-API-006 | `/api/v1/admin/operators/:id` | DELETE | super_admin | Soft deletes admin account (`deleted_at = NOW()`) with last super_admin guard | MATCH | PENDING_REVIEW | NONE | ALIGNED | Account soft-deletion endpoint | |
| [x] | CHK-SCR-AD03-API-007 | `/api/v1/admin/operators/me/language` | PATCH | super_admin, operator | Updates `preferred_lang` (`en`, `my`, `ja`) for current operator | MATCH | APPROVED | P1 | ALIGNED | Endpoint defined and simulated for self-row language update | Verified |

---

## 10. Screen ID & Route Reconciliation (SCID)

| Check | Item ID | Screen ID | Action | Route Path | Modal vs Page | Current BD Status (`01_bd/`) | Machine Status | Review Status | Sev | Disposition | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|---|:---:|---|:---:|:---:|:---:|:---:|---|---|
| [x] | CHK-SCR-AD03-SCID-001 | AD-03 | KEEP | `/admin/operators` | Full Page | Listed as AD-03 (運営者アカウント管理) in BD §1.4 and §3.35, renumbered from legacy AD-15 | MATCH | PENDING_REVIEW | NONE | ALIGNED | Authoritative Screen ID in BD catalog | |
| [x] | CHK-SCR-AD03-SCID-002 | AD-15 | ALIAS | `/admin/operators` | Full Page | Legacy mockup filename `ad03-operators.js` retained as implementation artifact | MATCH | PENDING_REVIEW | NONE | ALIGNED | Implementation file slug alignment confirmed | |

---

## 11. Basic Design vs Mockup Gap Matrix

| Check | Item ID | Requirement / Review Item | Machine Status | Review Status | Sev | Disposition | Source Ref & Hash | Evidence Ref & Note | Human Comment & Sign-off |
|:---:|---|---|:---:|:---:|:---:|:---:|---|---|---|
| [x] | CHK-SCR-AD03-GAP-001 | Legacy ID Renumbering from AD-15 to AD-03: Basic Design renumbered Operator Account Management from AD-15 to AD-03 (BD §3.35) while mockup preserves `ad03-operators.js` filename | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_ID再採番対応表.md:LL207 (§3.3) [0f2ba4c9] | Reconciled via SCID alias mapping | |
| [x] | CHK-SCR-AD03-GAP-002 | Missing "表示言語" (Preferred Language) Modal on Self Row: BD §3.35 ③ explicitly mandates a modal to configure `admin_users.preferred_lang` (`en`, `my`, `ja`) on the current user's self row | MATCH | APPROVED | P1 | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2037, L2287 (§3.35 ③, §3.37.1) [8079e437] | Implemented Preferred Language modal on self row | Verified |
| [x] | CHK-SCR-AD03-GAP-003 | Omission of Password Input in Invite Modal: Password entry omitted from invite dialog; invitee configures 12+ char password and 2FA TOTP upon initial sign-in per BD §3.35 ④ | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2048 (§3.35 ④) [af9d9451] | Fully implemented in `ad03-operators.js:608-611` | |
| [x] | CHK-SCR-AD03-GAP-004 | Deferred v1.2 Features Documentation: "2FA再設定リンク送信", "パスワード再設定メール送信", "全運営者を一斉ログアウト", and "未使用リカバリコード残数" are formally documented as next-release deferred items per BD §3.35 | MATCH | PENDING_REVIEW | NONE | ALIGNED | docs/01_bd/EzBookNow_画面設計書.md:LL2078-L2087 (§3.35 モックアップとの差分) [4ebb74b1] | Documented in BD difference notes; Breakglass fallback active | |
| [x] | CHK-SCR-AD03-GAP-005 | Auxiliary 4th KPI Card (IP Whitelist Security): Prototype renders an additional KPI card showing IP Whitelist Enforced status alongside the 3 BD cards | MATCH | APPROVED | P2 | ALIGNED | NOT_FOUND_IN_BD [b2f05f4a] | Purged from summaryCardsHtml; summary grid adjusted to 3 columns per BD §3.35 ① | Verified |

---

## 12. Engineering Review & Technical Proposals (စနစ်ဒီဇိုင်း ကိုက်ညီမှုနှင့် ဆုံးဖြတ်ချက် အဆိုပြုချက်များ)

### 12.1 Recommended Removals (မလိုအပ်၍ ဖြုတ်ပစ်ရန် အကြံပြုချက်များ)
- **Auxiliary 4th KPI Card (IP Whitelist Security)**: Purged from `ad03-operators.js` to match the exact 3 KPI cards specification of BD §3.35 ① (`Total Accounts`, `Active Accounts`, `2FA Enforcement Ratio`).

### 12.2 Recommended Additions (လက်တွေ့လိုအပ်သဖြင့် ဖြည့်စွက်ရန် အကြံပြုချက်များ)
- **"表示言語" (Preferred Language) Action Button on Self Row**:
  - **Discrepancy**: BD §0.2 (L47) and §3.35 ③ (L1804) mandate that the operator's own row feature an action button to open a modal for setting `admin_users.preferred_lang` to `en`, `my`, or `ja` (since operators do not have an independent user settings screen, Japanese language selection is housed here).
  - **Remediation Plan**: Add a localized "Language / ဘာသာစကား" button on the self row (`isSelf`) in `ad15-operators.js` opening a language picker dialog.
- **Operator Domain Validation on Invite Email**:
  - **Discrepancy**: BD §3.35 ④ (L1817) mandates corporate domain restriction (`運営ドメイン限定`). Mockup checks email format and array duplicates but lacks a regex domain check (e.g. `@ezbooknow.com`).
  - **Remediation Plan**: In `ScreenAD15.submitInvitation`, validate that `email.endsWith('@ezbooknow.com')`.

### 12.3 Items for Stakeholder Alignment & Decision (စိစစ်အတည်ပြုသူများနှင့် ဆွေးနွေးဆုံးဖြတ်ရန် အချက်များ)
- **Script Filename vs BD Screen ID Alignment (`ad15-operators.js` vs `AD-03`)**:
  - **Clarification**: In accordance with the ID renumbering table (2026-09-05), screen AD-15 was renumbered to **AD-03**. While `ad15-operators.js` functions reliably, aligning the filename to `ad03-operators.js` or providing dual exports ensures absolute clarity across engineering teams.
  - **Recommendation**: Maintain `ScreenAD15` as an alias and register `ScreenAD03` in `app.js` and `registry.json`.

### 12.4 Database Schema & DDL Alteration Proposals (စနစ်ဒီဇိုင်းအတွက် Database Table ပြင်ဆင်ရန် အဆိုပြုချက်များ)
- **No Schema Changes Required**: All attributes on AD-03 map directly to existing columns in `admin_users` (`id`, `name`, `email`, `role`, `ip_whitelist`, `two_fa_status`, `is_active`, `preferred_lang`, `deleted_at`) and `operation_logs` in `docs/01_bd/EzBookNow_DB設計書.md:L979-L1025 (§3.25, §3.26)`.

### 12.5 Backend API Endpoint Proposals (Backend API ပြင်ဆင်/ဖြည့်စွက်ရန် အဆိုပြုချက်များ)
- **Endpoint**: `PATCH /api/v1/admin/operators/me/language`
  - **Action**: `NEW` (Required for Self Row Language Selection)
  - **Auth / Role**: `super_admin`, `operator` (Bearer JWT)
  - **Request Body**:
    ```json
    {
      "preferred_lang": "ja"
    }
    ```
  - **Response Body**:
    ```json
    {
      "success": true,
      "preferred_lang": "ja",
      "updated_at": "2026-10-23T16:00:00Z"
    }
    ```
  - **Expected Status Codes**: `200 OK`, `400 Bad Request (INVALID_LANGUAGE_CODE)`, `401 Unauthorized`
  - **Business Rationale**: Allows logged-in administrators to persist their preferred UI language (`en`, `my`, `ja`) directly from their row on AD-03 per BD §0.2 L47, §3.35 ③ L1804, and DB §3.25 L989.

### 12.6 Screen ID & Route Revision Summary (Screen ID ဖြုတ်တိုး/ပြင်ဆင်မှု အကျဉ်းချုပ်)
| Screen ID | Screen Name | Action | Route Path | Package | Business Justification |
|---|---|:---:|---|:---:|---|
| **AD-03** | 運営者アカウント管理 | `KEEP` | `/admin/operators` | Pkg 1 | Authoritative Admin Account Management Screen (BD §1.4, §3.35) |
| **AD-15** | 運営者アカウント管理 (Legacy) | `ALIAS` | `/admin/operators` | Pkg 1 | Legacy implementation slug preserved in `ad15-operators.js` |

---

## 13. Human Review & Revalidation Sign-Off

| Review Round | Reviewer Name | Review Date | Decision | Comments & Notes |
|:---:|---|---|:---:|---|
| Verification Audit | Lead Reviewer Arbiter (v2.1.0) | 2026-10-23 | PENDING_REVIEW | Verified against authoritative BD sources by BD Detective Agent and Mockup Detective Agent. Direct ingestion of 9 BD requirements added; line numbers and 8-char SHA-256 hashes generated. 71 active items, Conformance 92.8%, Alignment 90.1%, 0 P0 Blockers. Awaiting formal human sign-off. |
