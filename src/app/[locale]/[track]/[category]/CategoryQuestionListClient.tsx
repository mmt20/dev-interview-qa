'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { CategoryQuestionList } from '@/features/study';

type CategoryQuestionListClientProps = Omit<
  ComponentProps<typeof CategoryQuestionList>,
  'learned' | 'bookmarks' | 'onToggleLearned' | 'onToggleBookmark'
>;

export function CategoryQuestionListClient(props: CategoryQuestionListClientProps) {
  const { learned, bookmarks, toggleLearned, toggleBookmark } = useProgress();
  return (
    <CategoryQuestionList
      {...props}
      learned={learned}
      bookmarks={bookmarks}
      onToggleLearned={toggleLearned}
      onToggleBookmark={toggleBookmark}
    />
  );
}
