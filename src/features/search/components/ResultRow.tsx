'use client';

import type { Locale } from '@/config/locales';
import type { SearchIndexEntry } from '@/schemas/search-index.schema';

interface ResultRowProps {
  entry: SearchIndexEntry;
  locale: Locale;
  isActive: boolean;
  onSelect: () => void;
  onHover: () => void;
}

export function ResultRow({ entry, locale, isActive, onSelect, onHover }: ResultRowProps) {
  const showUntranslated = locale === 'ar' && !entry.hasTranslation;

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={onHover}
        aria-selected={isActive}
        role="option"
        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-start transition-colors ${
          isActive ? 'bg-(--surface-hover) text-(--ink)' : 'text-(--ink-secondary)'
        }`}
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-(--ink)">{entry.title}</p>
          <p className="truncate font-mono text-[0.68rem] text-(--muted)">
            {entry.track} / {entry.category}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {showUntranslated ? (
            <span className="rounded-full border border-(--border) px-1.5 py-0.5 font-mono text-[0.62rem] text-(--muted)">
              EN
            </span>
          ) : null}
          <span className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.62rem] uppercase text-(--muted)">
            {entry.level}
          </span>
        </div>
      </button>
    </li>
  );
}
