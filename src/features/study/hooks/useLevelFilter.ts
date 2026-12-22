'use client';

import { useCallback, useMemo, useState } from 'react';
import type { DifficultyLevel } from '@/types/content';

export const LEVEL_FILTER_OPTIONS: Array<'all' | DifficultyLevel> = [
  'all',
  'junior',
  'mid',
  'senior',
];

export interface LevelFilterItem {
  id: string;
  level: DifficultyLevel;
  title?: string;
  summary?: string;
  tags?: string[];
}

export function useLevelFilter<T extends LevelFilterItem>(
  items: T[],
  learned: Record<string, boolean> = {},
  bookmarks: Record<string, boolean> = {},
) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');
  const [unlearnedOnly, setUnlearnedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const result: Record<'all' | DifficultyLevel, number> = {
      all: items.length,
      junior: 0,
      mid: 0,
      senior: 0,
    };
    for (const item of items) {
      result[item.level] += 1;
    }
    return result;
  }, [items]);

  const savedCount = useMemo(
    () => items.filter((item) => bookmarks[item.id] === true).length,
    [bookmarks, items],
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;
      if (unlearnedOnly && learned[item.id] === true) return false;
      if (savedOnly && bookmarks[item.id] !== true) return false;
      if (trimmedQuery.length > 0) {
        const haystack = [item.title ?? '', item.summary ?? '', ...(item.tags ?? [])]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(trimmedQuery)) return false;
      }
      return true;
    });
  }, [bookmarks, items, learned, savedOnly, selectedLevel, trimmedQuery, unlearnedOnly]);

  const hasActiveFilters =
    selectedLevel !== 'all' || unlearnedOnly || savedOnly || trimmedQuery.length > 0;

  const resetFilters = useCallback(() => {
    setSelectedLevel('all');
    setUnlearnedOnly(false);
    setSavedOnly(false);
    setSearchQuery('');
  }, []);

  return {
    selectedLevel,
    setSelectedLevel,
    unlearnedOnly,
    setUnlearnedOnly,
    savedOnly,
    setSavedOnly,
    savedCount,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    resetFilters,
    counts,
    filtered,
  };
}
