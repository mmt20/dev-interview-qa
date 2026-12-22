'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { TrackCategoryGrid } from '@/features/study';

type TrackCategoryGridClientProps = Omit<ComponentProps<typeof TrackCategoryGrid>, 'learned'>;

export function TrackCategoryGridClient(props: TrackCategoryGridClientProps) {
  const { learned } = useProgress();
  return <TrackCategoryGrid {...props} learned={learned} />;
}
