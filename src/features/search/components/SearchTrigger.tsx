'use client';

import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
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

  useSearchShortcut(toggle, () => void open());

  return (
    <>
      <Button
        variant="outline"
        size="default"
        onClick={() => void open()}
        aria-label={triggerLabel}
        className="h-8 justify-between rounded-lg border-border bg-card px-2.5 text-xs font-normal text-muted-foreground hover:border-(--border-strong) hover:bg-card hover:text-foreground sm:w-24 lg:w-44 xl:w-52"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden truncate sm:inline">{triggerLabel}</span>
        </span>
        <Kbd dir="ltr" className="hidden sm:inline-flex">
          {shortcutLabel}
        </Kbd>
      </Button>
      {isOpen && PaletteComp ? (
        <PaletteComp locale={locale} labels={labels} onClose={close} />
      ) : null}
    </>
  );
}
