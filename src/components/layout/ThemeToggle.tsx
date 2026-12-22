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
      className="inline-flex h-8 items-center gap-0.5 rounded-full border border-border bg-card p-0.5"
    >
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={lightLabel}
        onClick={() => setDocumentTheme('light')}
        className="theme-pill-light size-[26px] rounded-full text-muted-foreground hover:text-foreground"
      >
        <Sun className="size-3.5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={darkLabel}
        onClick={() => setDocumentTheme('dark')}
        className="theme-pill-dark size-[26px] rounded-full text-muted-foreground hover:text-foreground"
      >
        <Moon className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}
