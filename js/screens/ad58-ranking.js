/* ============================================================
   EzBookNow Screen AD-58 — Ranking Settings (formerly AD-09)
   ============================================================ */

const ScreenAD58 = (() => {
  function render() {
    const configForm = `
      <form class="card flex flex-col gap-6" onsubmit="event.preventDefault(); showToast('success', 'Ranking Saved', 'Global ranking algorithm parameters updated successfully.');">
        <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); border-bottom:1px solid var(--color-surface-container); padding-bottom:8px;">${I18n.t('weight_logic')}</h3>
        
        <div class="form-row">
          <div class="form-group mb-0">
            <label class="form-label">Review Rating Weight</label>
            <div class="flex gap-2 items-center">
              <input id="rk-rating" type="number" class="form-input" style="width:100px;" value="40" min="0" max="100">
              <span style="font-size:13px; color:var(--color-outline);">% weight</span>
            </div>
            <div class="form-hint">Influence of average review score (stars) on order.</div>
          </div>

          <div class="form-group mb-0">
            <label class="form-label">Reservation Count Weight</label>
            <div class="flex gap-2 items-center">
              <input id="rk-booking" type="number" class="form-input" style="width:100px;" value="30" min="0" max="100">
              <span style="font-size:13px; color:var(--color-outline);">% weight</span>
            </div>
            <div class="form-hint">Influence of booking ledger volume on order.</div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group mb-0">
            <label class="form-label">Recency & Freshness Weight</label>
            <div class="flex gap-2 items-center">
              <input id="rk-recency" type="number" class="form-input" style="width:100px;" value="15" min="0" max="100">
              <span style="font-size:13px; color:var(--color-outline);">% weight</span>
            </div>
            <div class="form-hint">Boost for newly opened venues and recently updated menus.</div>
          </div>

          <div class="form-group mb-0">
            <label class="form-label">Conversion Rate Weight</label>
            <div class="flex gap-2 items-center">
              <input id="rk-conversion" type="number" class="form-input" style="width:100px;" value="15" min="0" max="100">
              <span style="font-size:13px; color:var(--color-outline);">% weight</span>
            </div>
            <div class="form-hint">Ratio of detail page views to completed reservations.</div>
          </div>
        </div>

        <div class="divider divider--sm mb-2"></div>

        <div class="form-group mb-0">
          <label class="form-label">Sponsored Listing Boost Multiplier</label>
          <div class="flex gap-2 items-center">
            <input id="rk-boost" type="number" class="form-input" style="width:100px;" value="1.2" step="0.1" min="1.0" max="2.0">
            <span style="font-size:13px; color:var(--color-outline);">x boost</span>
          </div>
          <div class="form-hint">Multiplies the calculated score for shops with active Enterprise/Premium listings.</div>
        </div>

        <div class="flex justify-end gap-3 mt-4">
          <button type="submit" class="btn btn-primary">${I18n.t('save')}</button>
        </div>
      </form>
    `;

    const content = `
      ${Components.pageHeader(I18n.t('ranking_settings'), 'Algorithm weights, conversion metrics & sponsored listing multipliers')}
      <div style="max-width:720px; margin:0 auto;">
        ${configForm}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_ranking'), content);
    registerDemoStates();
  }

  function registerDemoStates() {
    if (typeof StateDock === 'undefined' || !StateDock.register) return;

    StateDock.register('AD-58', {
      actions: [
        {
          id: 'reset_weights',
          label: 'Reset Default Weights',
          icon: 'refresh',
          run: () => {
            const r = document.getElementById('rk-rating'); if (r) r.value = 40;
            const b = document.getElementById('rk-booking'); if (b) b.value = 30;
            const f = document.getElementById('rk-recency'); if (f) f.value = 15;
            const c = document.getElementById('rk-conversion'); if (c) c.value = 15;
            const m = document.getElementById('rk-boost'); if (m) m.value = 1.2;
            showToast('info', 'Weights Reset', 'Restored 40/30/15/15 balanced formula.');
          }
        },
        {
          id: 'preset_new_venues',
          label: 'Apply "New Discovery" Preset',
          icon: 'zap',
          run: () => {
            const r = document.getElementById('rk-rating'); if (r) r.value = 25;
            const b = document.getElementById('rk-booking'); if (b) b.value = 20;
            const f = document.getElementById('rk-recency'); if (f) f.value = 35;
            const c = document.getElementById('rk-conversion'); if (c) c.value = 20;
            showToast('success', 'Preset Applied', 'Higher weight allocated to recency & freshness (35%).');
          }
        }
      ],
      scenarios: [
        {
          name: 'Standard Formula',
          desc: 'Balanced formula (40% ratings, 30% bookings, 15% recency, 15% conversion)',
          apply: () => {
            const r = document.getElementById('rk-rating'); if (r) r.value = 40;
            const b = document.getElementById('rk-booking'); if (b) b.value = 30;
            const f = document.getElementById('rk-recency'); if (f) f.value = 15;
            const c = document.getElementById('rk-conversion'); if (c) c.value = 15;
          }
        }
      ],
      diagnostics: [
        { label: 'Total Weight Sum', get: () => '100%' },
        { label: 'Active Algorithm', get: () => 'v2.4 (Recency-weighted)' }
      ]
    });
  }

  return { render };
})();

window.ScreenAD58 = ScreenAD58;
window.ScreenAD09 = ScreenAD58;
