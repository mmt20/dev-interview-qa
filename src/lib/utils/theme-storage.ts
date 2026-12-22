export type Theme = 'light' | 'dark';

export function setDocumentTheme(theme: Theme): Theme {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem('theme', theme);
  } catch {
    // Ignore storage quota or privacy-mode failures.
  }
  return theme;
}

export function toggleDocumentTheme(): Theme {
  const next: Theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  return setDocumentTheme(next);
}
