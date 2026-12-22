'use client';

import { useRef } from 'react';
import { ModalDialog } from '@/components/ui/ModalDialog';
import type { Locale } from '@/config/locales';
import { useCommandPalette } from '../hooks/useCommandPalette';
import { ResultRow } from './ResultRow';

export interface CommandPaletteLabels {
  placeholder: string;
  empty: string;
  close: string;
  resultsLabel: string;
}

interface CommandPaletteProps {
  locale: Locale;
  labels: CommandPaletteLabels;
  onClose: () => void;
}

export default function CommandPalette({ locale, labels, onClose }: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { query, results, safeActiveIndex, setActiveIndex, handleQueryChange, navigateTo } =
    useCommandPalette({ locale, inputRef, onClose });

  return (
    <ModalDialog
      open
      onClose={onClose}
      ariaLabel={labels.resultsLabel}
      placement="top"
      panelClassName="max-w-xl"
    >
      <div className="w-full overflow-hidden rounded-xl border border-(--border-strong) bg-(--surface) shadow-2xl">
        <div className="flex items-center gap-2 border-b border-(--border) px-4 py-3">
          <input
            ref={inputRef}
            autoFocus
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={labels.placeholder}
            className="w-full bg-transparent text-sm text-(--ink) placeholder:text-(--muted) focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] text-(--muted) hover:text-(--ink)"
          >
            {labels.close}
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-(--muted)">{labels.empty}</p>
          ) : (
            <ul role="listbox" aria-label={labels.resultsLabel} className="space-y-0.5">
              {results.map((entry, idx) => (
                <ResultRow
                  key={entry.id}
                  entry={entry}
                  locale={locale}
                  isActive={idx === safeActiveIndex}
                  onSelect={() => navigateTo(entry)}
                  onHover={() => setActiveIndex(idx)}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
