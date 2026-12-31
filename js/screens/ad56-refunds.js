/* ============================================================
   EzBookNow Screen AD-56 — Refund Management (formerly AD-14)
   ============================================================ */

const ScreenAD56 = (() => {
  let list = [...MockData.refunds];

  function render() {
    const rowsHtml = list.map((ref, idx) => `
      <tr>
        <td style="font-weight:600; color:var(--color-primary); font-family:monospace;">${ref.id}</td>
        <td style="font-weight:600; font-family:monospace;">${ref.reservationId}</td>
        <td style="font-weight:600;">${ref.shopName}</td>
        <td>${ref.userName}</td>
        <td style="font-weight:700; color:var(--color-error);">${MockData.formatMMK(ref.amount)}</td>
        <td>${Components.statusBadge(ref.status)}</td>
        <td><span class="inline-flex items-center gap-1">${Components.icon('calendar', 13)} ${ref.requestedAt}</span></td>
        <td>
          <div class="flex gap-2">
            ${ref.status === 'requested' ? `
              <button class="btn btn-primary btn-sm" onclick="ScreenAD56.executeRefund(${idx})">${I18n.t('execute_refund')}</button>
            ` : ''}
          </div>
        </td>
      </tr>
    `).join('');

    const tableHtml = Components.dataTable({
      columns: ['Refund ID', 'Reservation', 'Restaurant', 'Customer Name', 'Amount Due', 'Status', 'Requested Date', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search refund request queue...',
      pagination: true
    });

    const content = `
      ${Components.pageHeader(I18n.t('refund_management'), I18n.t('refund_queue'))}
      <div class="card p-0 overflow-hidden mb-8">
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_refunds'), content);
  }

  function executeRefund(idx) {
    const ref = list[idx];
    if (ref) {
      const confirmHtml = Components.confirmModal(
        I18n.t('execute_refund'),
        `Are you sure you want to execute refund transaction ${ref.id} for amount ${MockData.formatMMK(ref.amount)}? This will connect with KBZPay API to release the authorization hold.`,
        `ScreenAD56.confirmRefundRelease(${idx})`,
        'Release Refund'
      );
      const div = document.createElement('div');
      div.innerHTML = confirmHtml;
      document.body.appendChild(div.firstElementChild);
    }
  }

  function confirmRefundRelease(idx) {
    const ref = list[idx];
    if (ref) {
      ref.status = 'approved';
      
      // Post to log audit trail
      MockData.auditLogs.unshift({
        id: `log-${Date.now()}`,
        type: 'refund_executed',
        operator: Router.getAuth().name,
        target: `Refund ID: ${ref.id} (Res ID: ${ref.reservationId})`,
        status: 'completed',
        timestamp: new Date().toISOString()
      });

      showToast('success', 'Refund Processed', `KBZPay API payout confirmation success. ${MockData.formatMMK(ref.amount)} returned to customer.`);
      render();
    }
  }

  return { render, executeRefund, confirmRefundRelease };
})();

window.ScreenAD56 = ScreenAD56;
window.ScreenAD14 = ScreenAD56;
