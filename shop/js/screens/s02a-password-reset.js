/* Reconstructed S-02-A Password Reset & 2FA Setup Screen */
const ScreenS02A = (() => {
  function render() {
    const content = `
      <div class="login-layout">
        <div class="login-card">
          <div class="login-card__logo">EZ</div>
          <h1 class="login-card__title">Password &amp; 2FA Setup</h1>
          <p class="login-card__subtitle">Configure your administrator password and two-factor authenticator.</p>
          <form class="login-card__form" onsubmit="event.preventDefault(); showToast('success', 'Credentials Updated', 'Password and 2FA preferences saved.'); Router.navigate('/admin/login');">
            <div class="form-group">
              <label class="form-label">New Password</label>
              <input type="password" class="form-input" placeholder="Minimum 8 characters" required minlength="8">
            </div>
            <div class="form-group">
              <label class="form-label">Confirm Password</label>
              <input type="password" class="form-input" placeholder="Re-enter password" required minlength="8">
            </div>
            <div class="form-group">
              <label class="form-label">6-Digit Authenticator Code</label>
              <input type="text" class="form-input" placeholder="123456" maxlength="6" pattern="[0-9]{6}">
            </div>
            <button type="submit" class="btn btn-primary btn-block">Save &amp; Continue to Sign In</button>
            <button type="button" class="btn btn-ghost btn-block" style="margin-top:8px;" onclick="Router.navigate('/admin/dashboard')">Back to Dashboard</button>
          </form>
        </div>
      </div>`;
    if (typeof App !== 'undefined' && App.renderLoginPage) {
      App.renderLoginPage(content);
    }
  }
  return { render };
})();
window.ScreenS02A = ScreenS02A;
