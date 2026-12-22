'use client';

import { toggleDocumentTheme } from '@/lib/utils/theme-storage';

interface ThemeToggleProps {
  label: string;
  lightLabel: string;
  darkLabel: string;
}

export function ThemeToggle({ label, lightLabel, darkLabel }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={toggleDocumentTheme}
      aria-label={label}
      className="cursor-pointer rounded-md border border-(--border-strong) bg-transparent px-3 py-1.5 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
    >
      <span className="theme-label-when-dark">{lightLabel}</span>
      <span className="theme-label-when-light">{darkLabel}</span>
    </button>
  );
}
