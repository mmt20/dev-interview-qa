export type Theme = 'light' | 'dark';

export function toggleDocumentTheme(): Theme {
  const next: Theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try {
    window.localStorage.setItem('theme', next);
  } catch {
    // Ignore storage quota or privacy-mode failures.
  }
  return next;
}
