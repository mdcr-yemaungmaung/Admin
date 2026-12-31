/* EzBookNow Hash Router — dispatches all Admin Console screens */
const Router = (() => {
  const routes = {};

  const authState = {
    admin: {
      isLoggedIn: true,
      role: 'system_admin',
      name: 'Ko Aung',
      email: 'superadmin@ezbooknow.com',
      id: 'adm-001',
    },
  };

  function register(path, handler) {
    routes[path] = handler;
  }

  function getAuth() {
    return authState.admin;
  }

  function getAdminRole() {
    return authState.admin.role || 'system_admin';
  }

  function switchAdminRole(role) {
    authState.admin.role = role === 'operator' ? 'operator' : 'system_admin';
    dispatch();
  }

  function getCurrentHash() {
    const raw = window.location.hash || '#/admin/dashboard';
    return raw.startsWith('#') ? raw.slice(1) : raw;
  }

  function getCurrentPath() {
    return getCurrentHash().split('?')[0] || '/admin/dashboard';
  }

  function getQueryString() {
    const parts = getCurrentHash().split('?');
    return parts.length > 1 ? parts.slice(1).join('?') : '';
  }

  function navigate(target) {
    const normalized = target.startsWith('#') ? target : '#' + (target.startsWith('/') ? target : '/' + target);
    if (window.location.hash === normalized) {
      dispatch();
    } else {
      window.location.hash = normalized;
    }
  }

  function dispatch() {
    const path = getCurrentPath();
    const query = getQueryString();
    const handler = routes[path];
    if (typeof handler === 'function') {
      try {
        handler(query);
      } catch (err) {
        console.error('[Router] Failed rendering route', path, err);
        const app = document.getElementById('app');
        if (app) {
          app.innerHTML = `<div style="padding:32px;font-family:Inter,sans-serif;">
            <h2 style="margin-bottom:8px;">Screen failed to render</h2>
            <p style="color:#64748b;">Route: <code>${path}</code></p>
            <pre style="margin-top:12px;padding:12px;background:#f1f5f9;border-radius:8px;overflow:auto;">${String(err && err.message || err)}</pre>
          </div>`;
        }
      }
      return;
    }
    if (routes['/admin/dashboard']) {
      routes['/admin/dashboard'](query);
    }
  }

  function start() {
    window.addEventListener('hashchange', dispatch);
    dispatch();
  }

  return {
    authState,
    register,
    getAuth,
    getAdminRole,
    switchAdminRole,
    getCurrentPath,
    getQueryString,
    navigate,
    dispatch,
    start,
  };
})();
window.Router = Router;
