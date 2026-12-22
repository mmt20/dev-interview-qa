'use client';

type Theme = 'light' | 'dark';

interface ThemeToggleProps {
  label: string;
  lightLabel: string;
  darkLabel: string;
}

export function ThemeToggle({ label, lightLabel, darkLabel }: ThemeToggleProps) {
  function handleToggle() {
    const next: Theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem('theme', next);
    } catch {
      // Ignore storage quota or privacy-mode failures.
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      className="cursor-pointer rounded-md border border-(--border-strong) bg-transparent px-3 py-1.5 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
    >
      <span className="theme-label-when-dark">{lightLabel}</span>
      <span className="theme-label-when-light">{darkLabel}</span>
    </button>
  );
}
