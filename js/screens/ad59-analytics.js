/* ============================================================
   EzBookNow Screen AD-59 — Marketing & Access Analytics (formerly AD-12)
   ============================================================ */

const ScreenAD59 = (() => {
  function render() {
    const statsHtml = `
      <div class="grid grid-3 gap-6 mb-8">
        ${Components.kpiCard('barChart', 'Daily Page Views', '42,900 Views', '+15% vs yesterday', 'up', 'primary')}
        ${Components.kpiCard('users', 'Daily Active Users (DAU)', '5,240 DAU', 'Active reservations rate: 8.5%', 'up', 'secondary')}
        ${Components.kpiCard('clock', 'Avg Session Duration', '4m 32s', 'Engagement retention rate: high', 'stable', 'info')}
      </div>
    `;

    const integrationForm = `
      <form class="card flex flex-col gap-6" onsubmit="event.preventDefault(); showToast('success', 'Tags Updated', 'Global tracking pixels successfully deployed.');">
        <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); border-bottom:1px solid var(--color-surface-container); padding-bottom:8px;">Tracking Code Integrations</h3>
        
        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('ga4_integration')}</label>
          <input type="text" class="form-input" placeholder="G-XXXXXXXXXX" value="G-88492014-ST">
          <div class="form-hint">Enter your Google Analytics 4 Measurement ID tracking tag.</div>
        </div>

        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('meta_pixel')}</label>
          <input type="text" class="form-input" placeholder="Pixel ID" value="PX-9021448920">
          <div class="form-hint">Enter your Meta/Facebook Pixel ID to trace retargeting campaigns conversions.</div>
        </div>

        <div class="flex justify-end mt-4">
          <button type="submit" class="btn btn-primary">${I18n.t('save')}</button>
        </div>
      </form>
    `;

    const content = `
      ${Components.pageHeader(I18n.t('access_analytics'), 'Platform traffic metrics, conversion tracking & pixel integrations')}
      ${statsHtml}
      <div style="max-width:720px; margin:0 auto;">
        ${integrationForm}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_access_analytics'), content);
  }

  return { render };
})();

window.ScreenAD59 = ScreenAD59;
window.ScreenAD12 = ScreenAD59;
