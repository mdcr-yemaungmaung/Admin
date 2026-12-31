/* ============================================================
   EzBookNow Screen AD-60 — Loyalty Points & Membership Management (formerly AD-13)
   ============================================================ */

const ScreenAD60 = (() => {
  function render() {
    const statsHtml = `
      <div class="grid grid-3 gap-6 mb-8">
        ${Components.kpiCard('award', 'Total Points Issued', '124,500 PTS', 'Active loyalty database', 'up', 'primary')}
        ${Components.kpiCard('tag', 'Points Redeemed', '42,900 PTS', 'Convert rate: 34.4%', 'up', 'secondary')}
        ${Components.kpiCard('alertCircle', 'Fraud Alerts Queue', '0 Alerts', 'System anomalous monitor', 'stable', 'success')}
      </div>
    `;

    const configForm = `
      <form class="card flex flex-col gap-6" onsubmit="event.preventDefault(); showToast('success', 'Points Config Saved', 'System-wide loyalty points parameters modified.');">
        <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); border-bottom:1px solid var(--color-surface-container); padding-bottom:8px;">${I18n.t('points_management')} (Global Rules)</h3>
        
        <div class="form-row">
          <div class="form-group mb-0">
            <label class="form-label">System Global Expiry Period</label>
            ${Components.customSelect({
              id: 'ad60-expiry-period',
              value: '2',
              fullWidth: true,
              options: [
                { value: '1', label: '1 Year from acquisition' },
                { value: '2', label: '2 Years from acquisition' },
                { value: '0', label: 'Never expires' }
              ]
            })}
          </div>

          <div class="form-group mb-0">
            <label class="form-label">Redemption Cash Conversion Ratio</label>
            <div class="flex gap-2 items-center">
              <input type="number" class="form-input" style="width:100px;" value="10">
              <span style="font-size:13px; color:var(--color-outline);">Points =</span>
              <input type="number" class="form-input" style="width:120px;" value="100">
              <span style="font-size:13px; color:var(--color-outline);">MMK Cash</span>
            </div>
          </div>
        </div>

        <div class="form-group mb-0">
          <label class="form-check">
            <input type="checkbox" checked>
            <span>Enable Anti-Fraud Detection Algorithm</span>
          </label>
          <div class="form-hint">Automatically flags accounts generating reservations exceeding normal thresholds within 24 hours.</div>
        </div>

        <div class="flex justify-end mt-4">
          <button type="submit" class="btn btn-primary">${I18n.t('save')}</button>
        </div>
      </form>
    `;

    const content = `
      ${Components.pageHeader(I18n.t('points_management'), I18n.t('issuance_overview'))}
      ${statsHtml}
      <div style="max-width:720px; margin:0 auto;">
        ${configForm}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_points'), content);
  }

  return { render };
})();

window.ScreenAD60 = ScreenAD60;
window.ScreenAD13 = ScreenAD60;
