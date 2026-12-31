/* Reconstructed Appearance / Theme Switcher Screen */
const ScreenAppearance = (() => {
  function render() {
    const themes = typeof ThemeManager !== 'undefined' ? ThemeManager.getThemes() : [];
    const active = typeof ThemeManager !== 'undefined' ? ThemeManager.getActiveTheme() : null;
    const cards = themes.map(t => {
      const isActive = active && active.id === t.id;
      return `<div class="card" style="padding:20px;border:2px solid ${isActive ? 'var(--color-primary)' : 'var(--color-outline-variant)'};display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <strong>${t.name}</strong>
          ${isActive ? '<span class="badge badge--success">Active</span>' : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <span style="width:28px;height:28px;border-radius:8px;background:${t.primary};border:1px solid rgba(0,0,0,0.1);"></span>
          <span style="width:28px;height:28px;border-radius:8px;background:${t.secondary};border:1px solid rgba(0,0,0,0.1);"></span>
        </div>
        <button class="btn ${isActive ? 'btn-ghost' : 'btn-primary'} btn-sm" onclick="ThemeManager.setTheme('${t.id}'); showToast('success', 'Theme Applied', '${t.name}'); ScreenAppearance.render();">
          ${isActive ? 'Applied' : 'Apply Theme'}
        </button>
      </div>`;
    }).join('');
    const content = `
      ${Components.pageHeader('Appearance & Themes', 'Switch between the EzBookNow design system themes.')}
      <div class="grid grid-3 gap-6">${cards}</div>`;
    App.renderAdminPage('admin', 'Appearance', content);
  }
  return { render };
})();
window.ScreenAppearance = ScreenAppearance;
