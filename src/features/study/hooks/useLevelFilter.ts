'use client';

import { useMemo, useState } from 'react';
import type { DifficultyLevel } from '@/types/content';

export const LEVEL_FILTER_OPTIONS: Array<'all' | DifficultyLevel> = [
  'all',
  'junior',
  'mid',
  'senior',
];

export function useLevelFilter<T extends { level: DifficultyLevel }>(items: T[]) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | DifficultyLevel>('all');

  const filtered = useMemo(
    () => (selectedLevel === 'all' ? items : items.filter((item) => item.level === selectedLevel)),
    [items, selectedLevel],
  );

  return {
    selectedLevel,
    setSelectedLevel,
    filtered,
  };
}
