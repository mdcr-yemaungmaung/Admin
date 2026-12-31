/* EzBookNow Theme Manager — manages active theme persisted in localStorage */
const ThemeManager = (() => {
  let storageKey = 'eza_theme';
  let activeThemeId = 'kinetic-glass';

  function getThemes() {
    const reg = window.THEME_REGISTRY;
    return (reg && Array.isArray(reg.themes)) ? reg.themes : [];
  }

  function getActiveTheme() {
    const themes = getThemes();
    return themes.find(t => t.id === activeThemeId) || themes[0] || null;
  }

  function setTheme(themeId) {
    const themes = getThemes();
    const target = themes.find(t => t.id === themeId) || themes[0];
    if (!target) return null;
    activeThemeId = target.id;
    try { localStorage.setItem(storageKey, target.id); } catch (_) {}
    if (typeof ThemeEngine !== 'undefined') ThemeEngine.apply(target);
    return target;
  }

  function init(opts = {}) {
    if (opts.storageKey) storageKey = opts.storageKey;
    let saved = null;
    try { saved = localStorage.getItem(storageKey); } catch (_) {}
    const themes = getThemes();
    const chosen = themes.find(t => t.id === saved) || themes.find(t => t.id === 'kinetic-glass') || themes[0];
    if (chosen) {
      activeThemeId = chosen.id;
      if (typeof ThemeEngine !== 'undefined') ThemeEngine.apply(chosen);
    }
  }

  return { init, getThemes, getActiveTheme, setTheme };
})();
window.ThemeManager = ThemeManager;
