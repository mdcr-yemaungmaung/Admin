/* ============================================================
   EzBookNow Screen AD-54 — Billing & Subscription Management (formerly AD-06)
   ============================================================ */

const ScreenAD54 = (() => {
  let contracts = [
    { id: 'con-01', shopName: 'The Glass Pavilion', plan: 'Standard', price: 70000, status: 'paid', lastPayment: '2026-07-01' },
    { id: 'con-02', shopName: 'Golden Mandalay', plan: 'Starter', price: 0, status: 'unpaid', lastPayment: '2026-06-01' },
    { id: 'con-03', shopName: 'Sakura Garden', plan: 'Enterprise', price: 250000, status: 'paid', lastPayment: '2026-07-03' },
    { id: 'con-04', shopName: 'Spice Route', plan: 'Starter', price: 0, status: 'overdue', lastPayment: '2026-05-01' }
  ];

  function render() {
    const rowsHtml = contracts.map((c, idx) => `
      <tr>
        <td style="font-weight:600; color:var(--color-primary);">${c.id}</td>
        <td style="font-weight:600;">${c.shopName}</td>
        <td><span class="badge badge--info">${c.plan} Plan</span></td>
        <td style="font-weight:700;">${MockData.formatMMK(c.price)}</td>
        <td>${Components.statusBadge(c.status)}</td>
        <td><span class="inline-flex items-center gap-1">${Components.icon('calendar', 13)} ${c.lastPayment}</span></td>
        <td>
          <div class="flex gap-2">
            ${c.status !== 'paid' ? `
              <button class="btn btn-primary btn-sm" onclick="ScreenAD54.manualPaymentModal(${idx})">${I18n.t('manual_payment')}</button>
            ` : ''}
            <button class="btn btn-ghost btn-sm" onclick="ScreenAD54.changePlanModal(${idx})">${I18n.t('edit')}</button>
          </div>
        </td>
      </tr>
    `).join('');

    const tableHtml = Components.dataTable({
      columns: ['Contract ID', 'Restaurant / Shop', 'Active Plan', 'Monthly Price', 'Status', 'Last Payout Date', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search shop contracts...',
      pagination: false
    });

    const content = `
      ${Components.pageHeader(I18n.t('billing_plan_mgmt'), I18n.t('plan_changes'))}
      <div class="card p-0 overflow-hidden">
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_billing_plans'), content);
  }

  function manualPaymentModal(idx) {
    const c = contracts[idx];
    const modalHtml = `
      <div class="modal-backdrop" id="manual-pay-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in">
          <div class="modal__header">
            <h3 class="modal__title">${I18n.t('manual_payment')} — ${c.shopName}</h3>
            <button class="modal__close" onclick="document.getElementById('manual-pay-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4">
            <p class="text-body-sm">Confirm offline / manual check receipt from restaurant manager.</p>
            <div style="font-weight:700;font-size:16px;color:var(--color-primary);">${MockData.formatMMK(c.price)} due amount.</div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('manual-pay-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD54.executePayment(${idx})">${I18n.t('confirm')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executePayment(idx) {
    const c = contracts[idx];
    if (c) {
      c.status = 'paid';
      c.lastPayment = new Date().toISOString().split('T')[0];
      showToast('success', 'Payment Registered', `Payment logged manually for ${c.shopName}.`);
      document.getElementById('manual-pay-modal').remove();
      render();
    }
  }

  function changePlanModal(idx) {
    const c = contracts[idx];
    const modalHtml = `
      <div class="modal-backdrop" id="change-plan-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in">
          <div class="modal__header">
            <h3 class="modal__title">Update Plan — ${c.shopName}</h3>
            <button class="modal__close" onclick="document.getElementById('change-plan-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4">
            <div class="form-group mb-0">
              <label class="form-label">Subscription Tier</label>
              ${Components.customSelect({
                id: 'plan-tier-sel',
                value: c.plan,
                fullWidth: true,
                options: [
                  { value: 'Starter', label: 'Starter Plan (0 MMK/mo — 75 bookings)' },
                  { value: 'Standard', label: 'Standard Plan (70,000 MMK/mo — 250 bookings)' },
                  { value: 'Enterprise', label: 'Enterprise Plan (250,000 MMK/mo — 1,000 bookings)' }
                ]
              })}
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('change-plan-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD54.executePlanChange(${idx})">${I18n.t('save')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executePlanChange(idx) {
    const tier = document.getElementById('plan-tier-sel').value;
    const c = contracts[idx];
    if (c) {
      c.plan = tier;
      c.price = tier === 'Starter' ? 0 : tier === 'Standard' ? 70000 : 250000;
      showToast('success', 'Plan Updated', `Plan updated to ${tier} for ${c.shopName}.`);
      document.getElementById('change-plan-modal').remove();
      render();
    }
  }

  return { render, manualPaymentModal, executePayment, changePlanModal, executePlanChange };
})();

window.ScreenAD54 = ScreenAD54;
