/* S-02-A Password Reset & 2FA Setup Screen (Better Auth + Amazon SES 1-time link demo) */
const ScreenS02A = (() => {
  let linkState = 'valid'; // 'valid' | 'expired' | 'used'

  function setLinkState(state) {
    linkState = state;
    render();
  }

  function render() {
    const lang = (typeof I18n !== 'undefined' && I18n.getLang) ? I18n.getLang() : 'en';
    const isMm = lang === 'mm';
    const isJa = lang === 'ja';
    const t3 = (en, mm, ja) => isMm ? mm : isJa ? ja : en;

    const params = new URLSearchParams((window.location.hash.split('?')[1] || '').split('#')[0]);
    const paramEmail = params.get('email') || 'admin@ezbooknow.com';
    const paramState = params.get('state');
    if (paramState && ['valid', 'expired', 'used'].includes(paramState)) {
      linkState = paramState;
    }

    const reqId = (typeof Components !== 'undefined' && Components.makeRequestId) ? Components.makeRequestId() : 'req-s02a-demo';

    const stateTabsHtml = `
      <div style="display:flex;gap:6px;justify-content:center;margin-bottom:16px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm ${linkState === 'valid' ? 'btn-primary' : 'btn-ghost'}" style="border:1px solid var(--color-outline-variant);" onclick="ScreenS02A.setLinkState('valid')">
          ${t3('Valid Link', 'အသစ်/သက်တမ်းရှိ', '有効リンク')}
        </button>
        <button type="button" class="btn btn-sm ${linkState === 'expired' ? 'btn-primary' : 'btn-ghost'}" style="border:1px solid var(--color-outline-variant);" onclick="ScreenS02A.setLinkState('expired')">
          ${t3('Expired Link', 'သက်တမ်းကုန်', '期限切れ')}
        </button>
        <button type="button" class="btn btn-sm ${linkState === 'used' ? 'btn-primary' : 'btn-ghost'}" style="border:1px solid var(--color-outline-variant);" onclick="ScreenS02A.setLinkState('used')">
          ${t3('Already Used', 'သုံးပြီးသား', '使用済み')}
        </button>
      </div>`;

    let bodyHtml = '';
    if (linkState === 'expired') {
      bodyHtml = `
        ${typeof Components !== 'undefined' && Components.errorBanner ? Components.errorBanner({
          code: 'AUTH_LINK_EXPIRED',
          message: 'This Better Auth one-time reset link has expired. Please request a new link sent via Amazon SES.',
          messageMm: 'ဤ Better Auth တစ်ကြိမ်သုံး reset link သည် သက်တမ်းကုန်သွားပါပြီ။ Amazon SES မှတစ်ဆင့် link အသစ် ပြန်တောင်းပါ။',
          messageJa: 'このワンタイム再設定リンクの有効期限が切れています。Amazon SES経由で新しいリンクを再発行してください。',
          requestId: reqId
        }) : '<p>Link expired.</p>'}
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px;">
          <button type="button" class="btn btn-primary btn-block" onclick="showToast('info', '${t3('Reset Link Requested', 'Link အသစ် တောင်းဆိုပြီး', '再発行を依頼')}', '${t3('A new Better Auth link would be emailed via Amazon SES.', 'Better Auth link အသစ်ကို Amazon SES ဖြင့် ပို့ပေးပါမည်။', 'Amazon SESで新しいリンクを送信します。')}'); ScreenS02A.setLinkState('valid');">
            ${t3('Request New Reset Link', 'Link အသစ် ပြန်တောင်းမည်', '新しいリンクを再発行')}
          </button>
          <button type="button" class="btn btn-ghost btn-block" onclick="Router.navigate('/admin/login')">
            ${t3('Back to Admin Login', 'Admin Login သို့ ပြန်သွားမည်', '管理者ログインに戻る')}
          </button>
        </div>`;
    } else if (linkState === 'used') {
      bodyHtml = `
        ${typeof Components !== 'undefined' && Components.errorBanner ? Components.errorBanner({
          code: 'AUTH_LINK_ALREADY_USED',
          message: 'This one-time link has already been used. For security, please sign in or request another reset link.',
          messageMm: 'ဤတစ်ကြိမ်သုံး link ကို အသုံးပြုပြီးဖြစ်ပါသည်။ လုံခြုံရေးအရ Login ဝင်ပါ သို့မဟုတ် link အသစ် ပြန်တောင်းပါ။',
          messageJa: 'このワンタイムリンクはすでに使用されています。ログインするか、再度リンクを請求してください。',
          requestId: reqId
        }) : '<p>Link already used.</p>'}
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px;">
          <button type="button" class="btn btn-primary btn-block" onclick="Router.navigate('/admin/login')">
            ${t3('Go to Admin Login', 'Admin Login သို့ သွားမည်', '管理者ログインへ')}
          </button>
          <button type="button" class="btn btn-ghost btn-block" onclick="ScreenS02A.setLinkState('valid')">
            ${t3('Preview Valid Link Form', 'Link အသစ် ပုံစံပြန်ကြည့်မည်', '有効フォームを表示')}
          </button>
        </div>`;
    } else {
      bodyHtml = `
        <div style="font-size:12px;color:var(--color-on-surface-variant);background:var(--color-surface-container-low);border:1px solid var(--color-outline-variant);border-radius:8px;padding:8px 12px;margin-bottom:14px;text-align:left;">
          <strong>Better Auth + Amazon SES</strong> · ${t3(`One-time setup link for ${paramEmail}. All existing auth sessions close after reset.`, `${paramEmail} အတွက် တစ်ကြိမ်သုံး link ဖြစ်ပါသည်။ ပြင်ဆင်ပြီးပါက ရှိပြီးသား auth session အားလုံး ပိတ်ပါမည်။`, `${paramEmail} 向けワンタイムリンク。更新後は既存セッションをすべて終了します。`)}
        </div>
        <form class="login-card__form" onsubmit="event.preventDefault(); ScreenS02A.completeReset();">
          <div class="form-group">
            <label class="form-label">${t3('New Password (12+ chars, 3+ types)', 'စကားဝှက်အသစ် (၁၂ လုံးအနည်းဆုံး)', '新しいパスワード（12文字以上・3種以上）')}</label>
            <input type="password" class="form-input" placeholder="••••••••••••" required minlength="12">
          </div>
          <div class="form-group">
            <label class="form-label">${t3('Confirm Password', 'စကားဝှက် ထပ်မံရိုက်ပါ', 'パスワード確認')}</label>
            <input type="password" class="form-input" placeholder="••••••••••••" required minlength="12">
          </div>
          <div class="form-group">
            <label class="form-label">${t3('6-Digit Authenticator Code (2FA)', '6-လုံး Authenticator ကုတ် (2FA)', '6桁認証コード（2FA）')}</label>
            <input type="text" class="form-input" placeholder="123456" maxlength="6" pattern="[0-9]{6}">
          </div>
          <button type="submit" class="btn btn-primary btn-block">${t3('Save & Continue to Sign In', 'သိမ်းဆည်းပြီး Login သို့ သွားမည်', '保存してログインへ進む')}</button>
          <button type="button" class="btn btn-ghost btn-block" style="margin-top:8px;" onclick="Router.navigate('/admin/login')">${t3('Back to Admin Login', 'Admin Login သို့ ပြန်သွားမည်', 'ログインに戻る')}</button>
        </form>`;
    }

    const content = `
      <div class="login-layout">
        <div class="login-card" style="max-width:460px;">
          <div class="login-card__logo">EZ</div>
          <h1 class="login-card__title">${t3('Password & 2FA Setup', 'စကားဝှက်နှင့် 2FA သတ်မှတ်ခြင်း', 'パスワード・2FA設定')}</h1>
          <p class="login-card__subtitle">${t3('S-02-A · Better Auth one-time link delivered via Amazon SES', 'S-02-A · Amazon SES မှ ပေးပို့သော Better Auth တစ်ကြိမ်သုံး link', 'S-02-A · Amazon SES経由のBetter Authワンタイムリンク')}</p>
          ${stateTabsHtml}
          ${bodyHtml}
        </div>
      </div>`;

    if (typeof App !== 'undefined' && App.renderLoginPage) {
      App.renderLoginPage(content);
    }
  }

  function completeReset() {
    linkState = 'used';
    if (typeof showToast === 'function') {
      showToast('success', 'Credentials Updated', 'Password & 2FA saved. All other auth sessions were closed. This link is now marked used.');
    }
    Router.navigate('/admin/login');
  }

  return { render, setLinkState, completeReset };
})();
window.ScreenS02A = ScreenS02A;
