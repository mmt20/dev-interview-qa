'use client';

import type { ComponentProps } from 'react';
import { useProgress } from '@/features/progress';
import { SavedQuestionsList } from '@/features/study';

type SavedQuestionsClientProps = Omit<
  ComponentProps<typeof SavedQuestionsList>,
  'learned' | 'bookmarks' | 'onToggleLearned' | 'onToggleBookmark'
>;

export function SavedQuestionsClient(props: SavedQuestionsClientProps) {
  const { learned, bookmarks, toggleLearned, toggleBookmark } = useProgress();
  return (
    <SavedQuestionsList
      {...props}
      learned={learned}
      bookmarks={bookmarks}
      onToggleLearned={toggleLearned}
      onToggleBookmark={toggleBookmark}
    />
  );
}
