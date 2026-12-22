'use client';

import type { Locale } from '@/config/locales';
import { useLazyComponent } from '@/lib/utils/use-lazy-component';
import { useSearchShortcut } from '../hooks/useSearchShortcut';
import type { CommandPaletteLabels } from './CommandPalette';

interface SearchTriggerProps {
  locale: Locale;
  triggerLabel: string;
  shortcutLabel: string;
  labels: CommandPaletteLabels;
}

const loadCommandPalette = () => import('./CommandPalette');

export function SearchTrigger({ locale, triggerLabel, shortcutLabel, labels }: SearchTriggerProps) {
  const {
    Component: PaletteComp,
    isOpen,
    open,
    close,
    toggle,
  } = useLazyComponent(loadCommandPalette);

  useSearchShortcut(toggle);

  return (
    <>
      <button
        type="button"
        onClick={() => void open()}
        className="flex cursor-pointer items-center gap-2 rounded-md border border-(--border-strong) bg-transparent px-2.5 py-1 text-xs text-(--muted) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
      >
        <span>{triggerLabel}</span>
        <kbd className="hidden rounded border border-(--border) px-1 py-0.5 font-mono text-[0.62rem] sm:inline">
          {shortcutLabel}
        </kbd>
      </button>
      {isOpen && PaletteComp ? (
        <PaletteComp locale={locale} labels={labels} onClose={close} />
      ) : null}
    </>
  );
}
