'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { TrackContinueCta } from '@/features/study';

type CategoryContinueCtaClientProps = Omit<ComponentProps<typeof TrackContinueCta>, 'learned'>;

export function CategoryContinueCtaClient(props: CategoryContinueCtaClientProps) {
  const { learned } = useProgress();
  return <TrackContinueCta {...props} learned={learned} />;
}
