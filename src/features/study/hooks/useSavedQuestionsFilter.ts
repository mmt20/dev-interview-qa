'use client';

import { useCallback, useMemo, useState } from 'react';
import type { DifficultyLevel } from '@/types/content';

export interface SavedFilterableItem {
  id: string;
  track: string;
  trackTitle: string;
  categoryTitle: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  tags: string[];
}

export function useSavedQuestionsFilter<T extends SavedFilterableItem>(
  items: T[],
  bookmarks: Record<string, boolean>,
) {
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const savedItems = useMemo(
    () => items.filter((item) => bookmarks[item.id] === true),
    [bookmarks, items],
  );

  const trackCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of savedItems) {
      map.set(item.track, (map.get(item.track) ?? 0) + 1);
    }
    return map;
  }, [savedItems]);

  const trackFilteredItems = useMemo(
    () =>
      selectedTrack === 'all'
        ? savedItems
        : savedItems.filter((item) => item.track === selectedTrack),
    [savedItems, selectedTrack],
  );

  const levelCounts = useMemo(() => {
    const counts: Record<'all' | DifficultyLevel, number> = {
      all: trackFilteredItems.length,
      junior: 0,
      mid: 0,
      senior: 0,
    };
    for (const item of trackFilteredItems) {
      counts[item.level] += 1;
    }
    return counts;
  }, [trackFilteredItems]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return trackFilteredItems.filter((item) => {
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;
      if (trimmedQuery.length > 0) {
        const haystack = [
          item.title,
          item.summary,
          item.trackTitle,
          item.categoryTitle,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(trimmedQuery)) return false;
      }
      return true;
    });
  }, [selectedLevel, trackFilteredItems, trimmedQuery]);

  const selectTrack = useCallback(
    (nextTrack: string) => {
      setSelectedTrack(nextTrack);
      if (selectedLevel !== 'all') {
        const nextTrackItems =
          nextTrack === 'all' ? savedItems : savedItems.filter((item) => item.track === nextTrack);
        const hasLevel = nextTrackItems.some((item) => item.level === selectedLevel);
        if (!hasLevel) {
          setSelectedLevel('all');
        }
      }
    },
    [savedItems, selectedLevel],
  );

  const resetFilters = useCallback(() => {
    setSelectedTrack('all');
    setSelectedLevel('all');
    setSearchQuery('');
  }, []);

  return {
    selectedTrack,
    selectTrack,
    selectedLevel,
    setSelectedLevel,
    searchQuery,
    setSearchQuery,
    savedItems,
    trackCounts,
    levelCounts,
    filtered,
    resetFilters,
  };
}
