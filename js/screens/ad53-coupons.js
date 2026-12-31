/* ============================================================
   EzBookNow Screen AD-53 — Platform Coupon Management (formerly AD-05)
   ============================================================ */

const ScreenAD53 = (() => {
  let systemCoupons = [...MockData.coupons];

  function render() {
    const rowsHtml = systemCoupons.map((c, idx) => {
      const discountVal = c.type === 'percentage' ? `${c.value}%` : `${MockData.formatMMK(c.value)}`;
      return `
        <tr>
          <td style="font-weight:600; color:var(--color-primary); font-family:monospace;">${c.code}</td>
          <td>
            <div style="font-weight:600;">${c.name}</div>
            <div style="font-size:11px;color:var(--color-outline);">${I18n.t('valid_until')}: ${c.validUntil}</div>
          </td>
          <td style="font-weight:700;">${discountVal}</td>
          <td>${MockData.formatMMK(c.minOrder)}</td>
          <td><span class="badge ${c.claimed ? 'badge--expired' : 'badge--success'}">${c.claimed ? 'Inactive' : 'Active'}</span></td>
          <td>
            <div class="flex gap-2">
              <button class="btn btn-ghost btn-sm" onclick="ScreenAD53.deleteCoupon(${idx})">${I18n.t('delete')}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const toolbarActions = `
      <button class="btn btn-primary btn-sm" onclick="ScreenAD53.showCreateModal()">${Components.icon('plus', 14)} Create Cross-Shop Coupon</button>
    `;

    const tableHtml = Components.dataTable({
      columns: ['Code', 'Campaign Name', 'Value', 'Min Order Constraint', 'Status', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search system coupon codes...',
      actions: toolbarActions,
      pagination: false
    });

    const content = `
      ${Components.pageHeader(I18n.t('admin_coupon_management'), I18n.t('cross_shop_coupons'))}
      <div class="card p-0 overflow-hidden">
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_coupons'), content);
  }

  function deleteCoupon(idx) {
    const confirmHtml = Components.confirmModal(
      I18n.t('delete'),
      'Are you sure you want to delete this cross-shop coupon? It will be removed from all active user wallets.',
      `ScreenAD53.executeDelete(${idx})`,
      I18n.t('delete'),
      true
    );
    const div = document.createElement('div');
    div.innerHTML = confirmHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function executeDelete(idx) {
    systemCoupons.splice(idx, 1);
    showToast('success', 'Deleted', 'System coupon deleted successfully.');
    render();
  }

  function showCreateModal() {
    const modalHtml = `
      <div class="modal-backdrop" id="sys-coupon-modal" onclick="if(event.target===this)this.remove()">
        <div class="modal modal--sm animate-scale-in">
          <div class="modal__header">
            <h3 class="modal__title">Create Cross-Shop Coupon</h3>
            <button class="modal__close" onclick="document.getElementById('sys-coupon-modal').remove()">${Components.icon('x', 14)}</button>
          </div>
          <div class="modal__body flex flex-col gap-4">
            <div class="form-group mb-0">
              <label class="form-label">Coupon Code</label>
              <input type="text" class="form-input" id="sc-code" placeholder="E.g. SYSTEM50" required style="font-family:monospace;">
            </div>
            <div class="form-group mb-0">
              <label class="form-label">Campaign Name</label>
              <input type="text" class="form-input" id="sc-name" placeholder="E.g. Holiday Season Promo" required>
            </div>
            <div class="form-row">
              <div class="form-group mb-0">
                <label class="form-label">Discount Type</label>
                ${Components.customSelect({
                  id: 'sc-type',
                  value: 'percentage',
                  fullWidth: true,
                  options: [
                    { value: 'percentage', label: 'Percentage (%)' },
                    { value: 'fixed', label: 'Fixed (MMK)' }
                  ]
                })}
              </div>
              <div class="form-group mb-0">
                <label class="form-label">Discount Value</label>
                <input type="number" class="form-input" id="sc-value" placeholder="15" required>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group mb-0">
                <label class="form-label">Min. Order Constraint</label>
                <input type="number" class="form-input" id="sc-min" value="15000" required>
              </div>
              <div class="form-group mb-0">
                <label class="form-label">Expiration Date</label>
                <input type="date" class="form-input" id="sc-end" value="2026-08-31" required>
              </div>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-ghost" onclick="document.getElementById('sys-coupon-modal').remove()">${I18n.t('cancel')}</button>
            <button class="btn btn-primary" onclick="ScreenAD53.saveCoupon()">${I18n.t('create')}</button>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.innerHTML = modalHtml;
    document.body.appendChild(div.firstElementChild);
  }

  function saveCoupon() {
    const code = document.getElementById('sc-code').value.trim().toUpperCase();
    const name = document.getElementById('sc-name').value.trim();
    const type = document.getElementById('sc-type').value;
    const value = document.getElementById('sc-value').value.trim();
    const min = document.getElementById('sc-min').value.trim();
    const end = document.getElementById('sc-end').value;

    if(!code || !name || !value) {
      showToast('error', 'Error', 'Please fill all required inputs.');
      return;
    }

    systemCoupons.push({
      id: `c-${Date.now()}`, code, name, type, value: parseInt(value), minOrder: parseInt(min), validUntil: end, claimed: false
    });

    showToast('success', 'Created', `Cross-shop coupon "${code}" registered successfully.`);
    document.getElementById('sys-coupon-modal').remove();
    render();
  }

  return { render, deleteCoupon, executeDelete, showCreateModal, saveCoupon };
})();

window.ScreenAD53 = ScreenAD53;
