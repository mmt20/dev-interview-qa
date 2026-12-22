'use client';

import { useCallback, useEffect, useState, type ComponentType } from 'react';
import type { Locale } from '@/config/locales';
import type { CommandPaletteLabels } from './CommandPalette';

interface SearchTriggerProps {
  locale: Locale;
  triggerLabel: string;
  shortcutLabel: string;
  labels: CommandPaletteLabels;
}

type PaletteComponent = ComponentType<{
  locale: Locale;
  labels: CommandPaletteLabels;
  onClose: () => void;
}>;

export function SearchTrigger({ locale, triggerLabel, shortcutLabel, labels }: SearchTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [PaletteComp, setPaletteComp] = useState<PaletteComponent | null>(null);

  const openPalette = useCallback(async () => {
    if (!PaletteComp) {
      const mod = await import('./CommandPalette');
      setPaletteComp(() => mod.default);
    }
    setIsOpen(true);
  }, [PaletteComp]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (isOpen) setIsOpen(false);
        else void openPalette();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, openPalette]);

  return (
    <>
      <button
        type="button"
        onClick={() => void openPalette()}
        className="flex cursor-pointer items-center gap-2 rounded-md border border-(--border-strong) bg-transparent px-2.5 py-1 text-xs text-(--muted) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
      >
        <span>{triggerLabel}</span>
        <kbd className="hidden rounded border border-(--border) px-1 py-0.5 font-mono text-[0.62rem] sm:inline">
          {shortcutLabel}
        </kbd>
      </button>
      {isOpen && PaletteComp ? (
        <PaletteComp locale={locale} labels={labels} onClose={() => setIsOpen(false)} />
      ) : null}
    </>
  );
}
