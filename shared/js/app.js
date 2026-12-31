/* EzBookNow Admin Console Bootstrap & Layout Shell */
const App = (() => {
  let sidebarOpen = false;

  const NAV_SECTIONS = [
    {
      title: 'Core Governance',
      items: [
        { path: '/admin/dashboard', label: 'Dashboard', icon: 'grid' },
        { path: '/admin/shop-approvals', label: 'Shop Approvals', icon: 'checkCircle' },
        { path: '/admin/shop-management', label: 'Shop Management', icon: 'store' },
        { path: '/admin/users', label: 'User Management', icon: 'users' },
        { path: '/admin/operators', label: 'Operator Accounts', icon: 'shield' },
        { path: '/admin/master', label: 'Master Data', icon: 'database' },
        { path: '/admin/audit-log', label: 'Audit Logs', icon: 'fileText' },
      ],
    },
    {
      title: 'Operations & Finance',
      items: [
        { path: '/admin/reports', label: 'Booking Reports', icon: 'barChart' },
        { path: '/admin/billing', label: 'Billing & Plans', icon: 'clipboard' },
        { path: '/admin/invoices', label: 'Invoices', icon: 'fileText' },
        { path: '/admin/refunds', label: 'Refunds', icon: 'refresh' },
        { path: '/admin/coupons', label: 'System Coupons', icon: 'tag' },
        { path: '/admin/announcements', label: 'Announcements', icon: 'bell' },
      ],
    },
    {
      title: 'Growth & Preferences',
      items: [
        { path: '/admin/ranking', label: 'Ranking Settings', icon: 'sliders' },
        { path: '/admin/analytics', label: 'Access Analytics', icon: 'trending' },
        { path: '/admin/points', label: 'Points & Loyalty', icon: 'award' },
        { path: '/admin/appearance', label: 'Appearance', icon: 'palette' },
        { path: '/admin/security', label: 'Security', icon: 'lock' },
      ],
    },
  ];

  function toggleSidebar(force) {
    sidebarOpen = typeof force === 'boolean' ? force : !sidebarOpen;
    const sb = document.getElementById('admin-sidebar');
    const ov = document.getElementById('sidebar-overlay');
    if (sb) sb.classList.toggle('open', sidebarOpen);
    if (ov) ov.classList.toggle('active', sidebarOpen);
  }

  function navTo(path) {
    toggleSidebar(false);
    Router.navigate(path);
  }

  function renderAdminPage(portal, title, bodyHtml) {
    const app = document.getElementById('app');
    if (!app) return;
    const currentPath = Router.getCurrentPath();
    const auth = Router.getAuth();
    const roleLabel = auth.role === 'system_admin' ? 'System Admin' : 'Operator';

    const navHtml = NAV_SECTIONS.map(sec => `
      <div class="admin-sidebar__section-title"><span>${sec.title}</span></div>
      ${sec.items.map(item => `
        <a href="#${item.path}" class="admin-sidebar__item ${currentPath === item.path ? 'active' : ''}" onclick="event.preventDefault(); App.navTo('${item.path}');">
          <span class="nav-icon">${Components.icon(item.icon, 18)}</span>
          <span class="nav-label">${item.label}</span>
        </a>
      `).join('')}
      <div class="admin-sidebar__section-divider"></div>
    `).join('');

    app.innerHTML = `
      <div id="sidebar-overlay" class="sidebar-overlay ${sidebarOpen ? 'active' : ''}" onclick="App.toggleSidebar(false)"></div>
      <aside id="admin-sidebar" class="admin-sidebar ${sidebarOpen ? 'open' : ''}">
        <div class="admin-sidebar__brand">
          <div class="admin-sidebar__brand-content">
            <div class="admin-sidebar__logo-mark">EZ</div>
            <div class="admin-sidebar__brand-text">
              <div class="admin-sidebar__brand-logo">EzBookNow</div>
              <div class="admin-sidebar__brand-sub">Admin Console</div>
            </div>
          </div>
          <button type="button" class="admin-sidebar__collapse-btn" onclick="App.toggleSidebar(false)" aria-label="Close navigation">
            ${Components.icon('x', 14)}
          </button>
        </div>
        <div class="sidebar-store-section sidebar-admin-section">
          <button type="button" class="sidebar-store-btn" onclick="Router.switchAdminRole(Router.getAdminRole()==='system_admin'?'operator':'system_admin'); showToast('info','Role Switched','Active role: ' + (Router.getAdminRole()==='system_admin'?'System Admin':'Operator'));">
            <span class="sidebar-store-icon">${Components.icon('shield', 16)}</span>
            <span class="sidebar-store-info">
              <span class="sidebar-store-role-label" style="display:block;">${roleLabel}</span>
              <span class="sidebar-store-name" style="display:block;">${auth.name}</span>
            </span>
          </button>
        </div>
        <nav class="admin-sidebar__nav">${navHtml}</nav>
        <div class="admin-sidebar__footer">
          <a href="#/admin/login" class="admin-sidebar__item" onclick="event.preventDefault(); App.navTo('/admin/login');">
            <span class="nav-icon">${Components.icon('logOut', 18)}</span>
            <span class="nav-label">Sign Out</span>
          </a>
        </div>
      </aside>
      <div style="flex:1;display:flex;flex-direction:column;min-width:0;width:100%;">
        <header class="admin-header">
          <div class="admin-header__left">
            <button type="button" class="admin-header__hamburger" onclick="App.toggleSidebar()" aria-label="Open menu">
              ${Components.icon('menu', 20)}
            </button>
            <div class="admin-breadcrumbs">
              <span class="admin-breadcrumb__item admin-breadcrumb__root" onclick="Router.navigate('/admin/dashboard')">
                <span class="admin-breadcrumb__icon">${Components.icon('shield', 14)}</span>
                <span>EzBookNow</span>
              </span>
              <span class="admin-breadcrumb__separator">/</span>
              <span class="admin-breadcrumb__leaf">${title || 'Dashboard'}</span>
            </div>
          </div>
          <div class="admin-header__right">
            <select class="form-select" style="height:34px;font-size:12px;width:auto;padding:0 10px;" onchange="I18n.setLang(this.value)" aria-label="Language">
              <option value="en" ${I18n.getLang()==='en'?'selected':''}>EN</option>
              <option value="mm" ${I18n.getLang()==='mm'?'selected':''}>MM</option>
              <option value="ja" ${I18n.getLang()==='ja'?'selected':''}>JA</option>
            </select>
            <button type="button" class="btn btn-ghost btn-sm" onclick="Router.switchAdminRole(Router.getAdminRole()==='system_admin'?'operator':'system_admin')">
              ${roleLabel}
            </button>
          </div>
        </header>
        <main class="admin-content">
          <div class="admin-content__inner">${bodyHtml || ''}</div>
        </main>
      </div>`;
  }

  function renderLoginPage(bodyHtml) {
    const app = document.getElementById('app');
    if (!app) return;
    toggleSidebar(false);
    app.innerHTML = bodyHtml || '';
  }

  function registerRoutes() {
    const map = [
      ['/admin/dashboard', () => typeof ScreenAD01 !== 'undefined' && ScreenAD01.render()],
      ['/admin/login', () => typeof ScreenAD02 !== 'undefined' && ScreenAD02.render()],
      ['/admin/operators', () => typeof ScreenAD03 !== 'undefined' && ScreenAD03.render()],
      ['/admin/shop-management', () => typeof ScreenAD04 !== 'undefined' && ScreenAD04.render()],
      ['/admin/users', () => typeof ScreenAD05 !== 'undefined' && ScreenAD05.render()],
      ['/admin/master', () => typeof ScreenAD06 !== 'undefined' && ScreenAD06.render()],
      ['/admin/audit-log', (q) => typeof ScreenAD07 !== 'undefined' && ScreenAD07.render(q)],
      ['/admin/shop-approvals', () => typeof ScreenAD51 !== 'undefined' && ScreenAD51.render()],
      ['/admin/reports', () => typeof ScreenAD52 !== 'undefined' && ScreenAD52.render()],
      ['/admin/coupons', () => typeof ScreenAD53 !== 'undefined' && ScreenAD53.render()],
      ['/admin/billing', () => typeof ScreenAD54 !== 'undefined' && ScreenAD54.render()],
      ['/admin/announcements', () => typeof ScreenAD55 !== 'undefined' && ScreenAD55.render()],
      ['/admin/refunds', () => typeof ScreenAD56 !== 'undefined' && ScreenAD56.render()],
      ['/admin/invoices', () => typeof ScreenAD57 !== 'undefined' && ScreenAD57.render()],
      ['/admin/ranking', () => typeof ScreenAD58 !== 'undefined' && ScreenAD58.render()],
      ['/admin/analytics', () => typeof ScreenAD59 !== 'undefined' && ScreenAD59.render()],
      ['/admin/points', () => typeof ScreenAD60 !== 'undefined' && ScreenAD60.render()],
      ['/admin/reset-password', () => typeof ScreenS02A !== 'undefined' && ScreenS02A.render()],
      ['/admin/appearance', () => typeof ScreenAppearance !== 'undefined' && ScreenAppearance.render()],
      ['/admin/logo-concepts', () => typeof ScreenLogoConcepts !== 'undefined' && ScreenLogoConcepts.render()],
      ['/admin/security', () => typeof ScreenS10 !== 'undefined' && ScreenS10.render()],
    ];
    map.forEach(([path, fn]) => Router.register(path, fn));
  }

  function boot() {
    registerRoutes();
    if (!window.location.hash) {
      window.location.hash = '/admin/dashboard';
    }
    Router.start();
  }

  return { renderAdminPage, renderLoginPage, toggleSidebar, navTo, boot };
})();
window.App = App;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.boot());
} else {
  App.boot();
}
