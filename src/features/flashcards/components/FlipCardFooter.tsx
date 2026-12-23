'use client';

import { ArrowUpRight, Bookmark } from 'lucide-react';
import Link from 'next/link';

interface FlipCardFooterProps {
  flipLabel: string;
  questionHref: string;
  viewQuestionLabel: string;
  saveBookmarkLabel: string;
  savedBookmarkLabel: string;
  isBookmarked: boolean;
  tabIndex: number;
  onFlip: () => void;
  onToggleBookmark?: () => void;
}

export function FlipCardFooter({
  flipLabel,
  questionHref,
  viewQuestionLabel,
  saveBookmarkLabel,
  savedBookmarkLabel,
  isBookmarked,
  tabIndex,
  onFlip,
  onToggleBookmark,
}: FlipCardFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/25 px-6 py-3 sm:px-8">
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={onFlip}
        className="cursor-pointer font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {flipLabel}
      </button>

      <div className="flex items-center gap-3">
        {onToggleBookmark ? (
          <button
            type="button"
            tabIndex={tabIndex}
            aria-pressed={isBookmarked}
            onClick={onToggleBookmark}
            className={`inline-flex cursor-pointer items-center gap-1 text-xs font-medium transition-colors ${
              isBookmarked ? 'text-brand' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Bookmark
              className={`size-3.5 ${isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isBookmarked ? savedBookmarkLabel : saveBookmarkLabel}</span>
          </button>
        ) : null}
        <Link
          href={questionHref}
          tabIndex={tabIndex}
          className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
        >
          <span>{viewQuestionLabel}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
