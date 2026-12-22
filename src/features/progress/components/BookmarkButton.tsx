'use client';

import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProgress } from '../hooks/useProgress';

interface BookmarkButtonProps {
  questionId: string;
  saveLabel: string;
  savedLabel: string;
}

export function BookmarkButton({ questionId, saveLabel, savedLabel }: BookmarkButtonProps) {
  const { bookmarks, toggleBookmark } = useProgress();
  const isBookmarked = bookmarks[questionId] === true;

  return (
    <Button
      type="button"
      variant={isBookmarked ? 'secondary' : 'outline'}
      size="sm"
      onClick={() => toggleBookmark(questionId)}
      aria-pressed={isBookmarked}
      className={
        isBookmarked
          ? 'border border-(--brand)/40 bg-(--brand-soft) text-brand hover:opacity-90'
          : ''
      }
    >
      <Bookmark className={`size-3.5 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
      <span>{isBookmarked ? savedLabel : saveLabel}</span>
    </Button>
  );
}
