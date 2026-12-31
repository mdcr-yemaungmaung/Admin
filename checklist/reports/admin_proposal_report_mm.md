# Design Alignment Proposal: admin (မြန်မာဘာသာ အစီရင်ခံစာ)

| အချက်အလက် (Property) | တန်ဖိုး (Value) |
|---|---|
| စနစ်အမျိုးအစား (Variant) | `admin` |
| စစ်ဆေးသည့် နယ်ပယ် (Scope) | စီမံခန့်ခွဲသူ ပေါ်တယ် (AD-01 Dashboard, AD-02 Login, AD-03 Account Mgmt, AD-04 Shop Mgmt, AD-05 User Mgmt, AD-06 Master Mgmt, AD-07 Audit Log View) |
| အခြေခံစံသတ်မှတ်ချက် (SSOT) | `docs/01_bd/` (အခြေခံဒီဇိုင်း အသေးစိတ်သတ်မှတ်ချက်များ) |
| စစ်ဆေးသည့် Run ID | GAP-FIX-20261125-162500 |
| ထုတ်ဝေမှု အဆင်သင့်ဖြစ်မှု (Release Status) | **`REVIEW_REQUIRED`** |
| နောက်ဆုံး မွမ်းမံသည့်ရက်စွဲ (Last Updated) | 2026-11-25 16:25 +06:30 |

---

## ၁။ အမှုဆောင်အဆင့် အကျဉ်းချုပ် (Executive Summary & Purpose)

ဤဒီဇိုင်းကိုက်ညီမှု စစ်ဆေးခြင်း အစီရင်ခံစာသည် EzBookNow Admin Portal အတွက် အဓိက မျက်နှာပြင် (၇) ခုအား အခြေခံထား စစ်ဆေးထားပါသည်-
- **AD-01 (Management Dashboard / 管理ダッシュボード)**: MockData ချိတ်ဆက် KPI ကတ်ပြား ၄ ခု၊ Leaflet OpenStreetMap မြေပုံ၊ Section ⑦ တာဝန်ရှိသူ ဆောင်ရွက်ရန် အသိပေးချက်များ၊ Core Services စစ်ဆေးမှုနှင့် EN/MM/JA ၃ ဘာသာစနစ် ပါဝင်သည့် ဒက်ရှ်ဘုတ် (**68.8% Conformance, 66.3% Alignment; 2026-11-25 P1 ပြင်ဆင်ချက် အတည်ပြုပြီး**).
- **AD-02 (Admin Login / 管理者ログイン)**: IP Whitelist နှင့် 2FA TOTP စနစ်ဖြင့် စီမံခန့်ခွဲသူ အကောင့်ဝင်ရောက်မှု (**100.0% Conformance, 100.0% Alignment**).
- **AD-03 (Admin Account Management / 運営者アカウント管理)**: စနစ်စီမံခန့်ခွဲသူ အကောင့်များ၊ အခန်းကဏ္ဍ (Role)၊ IP ခွင့်ပြုစာရင်းနှင့် Session ဖျက်သိမ်းမှု စီမံခန့်ခွဲခြင်း (**100.0% Conformance, 100.0% Alignment**).
- **AD-04 (Shop Registration & Management / 店舗登録・管理)**: မိတ်ဖက် စားသောက်ဆိုင် အသစ်မှတ်ပုံတင်ခြင်း၊ ဆိုင်၏ လုပ်ငန်းအခြေအနေ (`approved`/`active`/`suspended`/`closed`) စီမံခန့်ခွဲခြင်း၊ စာချုပ်နှင့် အသုံးပြုမှု ကြီးကြပ်ခြင်း (**100.0% Conformance, 100.0% Alignment**).
- **AD-05 (User Management / ユーザー一覧管理)**: အသုံးပြုသူ အဖွဲ့ဝင် အကောင့်များ စီမံခန့်ခွဲခြင်း၊ အကောင့်ရပ်ဆိုင်း/ပြန်ဖွင့်ခြင်း၊ စီမံခန့်ခွဲသူမှ အပြီးဖျက်သိမ်းခြင်း၊ စကားဝှက် ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ပို့ခြင်းနှင့် ကြိုတင်စာရင်း အသေးစိတ် ကြည့်ရှုခြင်း (**100.0% Conformance, 100.0% Alignment**).
- **AD-06 (Master Data Management / マスタ管理)**: မြို့နယ်ဒေသများ (Areas)၊ အခပေးအစီအစဉ်များ (Shop Plans) နှင့် ကျသင့်ငွေတွက်ချက်မှု စည်းမျဉ်းများ (Billing Rules) အား Drag & Drop ဖြင့် အစဉ်လိုက် စီမံခြင်း၊ ပိတ်/ဖွင့်ခြင်းနှင့် အော်ဒစ်မှတ်တမ်း ရေးသွင်းခြင်း (Pkg1 တွင် Cuisine Genres အား BD §1.4 L168 အရ မျက်နှာပြင်မှ ကင်းလွတ်ခွင့်ပြုထားသည်) (**77.1% Conformance, 71.9% Alignment**).
- **AD-07 (Operation Audit Log View / 操作ログ閲覧)**: စနစ်နှင့် စီမံခန့်ခွဲသူများ၏ လုပ်ဆောင်ချက်များကို PDPA Section 24 နှင့်အညီ စစ်ဆေးခြင်း၊ လအလိုက် Partition ပြသခြင်း၊ Sentry ID ဖြင့် ဆက်စပ်စစ်ဆေးခြင်း၊ JSONB Payload အသေးစိတ် စစ်ဆေးခြင်းနှင့် Audit the Auditor မူဝါဒပါ CSV Export စနစ် (**100.0% Conformance, 100.0% Alignment**).

AD-01 တွင် 2026-11-25 P1 ပြင်ဆင်မှုဖြင့် P1 အချက် 20 ခု (`DISP-003`–`005`, `DISP-007`–`008`, `DISP-016`, `DISP-019`–`020`, `ACTN-004`, `ACTN-008`–`010`, `PERM-003`, `I18N-001`, `DB-002`–`005`, `DB-007`, `GAP-003`) နှင့် P2 3 ခု (`DISP-011`, `STAT-006`, `NOTI-001`) တို့ကို `MATCH` အဖြစ် ဖြေရှင်းပြီး `DISP-027` ကို ဖယ်ရှားနိုင်ခဲ့သဖြင့် Pkg 2/BD အဆင့် P1 5 ခုသာ ကျန်ရှိပါသည်။ ကျန်မျက်နှာပြင်များ၏ စုစုပေါင်းကိန်းဂဏန်းများကို မူလထုတ်ပြန်ထားသည့် တန်ဖိုးများအတိုင်း ဆက်လက်ဖော်ပြထားပါသည်။

---

## ၂။ အဓိက စစ်ဆေးတွေ့ရှိချက် မက်ထရစ် (Key Metrics & Audit Matrix)

| နယ်ပယ် / အုပ်စု | စုစုပေါင်း | MATCH (ကိုက်ညီ) | MISSING (မပါရှိ) | CONFLICT (ကွဲလွဲ) | EXTRA (ပိုလျှံ) | UNCLEAR (မသဲကွဲ) | Conformance Rate | Alignment Rate | Review Coverage |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **AD-01 Dashboard** | **80** | **53** | **3** | **10** | **3** | **11** | **68.8%** | **66.3%** | **25.0%** |
| **AD-02 Admin Login** | **51** | **50** | **0** | **0** | **1** | **0** | **100.0%** | **98.0%** | **51.0%** |
| **AD-03 Account Mgmt** | **71** | **71** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **AD-04 Shop Mgmt** | **94** | **94** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **AD-05 User Mgmt** | **90** | **90** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **AD-06 Master Mgmt** | **89** | **64** | **0** | **5** | **6** | **14** | **77.1%** | **71.9%** | **0.0%** |
| **AD-07 Audit Log View** | **104** | **104** | **0** | **0** | **0** | **0** | **100.0%** | **100.0%** | **100.0%** |
| **All seven screens (other screens carry forward published rows)** | **579** | **526** | **3** | **15** | **10** | **25** | **92.4%** | **90.8%** | **69.9%** |

AD-01 ကို 2026-11-25 တွင် ပြင်ဆင်အတည်ပြုပြီး sync လုပ်ထားပါသည်; ကျန်မျက်နှာပြင်များ၏ ကိန်းဂဏန်းများကို ယခင်အစီရင်ခံစာများမှ ဆက်လက်ယူဆောင်ထားပါသည်။

---

## ၃။ အဓိက ဖြေရှင်းရန် လိုအပ်ချက်များ (P0 Blockers & P1 Major Gaps)

| အဆင့် (Priority) | အကြောင်းအရာ အကျဉ်းချုပ် | မျက်နှာပြင် / Flow | အခြေခံ ဒီဇိုင်း (SSOT) | နမူနာ ကုဒ် အထောက်အထား | အကြံပြုချက် (Disposition) |
|:---:|---|:---:|---|---|:---:|
| P1 | CHK-SCR-AD06-GAP-001: ကျသင့်ငွေ စည်းမျဉ်းများ တက်ဘ် (`billing_settings`) လုံးဝမပါရှိခြင်း | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `ad16-master.js:L123-L273` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-002: ၂၀၂၆-၁၀-၁၈ Plan Billing အချက်များ (shop_limit, quota, trial terms) မပါရှိခြင်း | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `ad16-master.js:L267, L368-L414` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-003: Subscription Tier ကုဒ်ဟောင်းများ ဖြစ်နေခြင်း (core/growth/enterprise vs trial/starter/unlimited) | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `shared/js/mock-data.js:L815-L819` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-004: UI Icon များတွင် Raw Unicode Emoji များ သုံးထားခြင်း (`✏️`, `🔒`, `⠿`) | AD-06 | `.agents/AGENTS.md:§3` | `ad16-master.js:L152, L170, L195` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD06-GAP-005: `super_admin` သီးသန့် အခန်းကဏ္ဍ စစ်ဆေးမှု မပါရှိခြင်း | AD-06 | `docs/01_bd/EzBookNow_画面設計書.md:§3.24` | `ad16-master.js:L11-L15, L292` | Historical finding; superseded by the [current AD-06 audit](../verification/AD-06_verification_report.md). |
| P1 | CHK-SCR-AD05-GAP-001: Mockup ကုဒ်ဖိုင်အမည် `ad03-users.js` အဟောင်းဖြစ်နေပြီး BD Standard မှာ AD-05 ဖြစ်ခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§1.4, §3.32` | `ad03-users.js:L31` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-002: PDPA အရ အီးမေးလ်အား ကြယ်ပွင့်ဖြင့် မူလ ဖုံးအုပ်ထားမှုနှင့် ဖွင့်ကြည့်ခြင်း မှတ်တမ်း မပါရှိခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js:L307-L311` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-003: အကောင့်ရပ်ဆိုင်းရာတွင် ရှိပြီးသား ဘွတ်ကင်များ ထိန်းသိမ်းရမည့်အစား ပယ်ဖျက်မည်ဟု သတိပေးနေခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32.1(2)` | `ad03-users.js:L444` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-004: အကောင့်ပြန်ဖွင့်ရာတွင် အတည်ပြုချက်နှင့် အကြောင်းရင်း ရေးသွင်းရမည့် အဆင့် မပါရှိခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32.1(4)` | `ad03-users.js:L536-L553` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-005: အသုံးပြုသူ အချက်အလက် အသေးစိတ်နှင့် ရက် ၉၀ မလာရောက်မှု အကျဉ်းချုပ် မပါရှိခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-006: အသုံးပြုသူ၏ ယခင် ကြိုတင်စာရင်းများ စာရင်းနှင့် စစ်ထုတ်မှုများ မပါရှိခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-007: ကြိုတင်စာရင်း တစ်ခုချင်း အသေးစိတ် စစ်ဆေးသည့် Modal (Review Issue No.41) မပါရှိခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-008: စကားဝှက် ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ပို့ခလုတ် မပါရှိခြင်း (SSO အကောင့်များအတွက် ပိတ်ထားရမည်) | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD05-GAP-009: စက်ပစ္စည်း ပျောက်ဆုံးပါက ဆက်ရှင်အားလုံးမှ အတင်းထွက်ခိုင်းသည့် ခလုတ် မပါရှိခြင်း | AD-05 | `docs/01_bd/EzBookNow_画面設計書.md:§3.32` | `ad03-users.js` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD04-GAP-001: ဆိုင်အသစ် မှတ်ပုံတင်ခြင်း လုပ်ငန်းစဉ် (BD §3.36 ⓪) | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ⓪` | `ad04-shop-management.js:L582-L788` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-002: UI Icon များတွင် Raw Unicode Emoji များ သုံးထားခြင်း (Lucide SVG များဖြင့် အစားထိုးပြီး) | AD-04 | `.agents/AGENTS.md:§3` | `ad04-shop-management.js` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-003: `approved` (လက်ခံရန် ပြင်ဆင်နေဆဲ) အခြေအနေ ခလုတ် မပါရှိခြင်း | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ①` | `ad04-shop-management.js:L287-L310` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-004: ဆိုင်ပိတ်သိမ်းရာတွင် အနာဂတ် ကြိုတင်စာရင်း ကိုင်တွယ်မှု မပါရှိခြင်း | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ①` | `ad04-shop-management.js:L313-L393` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-005: ပိုင်ရှင်အခြေပြု စာချုပ်နှင့် အသုံးပြုမှု စာမျက်နှာခွဲ မပါရှိခြင်း | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.36 ③` | `ad04-shop-management.js:L931-L1044` | **RESOLVED** |
| P1 | CHK-SCR-AD04-GAP-006: ဆိုင်ပိုင်ရှင်ထံ 2FA ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ပို့ခလုတ် မပါရှိခြင်း | AD-04 | `docs/01_bd/EzBookNow_画面設計書.md:§3.21.2, §3.36 ②` | `ad04-shop-management.js:L491-L503` | **RESOLVED** |
| P1 | CHK-SCR-AD03-GAP-002: မိမိတန်းတွင် "表示言語" (Language) ရွေးချယ်ခလုတ် မပါရှိခြင်း | AD-03 | `docs/01_bd/EzBookNow_画面設計書.md:§3.35 ③` | `ad15-operators.js:L294-L318` | **ACTION_REQUIRED** |
| P1 | CHK-SCR-AD02-GAP-001: Mockup ကုဒ်တွင် မူလ ID AD-10 ကျန်ရှိနေခြင်း | AD-02 | `docs/01_bd/EzBookNow_ID再採番対応表.md:L206` | `ad02-login.js` | **RESOLVED** |
| P2 | CHK-SCR-AD05-GAP-012: အပိုဆောင်း လက်ရှိဘွတ်ကင်အရေအတွက် (Active Bookings) ကော်လံ ပါရှိနေခြင်း | AD-05 | `docs/06_mockup/admin/DESIGN.md` | `ad03-users.js:L330-L337` | **ACCEPTED_DEVIATION** |
| P2 | CHK-SCR-AD03-GAP-005: အပိုဆောင်း IP Whitelist Security KPI ကတ်ပြား ပါရှိနေခြင်း | AD-03 | `docs/01_bd/EzBookNow_画面設計書.md:§3.35 ①` | `ad03-operators.js` | **RESOLVED** |
| P2 | CHK-SCR-AD02-GAP-003: UI အတွင်း Error Simulator ခလုတ်များ တိုက်ရိုက်ပါရှိခြင်း | AD-02 | `.github/instructions/mockup.instructions.md:§0.2` | `ad02-login.js (StateDock)` | **RESOLVED** |

---

## ၄။ နည်းပညာနှင့် စနစ်ဆိုင်ရာ အကြံပြုချက်များ (Technical Proposals)

### ၄.၁ ဒေတာဘေ့စ် ပြင်ဆင်ရန် အကြံပြုချက်များ (Safe Database Proposals — Pure Table Format)
*မှတ်ချက်- စီမံခန့်ခွဲမှု စည်းမျဉ်း §၈ အရ အစီရင်ခံစာများတွင် တိုက်ရိုက် SQL Code Block များ ရေးသားခြင်းကို တားမြစ်ထားပြီး၊ ဇယားပုံစံဖြင့်သာ ဖော်ပြရမည်။*

| စဉ် | ပစ်မှတ် ဇယား (Target Table) | အဆိုပြု အကွက် / အပြောင်းအလဲ | ဒေတာအမျိုးအစားနှင့် ကန့်သတ်ချက် | ပစ်မှတ် မျက်နှာပြင် | ဖြေရှင်းပေးမည့် လုပ်ငန်းလိုအပ်ချက် | အသုံးပြုသူနှင့် စနစ်အပေါ် သက်ရောက်မှု | မူလတန်ဖိုးနှင့် ဖြည့်စွက်မှု |
|:---:|---|---|---|---|---|---|---|
| ၁ | `admin_users` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 25 | AD-01, AD-02, AD-03, AD-07 | အခြေခံ ဒေတာဘေ့စ် ဒီဇိုင်းဖြင့် လုံလောက်စွာ ထောက်ပံ့ထားသည် | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၂ | `operation_logs` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 28 | AD-01, AD-03, AD-04, AD-05, AD-06, AD-07 | စီမံခန့်ခွဲသူ၏ ပြောင်းလဲမှုများနှင့် CSV Export အား Audit the Auditor အဖြစ် မှတ်တမ်းတင်နိုင်သည် | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၃ | `shops` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 3 | AD-04 | မိတ်ဖက် ဆိုင်များ၏ အချက်အလက်၊ လိပ်စာ၊ အခြေအနေနှင့် သီးသန့် Slug | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၄ | `subscriptions` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 36 | AD-04 | စာချုပ်အဆင့်၊ စမ်းသပ်ကာလနှင့် ကျသင့်ငွေဆိုင်ရာ သဘောတူညီချက်များ | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၅ | `subscription_usages` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 37 | AD-04 | လစဉ် အမှန်တကယ် လာရောက်မှုနှင့် ကျသင့်ငွေတွက်ချက်မှု အခြေခံ | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၆ | `users` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 2 | AD-05 | အထွေထွေ အသုံးပြုသူ အချက်အလက်၊ အခြေအနေ၊ ဘာသာစကားနှင့် ပျက်ပြယ်မှု အမှတ်အသား | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၇ | `reservations` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 5 | AD-05 | ကြိုတင်စာရင်း သမိုင်း၊ နေရာခွဲဝေမှု၊ မီနူးအချက်အလက်၊ ကျသင့်ငွေနှင့် ပယ်ဖျက်မှု | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၈ | `shop_plans` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 3 | AD-06 | နှုန်းထား၊ ကန့်သတ်ချက်၊ ကိုတာနှင့် စမ်းသပ်ကာလ စည်းကမ်းချက်များ | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |
| ၉ | `billing_settings` | ပြင်ဆင်ရန် မလိုအပ်ပါ | လက်ရှိ Table 43 | AD-06 | တစ်ပြေးညီ ကျသင့်ငွေတွက်ချက်မှု စည်းမျဉ်းများ (၂၀၂၆-၁၀-၁၈) | သက်ရောက်မှု မရှိပါ | သတ်မှတ်ပြီးဖြစ်သည် |

### ၄.၂ Backend REST API သတ်မှတ်ချက်များ (REST API Proposals)

| စဉ် | Method | Endpoint URL | ခွင့်ပြု အခန်းကဏ္ဍ (Auth) | ပစ်မှတ် မျက်နှာပြင် | ရည်ရွယ်ချက်နှင့် အချက်အလက် လိုအပ်ချက် |
|:---:|:---:|---|---|---|---|
| ၁ | `POST` | `/api/v1/auth/admin/login` | `guest` | AD-02 | စီမံခန့်ခွဲသူ အကောင့်ဝင်ရောက်မှု စစ်ဆေးခြင်း |
| ၂ | `POST` | `/api/v1/auth/admin/mfa/verify` | `operator` | AD-02 | 2FA ဒုတိယအဆင့် ကုဒ် စစ်ဆေးခြင်း |
| ၃ | `POST` | `/api/v1/admin/batch/rerun` | `super_admin` | AD-01 | ပျက်ကွက်သွားသော Batch လုပ်ငန်းများကို ပြန်လည်မောင်းနှင်ခြင်း |
| ၄ | `GET` | `/api/v1/admin/operators` | `super_admin` | AD-03 | အော်ပရေတာ အကောင့်စာရင်း ထုတ်ယူခြင်း |
| ၅ | `POST` | `/api/v1/admin/operators/invite` | `super_admin` | AD-03 | စီမံခန့်ခွဲသူ အသစ်ဖိတ်ခေါ်ခြင်း |
| ၆ | `PUT` | `/api/v1/admin/operators/:id/ip-whitelist` | `super_admin` | AD-03 | IP Whitelist ပြင်ဆင်သတ်မှတ်ခြင်း |
| ၇ | `POST` | `/api/v1/admin/operators/:id/force-logout` | `super_admin` | AD-03 | အော်ပရေတာ အကောင့်အား ဆက်ရှင်မှ ချက်ချင်း ထွက်ခိုင်းခြင်း |
| ၈ | `PATCH` | `/api/v1/admin/operators/:id/status` | `super_admin` | AD-03 | အကောင့် ဖွင့်/ပိတ် အခြေအနေ ပြောင်းလဲခြင်း |
| ၉ | `DELETE` | `/api/v1/admin/operators/:id` | `super_admin` | AD-03 | စီမံခန့်ခွဲသူ အကောင့်ဖျက်သိမ်းခြင်း |
| ၁၀ | `PATCH` | `/api/v1/admin/operators/me/language` | `operator` | AD-03 | အသုံးပြုသူ ကိုယ်တိုင် ဘာသာစကား ပြောင်းလဲခြင်း |
| ၁၁ | `POST` | `/api/v1/admin/shops` | `super_admin` | AD-04 | စားသောက်ဆိုင်၊ ပိုင်ရှင်နှင့် စာချုပ် တစ်ပြိုင်နက် မှတ်ပုံတင်ခြင်း |
| ၁၂ | `POST` | `/api/v1/admin/shops/:id/close` | `super_admin` | AD-04 | ဆိုင်ပိတ်သိမ်းခြင်းနှင့် အနာဂတ် ဘွတ်ကင်များ စီမံခြင်း |
| ၁၃ | `GET` | `/api/v1/admin/shops/:id/unnotified-bookings.csv` | `super_admin, operator` | AD-04 | အီးမေးလ်မရှိသော ဧည့်သည်ဘွတ်ကင်များ CSV ထုတ်ယူခြင်း |
| ၁၄ | `POST` | `/api/v1/admin/shops/:id/owners/:ownerId/reset-2fa` | `super_admin, operator` | AD-04 | ဆိုင်ပိုင်ရှင်ထံ 2FA ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ပို့ခြင်း |
| ၁၅ | `GET` | `/v1/admin/users` | `operator, super_admin` | AD-05 | အီးမေးလ် ဖုံးအုပ်မှုနှင့် စာမျက်နှာအလိုက် အသုံးပြုသူစာရင်း ထုတ်ယူခြင်း |
| ၁၆ | `GET` | `/v1/admin/users/metrics` | `operator, super_admin` | AD-05 | အသုံးပြုသူ အရေအတွက် အကျဉ်းချုပ် ကိန်းဂဏန်းများ ရယူခြင်း |
| ၁၇ | `GET` | `/v1/admin/users/:id/reservations` | `operator, super_admin` | AD-05 | သီးသန့် အသုံးပြုသူ၏ ယခင် ကြိုတင်စာရင်း သမိုင်း ထုတ်ယူခြင်း |
| ၁၈ | `GET` | `/v1/admin/reservations/:id` | `operator, super_admin` | AD-05 | ကြိုတင်စာရင်း တစ်ခုလုံး၏ အသေးစိတ် အချက်အလက် အပြည့်အစုံ ရယူခြင်း (Review No.41) |
| ၁၉ | `POST` | `/v1/admin/users/:id/suspend` | `operator, super_admin` | AD-05 | အကြောင်းရင်း သတ်မှတ်၍ အကောင့် ရပ်ဆိုင်းခြင်း (လက်ရှိဘွတ်ကင်များ မပျက်ပါ) |
| ၂၀ | `POST` | `/v1/admin/users/:id/reactivate` | `operator, super_admin` | AD-05 | အကြောင်းရင်း မှတ်တမ်းတင်၍ အကောင့် ပြန်လည်ဖွင့်လှစ်ခြင်း |
| ၂၁ | `POST` | `/v1/admin/users/:id/withdraw` | `operator, super_admin` | AD-05 | အပြီးတိုင် ဖျက်သိမ်းခြင်း၊ အနာဂတ်ဘွတ်ကင်များ ပယ်ဖျက်ခြင်းနှင့် ကိုယ်ရေးအချက်အလက် ကွယ်ဝှက်ခြင်း |
| ၂၂ | `POST` | `/v1/admin/users/:id/password-reset` | `operator, super_admin` | AD-05 | စကားဝှက် ပြန်လည်သတ်မှတ်ရန် လင့်ခ်ပို့ခြင်း (SSO အကောင့်များအတွက် ပိတ်ထားသည်) |
| ၂၃ | `POST` | `/v1/admin/users/:id/force-logout` | `operator, super_admin` | AD-05 | ဆက်ရှင်အားလုံးမှ အတင်းထွက်ခွာစေခြင်း |
| ၂၄ | `POST` | `/v1/admin/users/:id/unmask-email` | `operator, super_admin` | AD-05 | အီးမေးလ် အပြည့်အစုံ ဖော်ပြခြင်းနှင့် operation_logs သို့ တိုက်ရိုက် မှတ်တမ်းတင်ခြင်း |
| ၂၅ | `GET` | `/api/v1/admin/master/billing-settings` | `super_admin` | AD-06 | ကျသင့်ငွေ စည်းမျဉ်းများ စာရင်း ထုတ်ယူခြင်း |
| ၂၆ | `POST` | `/api/v1/admin/master/billing-settings` | `super_admin` | AD-06 | နောင်လာမည့်လမှ စတင်အသက်ဝင်မည့် ကျသင့်ငွေ စည်းမျဉ်းသစ် ထည့်သွင်းခြင်း |
| ၂၇ | `GET` | `/api/v1/admin/audit-logs` | `operator, super_admin` | AD-07 | ကာလ၊ လုပ်ဆောင်သူ၊ လုပ်ဆောင်ချက်နှင့် ပစ်မှတ်အလိုက် စစ်ထုတ်ထားသော အော်ဒစ်မှတ်တမ်းများ ထုတ်ယူခြင်း |
| ၂၈ | `GET` | `/api/v1/admin/audit-logs/:id` | `operator, super_admin` | AD-07 | သီးသန့် အော်ဒစ်မှတ်တမ်းနှင့် JSONB Request Payload အပြည့်အစုံ ရယူခြင်း |
| ၂၉ | `POST` | `/api/v1/admin/audit-logs/export` | `operator, super_admin` | AD-07 | အော်ဒစ်မှတ်တမ်း CSV အား Background Batch ဖြင့် ထုတ်ယူရန် တောင်းဆိုခြင်းနှင့် export_rpt10 မှတ်တမ်း ရေးသွင်းခြင်း |
| ၃၀ | `GET` | `/api/v1/admin/audit-logs/stats` | `operator, super_admin` | AD-07 | ဒက်ရှ်ဘုတ် KPI ကတ်ပြားများအတွက် အကျဉ်းချုပ် စုစုပေါင်း ကိန်းဂဏန်းများ ရယူခြင်း |

### ၄.၃ မျက်နှာပြင် ID နှင့် လမ်းကြောင်း ညှိနှိုင်းမှု (Route Reconciliation)

| Screen ID | လက်ရှိ လမ်းကြောင်း | စံသတ်မှတ် လမ်းကြောင်း | လုပ်ဆောင်ချက် | ရှင်းလင်းချက် |
|:---:|---|---|:---:|---|
| AD-01 | `/admin/dashboard` | `/admin/dashboard` | `KEEP` | အတည်ပြု စနစ်စီမံခန့်ခွဲမှု ဒက်ရှ်ဘုတ် (BD §1.4, §3.31) |
| AD-02 | `/admin/login` | `/admin/login` | `KEEP` | အခြေခံဒီဇိုင်း §1.3 နှင့် §2.2 အတိုင်း ကိုက်ညီသည် |
| AD-03 | `/admin/operators` | `/admin/operators` | `KEEP` | အတည်ပြု စီမံခန့်ခွဲသူ အကောင့်စီမံခန့်ခွဲမှု (AD-15 မှ ပြောင်းလဲသတ်မှတ်ထားသည်) |
| AD-04 | `/admin/shop-management` | `/admin/shop-management` | `KEEP` | အတည်ပြု စားသောက်ဆိုင် မှတ်ပုံတင်နှင့် စီမံခန့်ခွဲမှု (BD §1.4, §3.36) |
| AD-05 | `/admin/users` | `/admin/users` | `KEEP` | အတည်ပြု အသုံးပြုသူ စာရင်း စီမံခန့်ခွဲမှု (BD §1.4, §3.32, AD-03 မှ ပြောင်းလဲသတ်မှတ်ထားသည်) |
| AD-06 | `/admin/master` | `/admin/master` | `KEEP` | အတည်ပြု မာစတာ အချက်အလက် စီမံခန့်ခွဲမှု (BD §1.4, §3.24) |
| AD-07 | `/admin/audit-log` | `/admin/audit-log` | `KEEP` | အတည်ပြု စနစ်လုပ်ဆောင်ချက် မှတ်တမ်း ကြည့်ရှုခြင်း (BD §1.4, §3.34) |
| AD-03 | `/admin/users` | `/admin/users` | `ALIAS` | မူလ Mockup ကုဒ်ဖိုင်အမည် `ad03-users.js` အား ကုဒ် Alias အဖြစ် ဆက်လက်ထိန်းသိမ်းထားသည် |
| AD-08 | `/admin/audit-log` | `/admin/audit-log` | `ALIAS` | မူလ `ad08-audit-log.js` အား ကုဒ် Alias အဖြစ် ဆက်လက်ထိန်းသိမ်းထားသည် |
| AD-10 | `/admin/login` | `/admin/login` | `ALIAS` | ယခင် ID အဟောင်းအား Alias အဖြစ် ထိန်းသိမ်းထားသည် |
| AD-15 | `/admin/operators` | `/admin/operators` | `ALIAS` | မူလ `ad15-operators.js` အား ကုဒ် Alias အဖြစ် ထိန်းသိမ်းထားသည် |
| AD-16 | `/admin/master` | `/admin/master` | `ALIAS` | မူလ `ad16-master.js` အား ကုဒ် Alias အဖြစ် ထိန်းသိမ်းထားသည် |
| AD-17 | `/admin/shop-management` | `/admin/shop-management` | `ALIAS` | မူလ `ad17-shop-management.js` အား ကုဒ် Alias အဖြစ် ထိန်းသိမ်းထားသည် |
| AD-18 | `/admin/shop-management` | `/admin/shop-management` | `RETIRE` | ယခင် မှတ်ချက်ခေါင်းစဉ်အဟောင်းအား တရားဝင် ပယ်ဖျက်ပြီး AD-04 သို့ ပြောင်းလဲထားသည် |
| AD-AUDIT | `/admin/audit` | `/admin/audit` | `ALIAS` | Router တွင် မှတ်ပုံတင်ထားသော အမြန်သွား လမ်းကြောင်း အတိုကောက် |
| AD-EXPORT | `/admin/export` | `/admin/export` | `RETIRE` | ယခင် လမ်းကြောင်းအဟောင်းအား ပယ်ဖျက်ပြီး သီးသန့် အစီရင်ခံစာများသို့ ပြောင်းလဲထားသည် |

---

## ၅။ ရှေ့ဆက်ဆောင်ရွက်ရန် အကြံပြုချက်များ (Next Steps)

၁။ **ရက်စွဲ စစ်ထုတ်မှု ကန့်သတ်ချက် ထည့်သွင်းခြင်း (AD-07)**: `ad08-audit-log.js` တွင် ရှာဖွေနိုင်သည့် ရက်စွဲကာလအား အများဆုံး ၃ လအထိသာ ကန့်သတ်ရန် (`msg.valid.period_too_long`) နှင့် စတင်ရက်သည် ပြီးဆုံးရက်ထက် မကြီးစေရန် စစ်ဆေးမှု ထည့်သွင်းရန်။  
၂။ **Export Modal အတွင်း Raw Emoji ဖယ်ရှားခြင်း (AD-07)**: Export Confirmation Modal အတွင်းရှိ Raw Unicode Emoji (`🗓️`, `👤`, `🎯`, `📊`, `🔒`) များကို Lucide Vector SVG များဖြင့် အစားထိုးရန်နှင့် Hardcoded အရောင်များကို Design Token သို့ ပြောင်းလဲရန်။  
၃။ **ကျသင့်ငွေ စည်းမျဉ်းများနှင့် Master သန့်ရှင်းရေး (AD-06)**: BD §1.4 (L168) နှင့် L899 အရ Pkg1 တွင် မျက်နှာပြင်မှ ထိန်းသိမ်းရန် မလိုသော Cuisine Genres Tab အား ဖယ်ရှားပြီး Areas, Plans, Billing Rules တက်ဘ် (၃) ခုဖြင့် သတ်မှတ်ခြင်း၊ Toolbar နှင့် 403 Card ပေါ်ရှိ Demo Role Switcher များကို UI Body မှ ရှင်းထုတ်၍ StateDock သို့သာ ရွှေ့ပြောင်းခြင်း၊ Plan ကုဒ်များကို `trial`/`starter`/`standard` သို့ ချိတ်ဆက်ခြင်းနှင့် Raw Emoji များကို Lucide Vector SVG များဖြင့် အစားထိုးခြင်း။  
၄။ **အကောင့်ရပ်ဆိုင်းမှု စည်းမျဉ်း ရှင်းလင်းခြင်း (AD-05)**: `ad03-users.js` တွင် အကောင့်ရပ်ဆိုင်းပါက ရှိပြီးသား ဘွတ်ကင်များ မပျက်ပြယ်ဘဲ ဆက်လက်တည်ရှိမည့်အကြောင်း ပြင်ဆင်ရန်နှင့် အကောင့်ပြန်ဖွင့်ရာတွင် အကြောင်းရင်း ရေးသွင်းရမည့် အဆင့် ထည့်သွင်းရန်။  
၅။ **အသုံးပြုသူ အသေးစိတ်နှင့် ကြိုတင်စာရင်း Modal (AD-05)**: အသုံးပြုသူ၏ အချက်အလက်၊ ရက် ၉၀ မလာရောက်မှု အကျဉ်းချုပ်နှင့် Review Issue No.41 ပါ ကြိုတင်စာရင်း အသေးစိတ် စစ်ဆေးသည့် ပြတင်းပေါက်ကို ဖြည့်စွက်ရန်။  
၆။ **ဆိုင်အသစ် မှတ်ပုံတင်ခြင်း (AD-04)**: ဆိုင်အသစ် မှတ်ပုံတင်ခြင်း လုပ်ငန်းစဉ် (BD §3.36 ⓪) အတွက် "+ Register Shop" ခလုတ်နှင့် Modal ထည့်သွင်းရန်။  
