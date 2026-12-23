'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { TrackContinueCta } from '@/features/study';

type StudyContinueCtaClientProps = Omit<ComponentProps<typeof TrackContinueCta>, 'learned'>;

export function StudyContinueCtaClient(props: StudyContinueCtaClientProps) {
  const { learned } = useProgress();
  return <TrackContinueCta {...props} learned={learned} />;
}
