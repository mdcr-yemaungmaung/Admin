/* EzBookNow Theme Engine — applies CSS custom properties from registry-data.js */
const ThemeEngine = (() => {
  function apply(theme) {
    if (!theme || !theme.cssVars) return;
    const root = document.documentElement;
    Object.entries(theme.cssVars).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
    root.dataset.theme = theme.id || 'kinetic-glass';
  }

  return { apply };
})();
window.ThemeEngine = ThemeEngine;
