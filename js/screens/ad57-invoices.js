/* ============================================================
   EzBookNow Screen AD-57 — Invoice Management & Bank Reconciliation (formerly AD-11)
   ============================================================ */

const ScreenAD57 = (() => {
  let invoices = [
    { id: 'INV-2026-004', shopName: 'The Glass Pavilion', period: 'Jul 2026', amount: 100000, status: 'paid', reconRef: 'TXN-884920' },
    { id: 'INV-2026-003', shopName: 'Golden Mandalay', period: 'Jul 2026', amount: 50000, status: 'unpaid', reconRef: 'None' },
    { id: 'INV-2026-002', shopName: 'Sakura Garden', period: 'Jul 2026', amount: 100000, status: 'paid', reconRef: 'TXN-902144' },
    { id: 'INV-2026-001', shopName: 'Spice Route', period: 'Jul 2026', amount: 50000, status: 'overdue', reconRef: 'None' }
  ];

  function render() {
    const rowsHtml = invoices.map((inv, idx) => `
      <tr>
        <td style="font-weight:600; color:var(--color-primary); font-family:monospace;">${inv.id}</td>
        <td style="font-weight:600;">${inv.shopName}</td>
        <td>${inv.period}</td>
        <td style="font-weight:700;">${MockData.formatMMK(inv.amount)}</td>
        <td>${Components.statusBadge(inv.status)}</td>
        <td><span style="font-family:monospace; font-size:12px;">${inv.reconRef}</span></td>
        <td>
          <div class="flex gap-2">
            ${inv.status === 'unpaid' || inv.status === 'overdue' ? `
              <button class="btn btn-secondary btn-sm" onclick="ScreenAD57.reconcileBank(${idx})">Reconcile Bank</button>
            ` : ''}
            <button class="btn btn-ghost btn-sm" onclick="showToast('success', 'Download', 'PDF downloaded.')">${Components.icon('download', 14)}</button>
          </div>
        </td>
      </tr>
    `).join('');

    const toolbarActions = `
      <button class="btn btn-primary btn-sm" onclick="ScreenAD57.triggerGlobalSync()">${Components.icon('refresh', 14)} ${I18n.t('bank_reconciliation')}</button>
    `;

    const tableHtml = Components.dataTable({
      columns: ['Invoice ID', 'Restaurant / Shop', 'Billing Period', 'Total Amount', 'Status', 'Recon Ref', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search invoices database...',
      actions: toolbarActions,
      pagination: true
    });

    const content = `
      ${Components.pageHeader(I18n.t('invoice_management'), I18n.t('monthly_billing'))}
      <div class="card p-0 overflow-hidden">
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_invoices'), content);
  }

  function reconcileBank(idx) {
    const inv = invoices[idx];
    if (inv) {
      inv.status = 'paid';
      inv.reconRef = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
      showToast('success', 'Reconciliation Success', `Invoice ${inv.id} matched with KBZ Bank transfer. Reference: ${inv.reconRef}`);
      render();
    }
  }

  function triggerGlobalSync() {
    showToast('info', 'KBZ Reconciliation Sync', 'Polling KBZ Bank API endpoint for incoming payouts...');
    setTimeout(() => {
      // Reconcile all unpaid
      invoices.forEach(inv => {
        if(inv.status === 'unpaid') {
          inv.status = 'paid';
          inv.reconRef = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
        }
      });
      showToast('success', 'Sync Complete', 'reconciled matching invoice ledger.');
      render();
    }, 1500);
  }

  return { render, reconcileBank, triggerGlobalSync };
})();

window.ScreenAD57 = ScreenAD57;
window.ScreenAD11 = ScreenAD57;
