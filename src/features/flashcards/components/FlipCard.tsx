'use client';

import Link from 'next/link';
import { LevelBadge } from '@/components/shared/LevelBadge';
import type { Locale } from '@/config/locales';
import type { LeitnerBox } from '@/types/progress';
import type { FlashcardItem, FlashcardLabels } from '../types/flashcards';

interface FlipCardProps {
  card: FlashcardItem;
  box: LeitnerBox;
  isFlipped: boolean;
  locale: Locale;
  labels: FlashcardLabels;
  onFlip: () => void;
}

export function FlipCard({ card, box, isFlipped, locale, labels, onFlip }: FlipCardProps) {
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onFlip}
        aria-pressed={isFlipped}
        className="flex min-h-[260px] w-full cursor-pointer flex-col justify-between rounded-xl border border-(--border-strong) bg-(--surface) p-6 text-start transition-colors hover:border-(--accent)/60"
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[0.7rem] text-(--muted)">
            {card.trackTitle} · {card.categoryTitle}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] text-(--muted)">
              {labels.boxLabel} {box}/3
            </span>
            <LevelBadge level={card.level} label={labels.levelNames[card.level]} />
          </div>
        </div>

        <div className="my-8 w-full">
          {!isFlipped ? (
            <div className="text-center">
              <p className="text-2xl font-semibold tracking-[-0.02em] text-(--ink)">{card.title}</p>
              <p className="mt-3 text-xs text-(--muted)">{labels.flipHint}</p>
            </div>
          ) : (
            <div lang={card.contentLocale} dir={card.contentDir} className="space-y-3">
              <p className="text-sm font-semibold text-(--ink)">{card.title}</p>
              <p className="text-base leading-relaxed text-(--ink-secondary)">{card.summary}</p>
            </div>
          )}
        </div>

        <div className="w-full text-center font-mono text-[0.7rem] text-(--muted)">
          {isFlipped ? '' : labels.showAnswer}
        </div>
      </button>

      <div className="flex justify-end">
        <Link
          href={`/${locale}/${card.track}/${card.category}/${card.slug}`}
          className="text-xs font-medium text-(--accent) hover:underline"
        >
          {labels.viewQuestion} →
        </Link>
      </div>
    </div>
  );
}
