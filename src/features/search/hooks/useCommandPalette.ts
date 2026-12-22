'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, type RefObject } from 'react';
import type { Locale } from '@/config/locales';
import type { SearchIndexEntry } from '@/schemas/search-index.schema';
import { searchEntries } from './useFuzzySearch';

const VALID_TRACKS = new Set(['frontend', 'backend', 'devops']);
const VALID_LEVELS = new Set(['junior', 'mid', 'senior']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSearchIndexEntry(value: unknown): value is SearchIndexEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.track === 'string' &&
    VALID_TRACKS.has(value.track) &&
    typeof value.category === 'string' &&
    typeof value.slug === 'string' &&
    typeof value.level === 'string' &&
    VALID_LEVELS.has(value.level) &&
    typeof value.title === 'string' &&
    value.title.length > 0 &&
    typeof value.summary === 'string' &&
    value.summary.length > 0 &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === 'string') &&
    typeof value.hasTranslation === 'boolean'
  );
}

/**
 * Lightweight Zod-free runtime guard for build-generated search-index JSON.
 * Keeps Zod out of the lazy CommandPalette chunk.
 */
function parseSearchIndexEntries(raw: unknown): SearchIndexEntry[] {
  if (!isRecord(raw) || raw.schemaVersion !== 1 || !Array.isArray(raw.entries)) {
    return [];
  }
  return raw.entries.filter(isSearchIndexEntry);
}

interface UseCommandPaletteOptions {
  locale: Locale;
  inputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
}

export function useCommandPalette({ locale, inputRef, onClose }: UseCommandPaletteOptions) {
  const router = useRouter();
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
        setEntries(parseSearchIndexEntries(raw));
      })
      .catch(() => {
        // Keep empty list gracefully on transient fetch error.
      });
    return () => {
      cancelled = true;
    };
  }, [inputRef, locale]);

  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  const navigateTo = useCallback(
    (entry: SearchIndexEntry) => {
      onClose();
      router.push(`/${locale}/${entry.track}/${entry.category}/${entry.slug}`);
    },
    [locale, onClose, router],
  );

  const handleQueryChange = useCallback((nextQuery: string) => {
    setQuery(nextQuery);
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => Math.min(Math.max(0, results.length - 1), prev + 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === 'Enter' && results[safeActiveIndex]) {
        event.preventDefault();
        const target = results[safeActiveIndex];
        if (target) {
          navigateTo(target);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateTo, results, safeActiveIndex]);

  return {
    query,
    results,
    safeActiveIndex,
    setActiveIndex,
    handleQueryChange,
    navigateTo,
  };
}
