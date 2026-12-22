'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/config/locales';
import { SearchIndexFileSchema, type SearchIndexEntry } from '@/schemas/search-index.schema';
import { searchEntries } from '../hooks/useFuzzySearch';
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
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<SearchIndexEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    inputRef.current?.focus();
    let cancelled = false;
    fetch(`/search/search-index.${locale}.json`)
      .then((res) => res.json())
      .then((raw: unknown) => {
        if (cancelled) return;
        const parsed = SearchIndexFileSchema.safeParse(raw);
        if (parsed.success) {
          setEntries(parsed.data.entries);
        }
      })
      .catch(() => {
        // Keep empty list gracefully on transient fetch error.
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  function navigateTo(entry: SearchIndexEntry) {
    onClose();
    router.push(`/${locale}/${entry.track}/${entry.category}/${entry.slug}`);
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => Math.min(Math.max(0, results.length - 1), prev + 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === 'Enter' && results[safeActiveIndex]) {
        event.preventDefault();
        const target = results[safeActiveIndex];
        if (target) {
          onClose();
          router.push(`/${locale}/${target.track}/${target.category}/${target.slug}`);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locale, onClose, results, router, safeActiveIndex]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.resultsLabel}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-(--border-strong) bg-(--surface) shadow-2xl">
        <div className="flex items-center gap-2 border-b border-(--border) px-4 py-3">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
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
    </div>
  );
}
