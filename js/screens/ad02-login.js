/* ============================================================
   EzBookNow Screen AD-02 — Admin Login (Progressive 2-Step)
   Strict Internationalization (EN / MM Dynamic Language Switching)
   Fully aligned with prototype/DESIGN.md & AD-18 standard (Components.icon())
   - Colors: Deep Navy (var(--color-primary)), Vibrant Lime (var(--color-secondary-container)) CTAs, Crisp Off-white (var(--color-bg))
   - Glassmorphism: Backdrop blur (16px), 1px solid white 10% opacity top/left border
   - High Contrast CTA: Deep Navy text/icons on Vibrant Lime Green buttons
   - Typography: Outfit (Headlines & Display Numbers), Inter (Body, Labels & Controls)
   - Corner Radii: 12px Containers, 8px Buttons/Inputs, 9999px Status Chips/Badges
   - Progressive 2-Step Flow:
       Step 1: Administrator Credentials (Email + Password, Silent Validation)
       Step 2: Two-Factor Authentication (6-digit TOTP with auto-submit / Emergency Recovery Code)
   ============================================================ */

const ScreenAD02 = (() => {
  let currentStep = 1; // 1: Credentials, 2: 2FA TOTP / Recovery
  let passwordVisible = false;
  let useRecoveryCode = false;
  let simulatedError = null; // null | 'ip_block' | 'rate_limited' | 'invalid_credentials' | 'mfa_invalid' | 'account_suspended' | 'mfa_required' | 'account_locked'
  let langListenerAttached = false;
  let rateLimitCountdown = 0;
  let rateLimitInterval = null;
  let accountLockCountdown = 0;
  let accountLockInterval = null;
  
  let formValues = {
    email: '',
    password: '',
    totpDigits: ['', '', '', '', '', ''],
    recovery: ''
  };

  let fieldErrors = {
    email: '',
    password: '',
    totp: '',
    recovery: ''
  };

  // ── Icon Helper (AD-18 Standard) ──────────────────────────────
  function getIcon(name, size = 18) {
    if (typeof Components !== 'undefined' && Components.icon) {
      return Components.icon(name, size);
    }
    return '';
  }

  function checkPasswordCriteria(pwd) {
    const p = pwd || '';
    const lengthOk = p.length >= 12;
    const hasUpper = /[A-Z]/.test(p);
    const hasLower = /[a-z]/.test(p);
    const hasNumber = /[0-9]/.test(p);
    const hasSymbol = /[^A-Za-z0-9]/.test(p);
    const charTypesCount = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSymbol ? 1 : 0);
    const isValid = lengthOk && (charTypesCount >= 3);

    return { lengthOk, charTypesCount, hasUpper, hasLower, hasNumber, hasSymbol, isValid };
  }

  function formatCountdownTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m > 0 ? m + 'm ' : ''}${s}s`;
  }

  function startRateLimitCountdown(seconds = 60) {
    if (rateLimitInterval) {
      clearInterval(rateLimitInterval);
      rateLimitInterval = null;
    }
    if (accountLockInterval) {
      clearInterval(accountLockInterval);
      accountLockInterval = null;
    }
    accountLockCountdown = 0;
    rateLimitCountdown = seconds;
    simulatedError = 'rate_limited';
    render();
    rateLimitInterval = setInterval(() => {
      rateLimitCountdown--;
      if (rateLimitCountdown <= 0) {
        clearInterval(rateLimitInterval);
        rateLimitInterval = null;
        simulatedError = null;
        if (typeof showToast === 'function') {
          showToast('info', I18n.t('auth_rate_limit_lifted_title', 'Rate Limit Lifted'), I18n.t('auth_rate_limit_lifted_desc', 'You may now attempt to sign in.'));
        }
      }
      render();
    }, 1000);
  }

  function startAccountLockCountdown(seconds = 900) { // 15m default per BD §3.1 L204
    if (accountLockInterval) {
      clearInterval(accountLockInterval);
      accountLockInterval = null;
    }
    if (rateLimitInterval) {
      clearInterval(rateLimitInterval);
      rateLimitInterval = null;
    }
    rateLimitCountdown = 0;
    accountLockCountdown = seconds;
    simulatedError = 'account_locked';
    render();
    accountLockInterval = setInterval(() => {
      accountLockCountdown--;
      if (accountLockCountdown <= 0) {
        clearInterval(accountLockInterval);
        accountLockInterval = null;
        simulatedError = null;
        if (typeof showToast === 'function') {
          showToast('info', I18n.t('auth_account_locked_lifted_title', 'Account Unlocked'), I18n.t('auth_account_locked_lifted_desc', 'Account lockout duration expired. You may now attempt to sign in.'));
        }
      }
      render();
    }, 1000);
  }

  function validateStep1() {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((formValues.email || '').trim());
    const pwCheck = checkPasswordCriteria(formValues.password);
    const isBlocked = simulatedError === 'rate_limited' || simulatedError === 'account_locked' || simulatedError === 'account_suspended' || simulatedError === 'ip_block';
    return emailOk && pwCheck.isValid && !isBlocked;
  }

  function validateStep2() {
    const totpCode = formValues.totpDigits.join('');
    const twoFaOk = useRecoveryCode 
      ? (formValues.recovery || '').trim().length >= 6
      : /^\d{6}$/.test(totpCode.trim());
    const isBlocked = simulatedError === 'rate_limited' || simulatedError === 'account_locked' || simulatedError === 'account_suspended' || simulatedError === 'ip_block';
    return twoFaOk && !isBlocked;
  }

  function validateForm() {
    return currentStep === 1 ? validateStep1() : validateStep2();
  }

  function showStep1Errors() {
    const emailInput = document.getElementById('admin-email');
    const emailErr = document.getElementById('admin-email-error');
    if (emailInput && emailErr) {
      if (fieldErrors.email) {
        emailInput.style.borderColor = 'var(--color-error)';
        emailErr.textContent = fieldErrors.email;
        emailErr.style.display = 'block';
      } else {
        emailInput.style.borderColor = 'var(--color-outline-variant)';
        emailErr.textContent = '';
        emailErr.style.display = 'none';
      }
    }

    const pwdInput = document.getElementById('admin-password');
    const pwdErr = document.getElementById('admin-password-error');
    if (pwdInput && pwdErr) {
      if (fieldErrors.password) {
        pwdInput.style.borderColor = 'var(--color-error)';
        pwdErr.textContent = fieldErrors.password;
        pwdErr.style.display = 'block';
      } else {
        pwdInput.style.borderColor = 'var(--color-outline-variant)';
        pwdErr.textContent = '';
        pwdErr.style.display = 'none';
      }
    }
  }

  function showStep2Errors() {
    if (useRecoveryCode) {
      const recInput = document.getElementById('admin-recovery');
      const recErr = document.getElementById('admin-recovery-error');
      if (recInput && recErr) {
        if (fieldErrors.recovery) {
          recInput.style.borderColor = 'var(--color-error)';
          recErr.textContent = fieldErrors.recovery;
          recErr.style.display = 'block';
        } else {
          recInput.style.borderColor = 'var(--color-outline-variant)';
          recErr.textContent = '';
          recErr.style.display = 'none';
        }
      }
    } else {
      const totpErr = document.getElementById('admin-totp-error');
      if (totpErr) {
        if (fieldErrors.totp) {
          totpErr.textContent = fieldErrors.totp;
          totpErr.style.display = 'block';
        } else {
          totpErr.textContent = '';
          totpErr.style.display = 'none';
        }
      }
      for (let i = 0; i < 6; i++) {
        const box = document.getElementById(`totp-box-${i}`);
        if (box) {
          if (fieldErrors.totp && !formValues.totpDigits[i]) {
            box.style.borderColor = 'var(--color-error)';
          } else if (formValues.totpDigits[i]) {
            box.style.borderColor = 'var(--color-primary)';
          } else {
            box.style.borderColor = 'var(--color-outline-variant)';
          }
        }
      }
    }
  }

  function goToStep2() {
    if (simulatedError === 'ip_block') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_ip_not_allowed', 'Access from a network that is not permitted.'));
      return;
    }
    if (simulatedError === 'rate_limited') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_rate_limited', { retry_after: `${rateLimitCountdown}s` }));
      return;
    }
    if (simulatedError === 'account_locked') {
      const unlockTimeText = formatCountdownTime(accountLockCountdown);
      showToast('error', I18n.t('auth_account_locked_title', 'Account Temporarily Locked'), I18n.t('auth_account_locked', { unlock_in: unlockTimeText }));
      return;
    }
    if (simulatedError === 'account_suspended') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_account_suspended', 'Your account has been suspended. Please contact us.'));
      return;
    }
    if (simulatedError === 'invalid_credentials') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_invalid_credentials', 'Incorrect email address or password.'));
      return;
    }

    let hasError = false;
    const emailVal = (formValues.email || '').trim();
    if (!emailVal) {
      fieldErrors.email = I18n.t('auth_email_required', 'Email address is required.');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      fieldErrors.email = I18n.t('auth_email_invalid', 'Please enter a valid email address.');
      hasError = true;
    } else {
      fieldErrors.email = '';
    }

    const pwCheck = checkPasswordCriteria(formValues.password);
    if (!formValues.password) {
      fieldErrors.password = I18n.t('auth_password_required', 'Password is required.');
      hasError = true;
    } else if (!pwCheck.isValid) {
      fieldErrors.password = I18n.t('auth_password_criteria', 'Password must be 12+ characters with 3+ character types (uppercase, lowercase, numbers, symbols).');
      hasError = true;
    } else {
      fieldErrors.password = '';
    }

    if (hasError) {
      showStep1Errors();
      showToast('error', I18n.t('auth_validation_failed_title', 'Validation Error'), I18n.t('auth_validation_failed_desc', 'Please enter a valid email and 12+ character password.'));
      return;
    }

    fieldErrors.email = '';
    fieldErrors.password = '';
    currentStep = 2;
    render();
    setTimeout(() => {
      if (useRecoveryCode) {
        const recInput = document.getElementById('admin-recovery');
        if (recInput) recInput.focus();
      } else {
        const firstOtp = document.getElementById('totp-box-0');
        if (firstOtp) firstOtp.focus();
      }
    }, 60);
  }

  function goToStep1() {
    currentStep = 1;
    fieldErrors.totp = '';
    fieldErrors.recovery = '';
    render();
    setTimeout(() => {
      const pwdInput = document.getElementById('admin-password');
      if (pwdInput) pwdInput.focus();
    }, 60);
  }

  function render(params = {}) {
    if (params && params.email) {
      formValues.email = params.email;
    } else {
      try {
        const prefilled = sessionStorage.getItem('ad02_prefill_email');
        if (prefilled) {
          formValues.email = prefilled;
          sessionStorage.removeItem('ad02_prefill_email');
        }
      } catch (e) {}
    }

    if (!langListenerAttached) {
      window.addEventListener('langchange', () => {
        if (window.location.hash.includes('/admin/login')) {
          render();
        }
      });
      langListenerAttached = true;
    }

    const currentLang = I18n.getLang();
    const isStep1 = currentStep === 1;
    const isValidStep1 = validateStep1();
    const isValidStep2 = validateStep2();

    const isMfaError = simulatedError === 'mfa_invalid';
    const otpBoxesHtml = [0, 1, 2, 3, 4, 5].map(idx => {
      const isBoxError = isMfaError || (fieldErrors.totp && !formValues.totpDigits[idx]);
      return `
      <input type="text" maxlength="1" pattern="[0-9]*" id="totp-box-${idx}"
             value="${formValues.totpDigits[idx] || ''}"
             class="otp-input"
             autocomplete="off"
             style="width: 100%; aspect-ratio: 1/1; text-align: center; font-size: 20px; font-weight: 700; font-family: 'Outfit', monospace; border: 1px solid ${isBoxError ? 'var(--color-error)' : (formValues.totpDigits[idx] ? 'var(--color-primary)' : 'var(--color-outline-variant)')}; border-radius: 8px; outline: none; background: var(--color-surface); color: var(--color-primary); transition: all 0.15s;"
             onfocus="this.style.borderColor='var(--color-primary)'"
             onblur="this.style.borderColor=this.value?'var(--color-primary)':'var(--color-outline-variant)'"
             oninput="ScreenAD02.onOtpDigitInput(${idx}, this)"
             onkeydown="ScreenAD02.onOtpKeyDown(${idx}, event)">
    `;
    }).join('');

    let errorAlertHTML = '';
    if (simulatedError === 'ip_block') {
      errorAlertHTML = `
        <div style="background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <p style="font-size: 13px; color: var(--color-on-error-container); font-weight: 600; margin: 0; line-height: 1.5;">
            ${I18n.t('auth_ip_not_allowed', 'Access from a network that is not permitted.')}
          </p>
        </div>
      `;
    } else if (simulatedError === 'rate_limited') {
      errorAlertHTML = `
        <div style="background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <p style="font-size: 13px; color: var(--color-on-error-container); font-weight: 600; margin: 0; line-height: 1.5;">
            ${I18n.t('auth_rate_limited', { retry_after: `${rateLimitCountdown}s` })}
          </p>
        </div>
      `;
    } else if (simulatedError === 'account_locked') {
      const unlockTimeText = formatCountdownTime(accountLockCountdown);
      errorAlertHTML = `
        <div style="background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 4px;">
            <span style="color: var(--color-error); display: inline-flex;">${getIcon('lock', 16)}</span>
            <strong style="font-size: 13px; color: var(--color-on-error-container);">${I18n.t('auth_account_locked_title', 'Account Temporarily Locked')}</strong>
          </div>
          <p style="font-size: 12px; color: var(--color-on-error-container); margin: 0; line-height: 1.5;">
            ${I18n.t('auth_account_locked', { unlock_in: unlockTimeText })}
          </p>
        </div>
      `;
    } else if (simulatedError === 'invalid_credentials') {
      errorAlertHTML = `
        <div style="background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <p style="font-size: 13px; color: var(--color-on-error-container); font-weight: 600; margin: 0; line-height: 1.5;">
            ${I18n.t('auth_invalid_credentials', 'Incorrect email address or password.')}
          </p>
        </div>
      `;
    } else if (simulatedError === 'mfa_invalid') {
      errorAlertHTML = `
        <div style="background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <p style="font-size: 13px; color: var(--color-on-error-container); font-weight: 600; margin: 0; line-height: 1.5;">
            ${I18n.t('auth_mfa_invalid', 'The authentication code is incorrect. If you cannot enter a code, use the recovery option.')}
          </p>
        </div>
      `;
    } else if (simulatedError === 'account_suspended') {
      errorAlertHTML = `
        <div style="background: var(--color-error-container); border: 1px solid var(--color-error); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <p style="font-size: 13px; color: var(--color-on-error-container); font-weight: 600; margin: 0; line-height: 1.5;">
            ${I18n.t('auth_account_suspended', 'Your account has been suspended. Please contact us.')}
          </p>
        </div>
      `;
    } else if (simulatedError === 'mfa_required') {
      errorAlertHTML = `
        <div style="background: var(--color-warning-container, #FFFBEB); border: 1px solid var(--color-warning, #F59E0B); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center; font-family:'Inter',sans-serif;">
          <p style="font-size: 13px; color: var(--color-on-surface); font-weight: 600; margin: 0; line-height: 1.5;">
            ${I18n.t('auth_mfa_required', 'Please enter your two-factor authentication code.')}
          </p>
        </div>
      `;
    }

    const twoFaField = useRecoveryCode ? `
      <div style="display: flex; flex-direction: column; gap: 6px; text-align: left; margin-bottom: 8px; font-family:'Inter',sans-serif;">
        <label style="font-size: 13px; font-weight: 600; color: var(--color-on-surface-variant);">${I18n.t('recovery_code_label', 'Recovery Code')}</label>
        <input type="text" id="admin-recovery" value="${formValues.recovery}" placeholder="${I18n.t('recovery_code_placeholder', 'e.g. REC-8899-2026')}"
               style="width: 100%; box-sizing: border-box; height: 42px; padding: 0 14px; border: 1px solid ${fieldErrors.recovery ? 'var(--color-error)' : 'var(--color-outline-variant)'}; border-radius: 8px; font-size: 14px; font-family: monospace; outline: none; background:var(--color-surface); color: var(--color-on-surface);"
               onfocus="this.style.borderColor=fieldErrors.recovery?'var(--color-error)':'var(--color-primary)'" onblur="this.style.borderColor=fieldErrors.recovery?'var(--color-error)':'var(--color-outline-variant)'"
               oninput="ScreenAD02.onFieldChange('recovery', this.value)">
        <div id="admin-recovery-error" style="font-size: 12px; color: var(--color-error); font-weight: 500; margin-top: 2px; display: ${fieldErrors.recovery ? 'block' : 'none'};">${fieldErrors.recovery || ''}</div>
        <a style="font-size: 12px; font-weight: 700; color: var(--color-primary); text-decoration: underline; margin-top: 6px; cursor: pointer; display:inline-flex; align-items:center; gap:4px;" onclick="ScreenAD02.toggle2FAMode()">
          ${getIcon('shield', 14)} <span>${I18n.t('use_totp_code_link', 'Use 6-digit Authenticator Code instead')}</span>
        </a>
      </div>
    ` : `
      <div style="display: flex; flex-direction: column; gap: 6px; text-align: left; margin-bottom: 8px; font-family:'Inter',sans-serif;">
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <label style="font-size: 13px; font-weight: 600; color: var(--color-on-surface-variant);">${I18n.t('totp_code_label', '2FA Code (TOTP)')}</label>
          <span style="font-size: 11px; color: var(--color-outline);">${I18n.t('six_digits_required', '6 digits')}</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin: 4px 0 6px 0;" onpaste="ScreenAD02.onOtpPaste(event)">
          ${otpBoxesHtml}
        </div>
        <div id="admin-totp-error" style="font-size: 12px; color: var(--color-error); font-weight: 500; margin-top: 2px; display: ${fieldErrors.totp ? 'block' : 'none'};">${fieldErrors.totp || ''}</div>
        <a style="font-size: 12px; font-weight: 700; color: var(--color-primary); text-decoration: underline; margin-top: 4px; cursor: pointer; display:inline-flex; align-items:center; gap:4px;" onclick="ScreenAD02.toggle2FAMode()">
          ${getIcon('lock', 14)} <span>${I18n.t('use_recovery_code_link', 'Authenticator unavailable? Use Recovery Code →')}</span>
        </a>
      </div>
    `;

    // Step 1 Body
    const step1Body = `
      <!-- Form Step 1: Email & Password -->
      <form novalidate onsubmit="ScreenAD02.handleStep1Submit(event)" style="display: flex; flex-direction: column; gap: 16px;">
        
        <!-- Email -->
        <div style="display: flex; flex-direction: column; gap: 6px; text-align: left;">
          <label style="font-size: 13px; font-weight: 600; color: var(--color-on-surface-variant);" for="admin-email">${I18n.t('email_address', 'Email Address')}</label>
          <div style="position: relative;">
            <input type="email" id="admin-email" value="${formValues.email}" placeholder="admin@ezbooknow.com" autocomplete="username"
                   style="width: 100%; box-sizing: border-box; height: 42px; padding-left: 42px; padding-right: 16px; background: var(--color-surface); border: 1px solid ${fieldErrors.email ? 'var(--color-error)' : 'var(--color-outline-variant)'}; border-radius: 8px; font-size: 14px; color: var(--color-on-surface); outline: none;"
                   onfocus="this.style.borderColor=fieldErrors.email?'var(--color-error)':'var(--color-primary)'" onblur="this.style.borderColor=fieldErrors.email?'var(--color-error)':'var(--color-outline-variant)'"
                   oninput="ScreenAD02.onFieldChange('email', this.value)">
            <span style="position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--color-outline); display:inline-flex;">${getIcon('mail', 18)}</span>
          </div>
          <div id="admin-email-error" style="font-size: 12px; color: var(--color-error); font-weight: 500; margin-top: 2px; display: ${fieldErrors.email ? 'block' : 'none'};">${fieldErrors.email || ''}</div>
        </div>

        <!-- Password -->
        <div style="display: flex; flex-direction: column; gap: 6px; text-align: left;">
          <label style="font-size: 13px; font-weight: 600; color: var(--color-on-surface-variant);" for="admin-password">${I18n.t('password_label', 'Password')}</label>
          <div style="position: relative;">
            <input type="${passwordVisible ? 'text' : 'password'}" id="admin-password" value="${formValues.password}" placeholder="••••••••" autocomplete="current-password"
                   style="width: 100%; box-sizing: border-box; height: 42px; padding-left: 42px; padding-right: 42px; background: var(--color-surface); border: 1px solid ${fieldErrors.password ? 'var(--color-error)' : 'var(--color-outline-variant)'}; border-radius: 8px; font-size: 14px; color: var(--color-on-surface); outline: none;"
                   onfocus="this.style.borderColor=fieldErrors.password?'var(--color-error)':'var(--color-primary)'" onblur="this.style.borderColor=fieldErrors.password?'var(--color-error)':'var(--color-outline-variant)'"
                   oninput="ScreenAD02.onFieldChange('password', this.value)">
            <span style="position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--color-outline); display:inline-flex;">${getIcon('lock', 18)}</span>
            <button type="button" id="admin-password-toggle-btn" style="position: absolute; right: 14px; top: 50%; transform: translateY(-50%); cursor: pointer; color: var(--color-outline); background: none; border: none; display:inline-flex; align-items:center;" onclick="ScreenAD02.togglePassword()">
              ${getIcon(passwordVisible ? 'eyeOff' : 'eye', 18)}
            </button>
          </div>
          <div id="admin-password-error" style="font-size: 12px; color: var(--color-error); font-weight: 500; margin-top: 2px; display: ${fieldErrors.password ? 'block' : 'none'};">${fieldErrors.password || ''}</div>
        </div>

        <!-- CTA Button Step 1 (Vibrant Lime Green with Deep Navy text & icon) -->
        <button type="submit" id="admin-login-submit-btn"
                style="margin-top: 8px; background: var(--color-secondary-container); color: var(--color-primary); font-weight: 700; font-family:'Inter',sans-serif; height: 44px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 3px 10px rgba(170,244,87,0.3); opacity: 1; transition: all 0.2s ease;">
          <span style="font-size: 14px; font-weight: 700; letter-spacing: 0.5px;">${I18n.t('continue_btn') || 'Continue'}</span>
          <span style="display:inline-flex;">${getIcon('arrowRight', 18)}</span>
        </button>

      </form>
    `;

    // Step 2 Body
    const step2Body = `
      <!-- Form Step 2: 2FA TOTP or Recovery -->
      <form novalidate onsubmit="ScreenAD02.handleStep2Submit(event)" style="display: flex; flex-direction: column; gap: 16px;">
        
        <!-- 2FA Field -->
        ${twoFaField}

        <!-- Actions Row: Back & Sign In -->
        <div style="display: flex; gap: 10px; margin-top: 6px;">
          <button type="button" onclick="ScreenAD02.goToStep1()"
                  style="flex: 1; height: 44px; background: var(--color-surface); color: var(--color-on-surface); font-weight: 600; font-family:'Inter',sans-serif; border-radius: 8px; border: 1px solid var(--color-outline-variant); cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s ease;">
            <span style="display:inline-flex;">${getIcon('chevronLeft', 16)}</span>
            <span style="font-size: 14px;">${I18n.t('back', 'Back')}</span>
          </button>
          
          <button type="submit" id="admin-2fa-submit-btn"
                  style="flex: 2; height: 44px; background: var(--color-secondary-container); color: var(--color-primary); font-weight: 700; font-family:'Inter',sans-serif; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 3px 10px rgba(170,244,87,0.3); opacity: 1; transition: all 0.2s ease;">
            <span style="font-size: 14px; font-weight: 700; letter-spacing: 0.5px;">${I18n.t('btn_sign_in_portal', 'Sign In')}</span>
            <span style="display:inline-flex;">${getIcon('arrowRight', 18)}</span>
          </button>
        </div>

      </form>
    `;

    const content = `
      <div style="min-height: calc(100vh - 80px); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 16px; background-color: var(--color-bg); font-family:'Inter',sans-serif;">
        
        <div style="width: 100%; max-width: 480px; position: relative; z-index: 10;">
          
          <!-- Glass Card (12px Radii, 1px White Glass Border) -->
          <div style="background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(16px); border: 1px solid var(--color-outline-variant); border-top: 1px solid rgba(255, 255, 255, 0.8); border-left: 1px solid rgba(255, 255, 255, 0.8); border-radius: 12px; padding: 32px; text-align: center; box-shadow: 0 2px 8px rgba(19, 21, 70, 0.03); transition: all 0.25s ease;">

            <!-- Icon & Branding Header -->
            <div style="width: 64px; height: 64px; border-radius: 9999px; background: var(--color-primary); color: var(--color-on-primary); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
              <span style="color:var(--color-secondary-container); display:inline-flex;">${getIcon('shield', 32)}</span>
            </div>

            <h1 style="font-family: 'Outfit', sans-serif; font-size: 26px; font-weight: 700; color: var(--color-on-surface); margin: 0 0 ${isStep1 ? (simulatedError ? '16px' : '24px') : '8px'} 0;">
              ${isStep1 ? I18n.t('admin_login_title', 'Admin Login') : I18n.t('admin_2fa_title', 'Two-Factor Authentication')}
            </h1>

            ${!isStep1 ? `
              <p style="font-size: 13px; color: var(--color-on-surface-variant); margin: 0 0 14px 0; font-family:'Inter',sans-serif; line-height: 1.4;">
                ${useRecoveryCode 
                    ? I18n.t('auth_recovery_subtitle', 'Enter one of your emergency recovery codes') 
                    : I18n.t('admin_2fa_subtitle', 'Enter the 6-digit verification code from your authenticator app')}
              </p>
            ` : ''}

            <!-- Simulated Error Notice -->
            ${errorAlertHTML}

            <!-- Step View -->
            ${isStep1 ? step1Body : step2Body}

          </div>

        </div>
      </div>
    `;

    App.renderLoginPage(content);

    if (typeof StateDock !== 'undefined' && typeof StateDock.setStates === 'function') {
      StateDock.setStates(demoStates);
    }
  }

  function updateUiState() {
    const btn1 = document.getElementById('admin-login-submit-btn');
    if (btn1) {
      btn1.disabled = false;
      btn1.style.opacity = '1';
      btn1.style.cursor = 'pointer';
    }
    const btn2 = document.getElementById('admin-2fa-submit-btn');
    if (btn2) {
      btn2.disabled = false;
      btn2.style.opacity = '1';
      btn2.style.cursor = 'pointer';
    }
  }

  function onFieldChange(field, val) {
    formValues[field] = val;
    if (fieldErrors[field]) {
      fieldErrors[field] = '';
      const errEl = document.getElementById(`admin-${field}-error`);
      if (errEl) {
        errEl.textContent = '';
        errEl.style.display = 'none';
      }
      const inputEl = document.getElementById(`admin-${field}`);
      if (inputEl) {
        inputEl.style.borderColor = 'var(--color-outline-variant)';
      }
    }
    updateUiState();
  }

  function onOtpDigitInput(index, inputEl) {
    const val = inputEl.value.replace(/[^0-9]/g, '');
    formValues.totpDigits[index] = val;
    inputEl.value = val;

    inputEl.style.borderColor = val ? 'var(--color-primary)' : 'var(--color-outline-variant)';

    if (fieldErrors.totp) {
      fieldErrors.totp = '';
      const errEl = document.getElementById('admin-totp-error');
      if (errEl) {
        errEl.textContent = '';
        errEl.style.display = 'none';
      }
      for (let i = 0; i < 6; i++) {
        const b = document.getElementById(`totp-box-${i}`);
        if (b && !formValues.totpDigits[i]) {
          b.style.borderColor = 'var(--color-outline-variant)';
        }
      }
    }

    if (val && index < 5) {
      const nextInput = document.getElementById(`totp-box-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
    updateUiState();

    // Auto-submission on 6th digit
    const fullCode = formValues.totpDigits.join('');
    if (fullCode.length === 6 && !useRecoveryCode) {
      setTimeout(() => {
        handleLogin();
      }, 180);
    }
  }

  function onOtpKeyDown(index, event) {
    if (event.key === 'Backspace' && !formValues.totpDigits[index] && index > 0) {
      const prevInput = document.getElementById(`totp-box-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  function onOtpPaste(event) {
    event.preventDefault();
    const clipboardData = event.clipboardData || window.clipboardData;
    if (!clipboardData) return;
    const pasted = clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    for (let i = 0; i < 6; i++) {
      const digit = pasted[i] || '';
      formValues.totpDigits[i] = digit;
      const box = document.getElementById(`totp-box-${i}`);
      if (box) {
        box.value = digit;
        box.style.borderColor = digit ? 'var(--color-primary)' : 'var(--color-outline-variant)';
      }
    }

    updateUiState();

    if (pasted.length === 6 && !useRecoveryCode) {
      setTimeout(() => {
        handleLogin();
      }, 180);
    } else {
      const nextBox = document.getElementById(`totp-box-${Math.min(pasted.length, 5)}`);
      if (nextBox) nextBox.focus();
    }
  }

  function togglePassword() {
    passwordVisible = !passwordVisible;
    const pwdInput = document.getElementById('admin-password');
    const eyeBtn = document.getElementById('admin-password-toggle-btn');
    if (pwdInput) {
      pwdInput.type = passwordVisible ? 'text' : 'password';
    }
    if (eyeBtn) {
      eyeBtn.innerHTML = getIcon(passwordVisible ? 'eyeOff' : 'eye', 18);
    }
  }

  function toggle2FAMode() {
    useRecoveryCode = !useRecoveryCode;
    fieldErrors.totp = '';
    fieldErrors.recovery = '';
    render();
    setTimeout(() => {
      if (useRecoveryCode) {
        const recInput = document.getElementById('admin-recovery');
        if (recInput) recInput.focus();
      } else {
        const firstOtp = document.getElementById('totp-box-0');
        if (firstOtp) firstOtp.focus();
      }
    }, 60);
  }

  function toggleSimError(errorType) {
    if (simulatedError === errorType) {
      simulatedError = null;
      if (rateLimitInterval) {
        clearInterval(rateLimitInterval);
        rateLimitInterval = null;
      }
      if (accountLockInterval) {
        clearInterval(accountLockInterval);
        accountLockInterval = null;
      }
      rateLimitCountdown = 0;
      accountLockCountdown = 0;
    } else {
      if (errorType === 'rate_limited') {
        startRateLimitCountdown(60);
      } else if (errorType === 'account_locked') {
        startAccountLockCountdown(900);
      } else {
        if (rateLimitInterval) {
          clearInterval(rateLimitInterval);
          rateLimitInterval = null;
        }
        if (accountLockInterval) {
          clearInterval(accountLockInterval);
          accountLockInterval = null;
        }
        rateLimitCountdown = 0;
        accountLockCountdown = 0;
        simulatedError = errorType;
      }
    }
    render();
  }

  function handleStep1Submit(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    goToStep2();
  }

  function handleStep2Submit(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    handleLogin(e);
  }

  function handleLogin(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    if (simulatedError === 'ip_block') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_ip_not_allowed', 'Access from a network that is not permitted.'));
      return;
    }

    if (simulatedError === 'rate_limited') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_rate_limited', { retry_after: `${rateLimitCountdown}s` }));
      return;
    }

    if (simulatedError === 'account_locked') {
      const unlockTimeText = formatCountdownTime(accountLockCountdown);
      showToast('error', I18n.t('auth_account_locked_title', 'Account Temporarily Locked'), I18n.t('auth_account_locked', { unlock_in: unlockTimeText }));
      return;
    }

    if (simulatedError === 'invalid_credentials') {
      currentStep = 1;
      render();
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_invalid_credentials', 'Incorrect email address or password.'));
      return;
    }

    if (simulatedError === 'mfa_invalid') {
      currentStep = 2;
      render();
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_mfa_invalid', 'The authentication code is incorrect. If you cannot enter a code, use the recovery option.'));
      return;
    }

    if (simulatedError === 'account_suspended') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_account_suspended', 'Your account has been suspended. Please contact us.'));
      return;
    }

    if (simulatedError === 'mfa_required') {
      showToast('error', I18n.t('error', 'Error'), I18n.t('auth_mfa_required', 'Please enter your two-factor authentication code.'));
      return;
    }

    if (currentStep === 1) {
      goToStep2();
      return;
    }

    let hasError = false;
    if (useRecoveryCode) {
      const recVal = (formValues.recovery || '').trim();
      if (!recVal) {
        fieldErrors.recovery = I18n.t('auth_recovery_required', 'Recovery code is required.');
        hasError = true;
      } else if (recVal.length < 6) {
        fieldErrors.recovery = I18n.t('auth_recovery_invalid', 'Please enter a valid recovery code (at least 6 characters).');
        hasError = true;
      } else {
        fieldErrors.recovery = '';
      }
    } else {
      const totpCode = formValues.totpDigits.join('');
      if (totpCode.length < 6) {
        fieldErrors.totp = I18n.t('auth_totp_incomplete', 'Please enter all 6 digits of your authenticator code.');
        hasError = true;
      } else {
        fieldErrors.totp = '';
      }
    }

    if (hasError) {
      showStep2Errors();
      showToast('error', I18n.t('auth_validation_failed_title', 'Validation Error'), I18n.t('auth_mfa_required', 'Please enter your complete authentication code.'));
      return;
    }

    fieldErrors.totp = '';
    fieldErrors.recovery = '';

    if (useRecoveryCode) {
      openTotpReRegistrationModal();
      return;
    }

    const enteredEmail = (formValues.email || '').trim().toLowerCase();
    const isOperator = enteredEmail.includes('operator') || (typeof Router !== 'undefined' && Router.getAdminRole && Router.getAdminRole() === 'operator');
    const targetRole = isOperator ? 'operator' : 'system_admin';
    const targetName = isOperator ? 'Kyaw Kyaw' : 'Ko Aung';
    const targetEmail = isOperator ? 'operator@ezbooknow.com' : 'admin@ezbooknow.com';

    try {
      sessionStorage.setItem('ez_admin_role', targetRole);
      if (typeof localStorage !== 'undefined') localStorage.removeItem('ez_admin_role');
    } catch (e) {}
    Router.authState.admin.isLoggedIn = true;
    Router.authState.admin.role = targetRole;
    Router.authState.admin.name = targetName;
    Router.authState.admin.email = targetEmail;

    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
    showToast('success', (typeof I18n !== 'undefined' && I18n.t('auth_access_granted_title')) || 'Admin Portal Access Granted', (typeof I18n !== 'undefined' && I18n.t('auth_access_granted_desc')) || 'Authenticated via 2FA TOTP. Token issued (1h).');
    Router.navigate('/admin/dashboard');
  }

  function openTotpReRegistrationModal() {
    document.getElementById('totp-rereg-modal')?.remove();
    const codes = [
      'REC-9011-2026', 'REC-9012-2026', 'REC-9013-2026', 'REC-9014-2026', 'REC-9015-2026',
      'REC-9016-2026', 'REC-9017-2026', 'REC-9018-2026', 'REC-9019-2026', 'REC-9020-2026'
    ];
    const codesHtml = codes.map(c => `
      <div style="background:var(--color-bg); border:1px solid var(--color-outline-variant); border-radius:6px; padding:6px 10px; font-family:monospace; font-size:12px; font-weight:700; color:var(--color-on-surface); text-align:center;">
        ${c}
      </div>
    `).join('');

    const modalHtml = `
      <div class="modal-backdrop" id="totp-rereg-modal" style="background:rgba(19, 21, 70, 0.55); backdrop-filter:blur(16px); display:flex; align-items:center; justify-content:center; position:fixed; inset:0; z-index:9999; overflow-y:auto; padding:20px 10px;">
        <div class="modal animate-scale-in" style="background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:12px; max-width:520px; width:100%; padding:28px; box-shadow:0 12px 32px rgba(19, 21, 70, 0.15); font-family:'Inter',sans-serif; text-align:left;">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:16px;">
            <div style="width:40px; height:40px; border-radius:9999px; background:var(--color-secondary-container); color:var(--color-primary); display:flex; align-items:center; justify-content:center;">
              ${getIcon('refresh', 20)}
            </div>
            <div>
              <h3 style="margin:0; font-size:18px; font-weight:700; color:var(--color-on-surface); font-family:'Outfit',sans-serif;">${I18n.t('totp_re_reg_title', 'Re-register 2FA Authenticator')}</h3>
            </div>
          </div>
          
          <div style="background:var(--color-surface-container, rgba(0,0,0,0.04)); border:1px solid var(--color-outline-variant); border-radius:8px; padding:12px; margin-bottom:16px; font-size:12px; color:var(--color-on-surface-variant); line-height:1.5;">
            ${I18n.t('totp_re_reg_desc', 'Because an emergency recovery code was used, you must pair a new authenticator app and save your newly generated recovery codes.')}
          </div>

          <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px; padding:14px; background:var(--color-bg); border:1px solid var(--color-outline-variant); border-radius:8px;">
            <div style="width:80px; height:80px; background:var(--color-surface); border:1px solid var(--color-outline-variant); border-radius:6px; display:flex; align-items:center; justify-content:center; color:var(--color-primary);">
              ${getIcon('shield', 40)}
            </div>
            <div style="flex:1;">
              <span style="font-size:11px; font-weight:600; text-transform:uppercase; color:var(--color-outline);">Secret Key</span>
              <div style="font-family:monospace; font-size:13px; font-weight:700; color:var(--color-primary); letter-spacing:0.05em;">EZBK-AD02-TOTP-REGEN-2026</div>
              <p style="margin:4px 0 0; font-size:11px; color:var(--color-on-surface-variant);">Scan with Authenticator App</p>
            </div>
          </div>

          <div style="margin-bottom:20px;">
            <label style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--color-outline); display:block; margin-bottom:6px;">
              ${I18n.t('recovery_codes_regenerated', 'New Recovery Codes')}
            </label>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
              ${codesHtml}
            </div>
          </div>

          <button type="button" class="btn btn-primary" style="width:100%; height:44px; font-weight:700; font-family:'Inter',sans-serif; background:var(--color-secondary-container); color:var(--color-primary); border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px;" onclick="ScreenAD02.completeTotpReRegistration()">
            <span>${I18n.t('totp_re_reg_cta', 'Activate & Access Portal')}</span>
            ${getIcon('arrowRight', 18)}
          </button>
        </div>
      </div>
    `;
    const container = document.createElement('div');
    container.innerHTML = modalHtml;
    document.body.appendChild(container.firstElementChild);
  }

  function completeTotpReRegistration() {
    document.getElementById('totp-rereg-modal')?.remove();
    const enteredEmail = (formValues.email || '').trim().toLowerCase();
    const isOperator = enteredEmail.includes('operator') || (typeof Router !== 'undefined' && Router.getAdminRole && Router.getAdminRole() === 'operator');
    const targetRole = isOperator ? 'operator' : 'system_admin';
    const targetName = isOperator ? 'Kyaw Kyaw' : 'Ko Aung';
    const targetEmail = isOperator ? 'operator@ezbooknow.com' : 'admin@ezbooknow.com';

    try {
      sessionStorage.setItem('ez_admin_role', targetRole);
      if (typeof localStorage !== 'undefined') localStorage.removeItem('ez_admin_role');
    } catch (e) {}
    Router.authState.admin.isLoggedIn = true;
    Router.authState.admin.role = targetRole;
    Router.authState.admin.name = targetName;
    Router.authState.admin.email = targetEmail;

    if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
      StateDock.refresh();
    }
    showToast('success', (typeof I18n !== 'undefined' && I18n.t('auth_totp_rereg_success_title')) || 'TOTP Re-registered', (typeof I18n !== 'undefined' && I18n.t('auth_totp_rereg_success_desc')) || 'New 2FA factor activated and recovery codes issued. Access granted.');
    Router.navigate('/admin/dashboard');
  }

  const demoStates = {
    title: 'AD-02 Admin Login',
    currentState: () => {
      if (simulatedError) return simulatedError;
      if (currentStep === 2) {
        return useRecoveryCode ? 'step2_recovery' : 'step2_totp';
      }
      if (!checkPasswordCriteria(formValues.password).isValid && formValues.password.length > 0) return 'weak_password';
      return 'normal';
    },
    actions: [
      {
        label: 'Fill System Admin (Step 1)',
        icon: 'shield',
        helpMm: 'System Admin အီးမေးလ်နှင့် စကားဝှက်ကို Step 1 တွင် အလိုအလျောက် ဖြည့်သွင်းခြင်း',
        action: () => {
          currentStep = 1;
          formValues.email = 'admin@ezbooknow.com';
          formValues.password = 'Admin@2026!Pass';
          formValues.totpDigits = ['1', '2', '3', '4', '5', '6'];
          useRecoveryCode = false;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          try { sessionStorage.setItem('ez_admin_role', 'system_admin'); } catch (e) {}
          if (typeof Router !== 'undefined' && Router.authState && Router.authState.admin) {
            Router.authState.admin.role = 'system_admin';
            Router.authState.admin.name = 'Ko Aung';
            Router.authState.admin.email = 'admin@ezbooknow.com';
          }
          if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
            StateDock.refresh();
          }
          render();
        }
      },
      {
        label: 'Jump to Step 2 (2FA TOTP)',
        icon: 'key',
        helpMm: 'အချက်အလက်ပြည့်စုံပြီး Step 2 (2FA အတည်ပြုခြင်း) သို့ တိုက်ရိုက်ကူးပြောင်းခြင်း',
        action: () => {
          formValues.email = formValues.email || 'admin@ezbooknow.com';
          formValues.password = formValues.password || 'Admin@2026!Pass';
          formValues.totpDigits = ['1', '2', '3', '4', '5', '6'];
          useRecoveryCode = false;
          currentStep = 2;
          simulatedError = null;
          render();
        }
      },
      {
        label: 'Jump to Step 1 (Credentials)',
        icon: 'user',
        helpMm: 'Step 1 အီးမေးလ်နှင့် စကားဝှက် ရိုက်သွင်းသည့် အဆင့်သို့ ပြန်သွားခြင်း',
        action: () => goToStep1()
      },
      {
        label: 'Fill Operator Credentials',
        icon: 'user',
        helpMm: 'Operator အီးမေးလ်၊ စကားဝှက်နှင့် 2FA ကုဒ်ကို အလိုအလျောက် ဖြည့်သွင်းခြင်း',
        action: () => {
          currentStep = 1;
          formValues.email = 'operator@ezbooknow.com';
          formValues.password = 'Operator@2026!Sec';
          formValues.totpDigits = ['9', '8', '7', '6', '5', '4'];
          useRecoveryCode = false;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          try { sessionStorage.setItem('ez_admin_role', 'operator'); } catch (e) {}
          if (typeof Router !== 'undefined' && Router.authState && Router.authState.admin) {
            Router.authState.admin.role = 'operator';
            Router.authState.admin.name = 'Kyaw Kyaw';
            Router.authState.admin.email = 'operator@ezbooknow.com';
          }
          if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
            StateDock.refresh();
          }
          render();
        }
      },
      {
        label: () => useRecoveryCode ? 'Switch to 6-digit TOTP Mode' : 'Switch to 2FA Recovery Code Mode',
        icon: 'refresh',
        helpMm: 'Authenticator အက်ပ် မရှိချိန် တစ်ကြိမ်သုံး Recovery Code ဖြင့် ဝင်ရောက်ခြင်း',
        action: () => toggle2FAMode()
      },
      {
        label: 'Simulate 401 Invalid Credentials',
        icon: 'alertCircle',
        helpMm: 'အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းမှု (401 AUTH_INVALID_CREDENTIALS) စမ်းသပ်ခြင်း',
        action: () => {
          currentStep = 1;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'invalid_credentials';
          render();
        }
      },
      {
        label: 'Simulate 401 Invalid 2FA Code',
        icon: 'key',
        helpMm: '2FA အတည်ပြုကုဒ် မှားယွင်းမှု (401 AUTH_MFA_INVALID) စမ်းသပ်ခြင်း',
        action: () => {
          currentStep = 2;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'mfa_invalid';
          render();
        }
      },
      {
        label: 'Simulate 403 Account Suspended',
        icon: 'slash',
        helpMm: 'အကောင့် ရပ်ဆိုင်းခံရမှု (403 AUTH_ACCOUNT_SUSPENDED) စမ်းသပ်ခြင်း',
        action: () => {
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'account_suspended';
          render();
        }
      },
      {
        label: 'Simulate 429 Rate Limited (60s countdown)',
        icon: 'clock',
        helpMm: 'ကြိုးစားမှု အကြိမ်ရေပြည့်၍ ယာယီပိတ်ဆို့မှု (429 AUTH_RATE_LIMITED) နှင့် 60s countdown စမ်းသပ်ခြင်း',
        action: () => startRateLimitCountdown(60)
      },
      {
        label: 'Simulate 423 Account Locked (15m Lockout)',
        icon: 'lock',
        helpMm: 'ဆက်တိုက် ၅ ကြိမ် အမှားကြောင့် ယာယီအကောင့်ပိတ်ဆို့မှု (423 AUTH_ACCOUNT_LOCKED) နှင့် 15m countdown စမ်းသပ်ခြင်း',
        action: () => startAccountLockCountdown(900)
      },
      {
        label: 'Simulate 401 MFA Required Prompt',
        icon: 'info',
        helpMm: '2FA ကုဒ် မဖြစ်မနေ လိုအပ်သည့် သတိပေးချက် (401 AUTH_MFA_REQUIRED) စမ်းသပ်ခြင်း',
        action: () => {
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'mfa_required';
          render();
        }
      },
      {
        label: 'Simulate 403 IP Whitelist Block',
        icon: 'shield',
        helpMm: 'ခွင့်ပြုမထားသော IP ဝင်ရောက်မှု ပိတ်ပင်ခြင်း (403 AUTH_IP_NOT_ALLOWED) စမ်းသပ်ခြင်း',
        action: () => {
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'ip_block';
          render();
        }
      },
      {
        label: 'Open TOTP Re-registration Modal',
        icon: 'refresh',
        helpMm: 'Recovery Code ဖြင့် ဝင်ရောက်ပြီးနောက် TOTP အသစ်နှင့် Recovery Code ၁၀ ခု ထုတ်ပေးသည့် Modal ကို စမ်းသပ်ခြင်း',
        action: () => openTotpReRegistrationModal()
      },
      {
        label: 'Submit Admin Login & Enter Dashboard',
        icon: 'arrowRight',
        primary: true,
        closeDrawer: true,
        helpMm: 'အချက်အလက်များ အတည်ပြုပြီး Admin Dashboard သို့ တိုက်ရိုက် ဝင်ရောက်ခြင်း',
        action: () => handleLogin()
      },
      {
        label: 'Clear All Form Fields',
        icon: 'x',
        helpMm: 'ဖောင်အချက်အလက်အားလုံးကို ကွက်လပ် ပြန်လုပ်ခြင်း',
        action: () => {
          currentStep = 1;
          formValues.email = '';
          formValues.password = '';
          formValues.totpDigits = ['', '', '', '', '', ''];
          formValues.recovery = '';
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          render();
        }
      }
    ],
    states: [
      {
        id: 'normal',
        label: '[Baseline] Step 1 Valid Admin Login',
        icon: 'checkCircle',
        helpMm: 'ပုံမှန် အတည်ပြုပြီး အချက်အလက်များဖြင့် Step 1 မှ စတင်နိုင်သည့် အခြေအနေ',
        apply: () => {
          currentStep = 1;
          formValues.email = 'admin@ezbooknow.com';
          formValues.password = 'Admin@2026!Pass';
          formValues.totpDigits = ['1', '2', '3', '4', '5', '6'];
          useRecoveryCode = false;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          try { sessionStorage.setItem('ez_admin_role', 'system_admin'); } catch (e) {}
          if (typeof Router !== 'undefined' && Router.authState && Router.authState.admin) {
            Router.authState.admin.role = 'system_admin';
            Router.authState.admin.name = 'Ko Aung';
            Router.authState.admin.email = 'admin@ezbooknow.com';
          }
          if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
            StateDock.refresh();
          }
          render();
        }
      },
      {
        id: 'operator_login',
        label: '[Operator] Step 1 Operator Credentials',
        icon: 'user',
        helpMm: 'Operator အကောင့် အချက်အလက်များဖြင့် Step 1 မှ စတင်နိုင်သည့် အခြေအနေ',
        apply: () => {
          currentStep = 1;
          formValues.email = 'operator@ezbooknow.com';
          formValues.password = 'Operator@2026!Sec';
          formValues.totpDigits = ['9', '8', '7', '6', '5', '4'];
          useRecoveryCode = false;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          try { sessionStorage.setItem('ez_admin_role', 'operator'); } catch (e) {}
          if (typeof Router !== 'undefined' && Router.authState && Router.authState.admin) {
            Router.authState.admin.role = 'operator';
            Router.authState.admin.name = 'Kyaw Kyaw';
            Router.authState.admin.email = 'operator@ezbooknow.com';
          }
          if (typeof StateDock !== 'undefined' && typeof StateDock.refresh === 'function') {
            StateDock.refresh();
          }
          render();
        }
      },
      {
        id: 'step2_totp',
        label: '[Step 2] 2FA TOTP Verification View',
        icon: 'key',
        helpMm: 'Step 2 (2FA Authenticator ကုဒ် ရိုက်ထည့်သည့် အဆင့်) သို့ ကူးပြောင်းခြင်း',
        apply: () => {
          currentStep = 2;
          formValues.email = 'admin@ezbooknow.com';
          formValues.password = 'Admin@2026!Pass';
          formValues.totpDigits = ['1', '2', '3', '4', '5', '6'];
          useRecoveryCode = false;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          render();
        }
      },
      {
        id: 'step2_recovery',
        label: '[Step 2] 2FA Emergency Recovery Code',
        icon: 'lock',
        helpMm: 'Step 2 တွင် အရေးပေါ် Recovery Code အသုံးပြုသည့် အခြေအနေ',
        apply: () => {
          currentStep = 2;
          useRecoveryCode = true;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          formValues.recovery = 'REC-8899-2026';
          render();
        }
      },
      {
        id: 'ip_block',
        label: '[Security Policy] IP Whitelist 403 Block',
        icon: 'shield',
        helpMm: 'ခွင့်ပြုမထားသော ပြင်ပ IP ဖြစ်၍ လော့ဂ်အင် ဝင်ရောက်ခွင့် ပိတ်ပင်ထားသည့် အခြေအနေ',
        apply: () => {
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'ip_block';
          render();
        }
      },
      {
        id: 'rate_limited',
        label: '[Rate Limit] 429 Rate Limited (60s countdown)',
        icon: 'clock',
        helpMm: 'ကြိုးစားမှု အကြိမ်ရေပြည့်၍ ယာယီပိတ်ဆို့မှု (429 AUTH_RATE_LIMITED) နှင့် active countdown အခြေအနေ',
        apply: () => startRateLimitCountdown(60)
      },
      {
        id: 'account_locked',
        label: '[Security Policy] 423 Account Locked (15m)',
        icon: 'lock',
        helpMm: 'ဆက်တိုက် ၅ ကြိမ် အမှားကြောင့် ယာယီအကောင့်ပိတ်ဆို့မှု (423 AUTH_ACCOUNT_LOCKED) နှင့် countdown timer အခြေအနေ',
        apply: () => startAccountLockCountdown(900)
      },
      {
        id: 'invalid_credentials',
        label: '[Auth Failure] 401 Invalid Credentials',
        icon: 'alertCircle',
        helpMm: 'အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေသည့် အခြေအနေ',
        apply: () => {
          currentStep = 1;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'invalid_credentials';
          render();
        }
      },
      {
        id: 'mfa_invalid',
        label: '[Auth Failure] 401 Invalid 2FA TOTP',
        icon: 'key',
        helpMm: 'ရိုက်ထည့်သော 2FA ကုတ် မှားယွင်းနေသည့် အခြေအနေ',
        apply: () => {
          currentStep = 2;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'mfa_invalid';
          render();
        }
      },
      {
        id: 'account_suspended',
        label: '[Account Status] 403 Account Suspended',
        icon: 'slash',
        helpMm: 'အက်ဒမင်အကောင့် ရပ်ဆိုင်းခံထားရသည့် အခြေအနေ',
        apply: () => {
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'account_suspended';
          render();
        }
      },
      {
        id: 'mfa_required',
        label: '[Auth Prompt] 401 MFA Required',
        icon: 'info',
        helpMm: '2FA အတည်ပြုချက် လိုအပ်နေသည့် အခြေအနေ',
        apply: () => {
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          simulatedError = 'mfa_required';
          render();
        }
      },
      {
        id: 'totp_re_reg',
        label: '[Flow BD §3.21.2] TOTP Re-registration Modal',
        icon: 'refresh',
        helpMm: 'Recovery Code အသုံးပြုပြီးနောက် မဖြစ်မနေ Authenticator အသစ်ချိတ်ဆက်ရမည့် Modal',
        apply: () => {
          currentStep = 2;
          useRecoveryCode = true;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          rateLimitCountdown = 0;
          formValues.recovery = 'REC-8899-2026';
          render();
          openTotpReRegistrationModal();
        }
      },
      {
        id: 'weak_password',
        label: '[Validation] Weak Credentials Failure',
        icon: 'alertCircle',
        helpMm: 'စကားဝှက် စည်းကမ်းချက် မပြည့်မီမှု (၁၂ လုံးအောက်၊ အက္ခရာ ၃ မျိုးမပါ) စစ်ဆေးခြင်း',
        apply: () => {
          currentStep = 1;
          formValues.email = 'admin@ezbooknow.com';
          formValues.password = 'simple';
          formValues.totpDigits = ['', '', '', '', '', ''];
          useRecoveryCode = false;
          simulatedError = null;
          if (rateLimitInterval) { clearInterval(rateLimitInterval); rateLimitInterval = null; }
          if (accountLockInterval) { clearInterval(accountLockInterval); accountLockInterval = null; }
          rateLimitCountdown = 0;
          accountLockCountdown = 0;
          render();
        }
      }
    ],
    renderDiagnostics: () => {
      const pwCriteria = checkPasswordCriteria(formValues.password);
      return `
        <div style="display:flex; flex-direction:column; gap:4px; font-size:12px;">
          <div>Screen: <strong>AD-02 Admin Login</strong></div>
          <div>Active Step: <strong style="color:var(--color-primary);">${currentStep === 1 ? 'Step 1: Credentials (Email & Password)' : 'Step 2: Two-Factor Authentication'}</strong></div>
          <div>Simulated Error: <strong>${simulatedError ? `<span style="color:var(--color-error); font-weight:700;">● ${simulatedError.toUpperCase()}</span>` : '<span style="color:var(--color-success); font-weight:700;">● None (Normal)</span>'}</strong></div>
          <div>2FA Mode: <strong>${useRecoveryCode ? 'Single-use Recovery Code' : '6-Digit TOTP Authenticator'}</strong></div>
          <div>Password Length: <strong>${pwCriteria.lengthOk ? '<span style="color:var(--color-success);">≥12 chars (OK)</span>' : '<span style="color:var(--color-error);">Too short</span>'}</strong></div>
          <div>Complexity: <strong>${pwCriteria.charTypesCount >= 3 ? `<span style="color:var(--color-success);">${pwCriteria.charTypesCount}/4 types (OK)</span>` : `<span style="color:var(--color-error);">${pwCriteria.charTypesCount}/4 types (&lt;3)</span>`}</strong></div>
          <div>Invariant: <strong>BD §3.21 (Admin Login)</strong></div>
        </div>
      `;
    }
  };

  return {
    render,
    getCurrentStep: () => currentStep,
    goToStep1,
    goToStep2,
    handleStep1Submit,
    handleStep2Submit,
    onFieldChange,
    onOtpDigitInput,
    onOtpKeyDown,
    onOtpPaste,
    togglePassword,
    toggle2FAMode,
    toggleSimError,
    startRateLimitCountdown,
    startAccountLockCountdown,
    handleLogin,
    openTotpReRegistrationModal,
    completeTotpReRegistration,
    demoStates
  };
})();

window.ScreenAD02 = ScreenAD02;
window.ScreenAD10 = ScreenAD02;
window.ScreenAD02DemoStates = ScreenAD02.demoStates;
if (typeof StateDock !== 'undefined' && typeof StateDock.register === 'function') {
  StateDock.register('AD-02', ScreenAD02.demoStates);
  StateDock.register('/admin/login', ScreenAD02.demoStates);
}
