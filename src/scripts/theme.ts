/** Light and dark theme switch. The choice is remembered in this browser only. */

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'nfh-theme';
const root = document.documentElement;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function currentTheme(): Theme {
  const chosen = root.dataset.theme;
  if (chosen === 'dark' || chosen === 'light') return chosen;
  return systemDark.matches ? 'dark' : 'light';
}

export function initThemeToggle(button: HTMLButtonElement): void {
  const label = (): void => {
    const dark = currentTheme() === 'dark';
    button.textContent = dark ? 'Light' : 'Dark';
    button.setAttribute('aria-label', dark ? 'Switch to the light theme' : 'Switch to the dark theme');
  };

  button.addEventListener('click', () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The switch still works for this visit.
    }
    label();
  });

  systemDark.addEventListener('change', label);
  label();
}
