// Dark / light theme. The theme is the data-theme attribute on <html>:
// absent = dark (the default brand look), "light" = light.
// The choice is saved in localStorage and applied before first paint by
// THEME_INIT_SCRIPT (inlined in <head>), so there is no flash of the wrong theme.

export const THEME_KEY = 'anaya-theme';
const THEME_COLOR = { dark: '#05070D', light: '#F7F8FC' };

/** Inline script for <head>. Runs before the page renders. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'){document.documentElement.setAttribute('data-theme','light');var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content','${THEME_COLOR.light}');}}catch(e){}})();`;

export function getTheme() {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function setTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') root.setAttribute('data-theme', 'light');
  else root.removeAttribute('data-theme');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage blocked (private mode etc.): the theme still applies for this page view
  }
  window.dispatchEvent(new CustomEvent('anaya:themechange', { detail: theme }));
}
