const THEME_KEY = 'portfolio-theme';

export function initTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector('#theme-toggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (!toggle) return;

  const updateToggle = () => {
    const isDark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.setAttribute('aria-checked', String(isDark));
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0d141c' : '#f4f1eb');
    }
  };

  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.classList.add('theme-transitioning');
    root.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (_) { /* storage may be unavailable */ }
    updateToggle();
    window.setTimeout(() => root.classList.remove('theme-transitioning'), 560);
  });

  updateToggle();
}
