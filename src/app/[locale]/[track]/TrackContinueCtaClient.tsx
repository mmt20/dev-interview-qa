'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { TrackContinueCta } from '@/features/study';

type TrackContinueCtaClientProps = Omit<ComponentProps<typeof TrackContinueCta>, 'learned'>;

export function TrackContinueCtaClient(props: TrackContinueCtaClientProps) {
  const { learned } = useProgress();
  return <TrackContinueCta {...props} learned={learned} />;
}
