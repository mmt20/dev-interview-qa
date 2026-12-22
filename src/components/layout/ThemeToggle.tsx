'use client';

import { useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';

interface ThemeToggleProps {
  label: string;
  lightLabel: string;
  darkLabel: string;
}

function subscribe(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function getServerSnapshot(): Theme {
  return 'light';
}

export function ThemeToggle({ label, lightLabel, darkLabel }: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function handleToggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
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
      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
    >
      {theme === 'dark' ? lightLabel : darkLabel}
    </button>
  );
}
