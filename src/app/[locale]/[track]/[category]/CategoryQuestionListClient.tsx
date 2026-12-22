'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { CategoryQuestionList } from '@/features/study';

type CategoryQuestionListClientProps = Omit<
  ComponentProps<typeof CategoryQuestionList>,
  'learned' | 'onToggleLearned'
>;

export function CategoryQuestionListClient(props: CategoryQuestionListClientProps) {
  const { learned, toggleLearned } = useProgress();
  return <CategoryQuestionList {...props} learned={learned} onToggleLearned={toggleLearned} />;
}
