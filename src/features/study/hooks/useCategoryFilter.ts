'use client';

import { useCallback, useMemo, useState } from 'react';
import type { DifficultyLevel } from '@/types/content';

export interface TrackCategoryCardItem {
  slug: string;
  orderIndex: number;
  href: string;
  title: string;
  questionCount: number;
  questionIds: string[];
  diagramCount: number;
  levels: Record<DifficultyLevel, number>;
  previewTitles: string[];
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
}

export function useCategoryFilter(
  items: TrackCategoryCardItem[],
  learned: Record<string, boolean>,
) {
  const [query, setQuery] = useState('');
  const [diagramsOnly, setDiagramsOnly] = useState(false);
  const [incompleteOnly, setIncompleteOnly] = useState(false);

  const diagramCategoryCount = useMemo(
    () => items.filter((item) => item.diagramCount > 0).length,
    [items],
  );

  const incompleteCategoryCount = useMemo(
    () =>
      items.filter(
        (item) => item.questionCount > 0 && item.questionIds.some((id) => learned[id] !== true),
      ).length,
    [items, learned],
  );

  const trimmedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (diagramsOnly && item.diagramCount === 0) return false;
      if (incompleteOnly) {
        const isIncomplete =
          item.questionCount > 0 && item.questionIds.some((id) => learned[id] !== true);
        if (!isIncomplete) return false;
      }
      if (trimmedQuery.length > 0) {
        const haystack = [item.title, item.slug, ...item.previewTitles].join(' ').toLowerCase();
        if (!haystack.includes(trimmedQuery)) return false;
      }
      return true;
    });
  }, [diagramsOnly, incompleteOnly, items, learned, trimmedQuery]);

  const hasActiveFilters = diagramsOnly || incompleteOnly || trimmedQuery.length > 0;

  const resetFilters = useCallback(() => {
    setQuery('');
    setDiagramsOnly(false);
    setIncompleteOnly(false);
  }, []);

  return {
    query,
    setQuery,
    diagramsOnly,
    setDiagramsOnly,
    incompleteOnly,
    setIncompleteOnly,
    diagramCategoryCount,
    incompleteCategoryCount,
    filtered,
    hasActiveFilters,
    resetFilters,
  };
}
