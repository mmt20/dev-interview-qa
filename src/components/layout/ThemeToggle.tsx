'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { setDocumentTheme } from '@/lib/utils/theme-storage';

interface ThemeToggleProps {
  label: string;
  lightLabel: string;
  darkLabel: string;
}

export function ThemeToggle({ label, lightLabel, darkLabel }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label={label}
      dir="ltr"
      className="relative inline-flex h-8 items-center rounded-full border border-border bg-card p-0.5"
    >
      <span
        aria-hidden="true"
        className="theme-pill-thumb pointer-events-none absolute top-0.5 left-0.5 size-[26px] rounded-full border border-(--border-strong) bg-secondary shadow-xs"
      />
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={lightLabel}
        onClick={() => setDocumentTheme('light')}
        className="theme-pill-light relative z-10 size-[26px] rounded-full text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"
      >
        <Sun className="size-3.5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={darkLabel}
        onClick={() => setDocumentTheme('dark')}
        className="theme-pill-dark relative z-10 size-[26px] rounded-full text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"
      >
        <Moon className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}
