'use client';

import { ArrowUpRight, Bookmark } from 'lucide-react';
import Link from 'next/link';
import { LevelBadge } from '@/components/shared/LevelBadge';
import type { Locale } from '@/config/locales';
import { buildQuestionMarkdownPath } from '@/lib/utils/helpers';
import type { LeitnerBox } from '@/types/progress';
import { useDetailedAnswer } from '../hooks/useDetailedAnswer';
import type { CardNavDirection, FlashcardItem, FlashcardLabels } from '../types/flashcards';
import { DetailedAnswerBody } from './DetailedAnswerBody';

interface FlipCardProps {
  card: FlashcardItem;
  box: LeitnerBox;
  isFlipped: boolean;
  isBookmarked?: boolean;
  navDirection?: CardNavDirection;
  locale: Locale;
  labels: FlashcardLabels;
  onFlip: () => void;
  onToggleBookmark?: () => void;
}

const BOX_STEPS = [1, 2, 3] as const;

export function FlipCard({
  card,
  box,
  isFlipped,
  isBookmarked = false,
  navDirection = 'none',
  locale,
  labels,
  onFlip,
  onToggleBookmark,
}: FlipCardProps) {
  const detailUrl = isFlipped
    ? buildQuestionMarkdownPath(locale, card.track, card.category, card.slug)
    : null;
  const { blocks, loading, error, retry } = useDetailedAnswer(detailUrl, card.summary);

  const slideClass =
    navDirection === 'next'
      ? 'flashcard-enter-next'
      : navDirection === 'prev'
        ? 'flashcard-enter-prev'
        : '';

  const headerRow = (
    <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <span className="font-mono text-[0.7rem] text-muted-foreground">
        {card.trackTitle} · {card.categoryTitle}
      </span>
      <div className="flex items-center gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 font-mono text-[0.66rem] text-muted-foreground"
          aria-label={`${labels.boxLabel} ${box}/3`}
        >
          <span className="inline-flex items-center gap-0.5" aria-hidden="true">
            {BOX_STEPS.map((step) => (
              <span
                key={step}
                className={`h-1.5 w-3 rounded-full ${box >= step ? 'bg-brand' : 'bg-border'}`}
              />
            ))}
          </span>
          <span>
            {labels.boxLabel} {box}/3
          </span>
        </span>
        <LevelBadge level={card.level} label={labels.levelNames[card.level]} />
      </div>
    </div>
  );

  return (
    <div className={slideClass}>
      <div className="flashcard-scene">
        <div className="flashcard-inner" data-flipped={isFlipped ? 'true' : 'false'}>
          {/* Front face */}
          <div
            aria-hidden={isFlipped}
            className="flashcard-face flashcard-front overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-(--border-strong)"
          >
            <button
              type="button"
              onClick={onFlip}
              tabIndex={isFlipped ? -1 : 0}
              aria-pressed={isFlipped}
              className="flex min-h-85 w-full cursor-pointer flex-col justify-between p-6 text-start transition-colors hover:bg-secondary/15 sm:p-8"
            >
              {headerRow}

              <div className="mx-auto my-8 max-w-2xl text-center">
                <p className="mb-3 font-mono text-[0.66rem] uppercase tracking-wider text-muted-foreground">
                  {labels.promptLabel}
                </p>
                <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {card.title}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">{labels.flipHint}</p>
              </div>

              <div className="h-4 w-full" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/25 px-6 py-3 sm:px-8">
              <button
                type="button"
                tabIndex={isFlipped ? -1 : 0}
                onClick={onFlip}
                className="cursor-pointer font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {labels.showAnswer}
              </button>

              <div className="flex items-center gap-3">
                {onToggleBookmark ? (
                  <button
                    type="button"
                    tabIndex={isFlipped ? -1 : 0}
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
                    <span>{isBookmarked ? labels.savedBookmark : labels.saveBookmark}</span>
                  </button>
                ) : null}
                <Link
                  href={`/${locale}/${card.track}/${card.category}/${card.slug}`}
                  tabIndex={isFlipped ? -1 : 0}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                >
                  <span>{labels.viewQuestion}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Back face */}
          <div
            aria-hidden={!isFlipped}
            className="flashcard-face flashcard-back flex flex-col overflow-hidden rounded-xl border border-border bg-card"
          >
            <div
              className={`min-h-85 flex-1 p-6 sm:p-8 ${
                isFlipped ? 'max-h-140 overflow-y-auto' : 'max-h-85 overflow-hidden'
              }`}
            >
              <div className="mb-6">{headerRow}</div>

              <div lang={card.contentLocale} dir={card.contentDir} className="space-y-4">
                <div>
                  <p className="mb-1.5 font-mono text-[0.66rem] uppercase tracking-wider text-brand">
                    {labels.answerLabel}
                  </p>
                  <p className="text-lg font-semibold tracking-tight text-foreground">
                    {card.title}
                  </p>
                </div>

                <p className="text-[0.95rem] leading-relaxed text-(--ink-secondary)">
                  {card.summary}
                </p>

                <DetailedAnswerBody
                  blocks={blocks}
                  loading={loading}
                  error={error}
                  headingLabel={labels.detailedAnswer}
                  loadingLabel={labels.loadingDetails}
                  errorLabel={labels.detailsError}
                  retryLabel={labels.retryDetails}
                  onRetry={retry}
                />

                {card.seniorInsight ? (
                  <div className="rounded-lg border border-border bg-secondary/40 px-4 py-3">
                    <p className="mb-1 font-mono text-[0.64rem] font-semibold uppercase tracking-wider text-foreground">
                      {labels.seniorInsight}
                    </p>
                    <p className="text-sm leading-relaxed text-(--ink-secondary)">
                      {card.seniorInsight}
                    </p>
                  </div>
                ) : null}

                {card.followUps && card.followUps.length > 0 ? (
                  <div className="space-y-2 border-t border-border pt-4">
                    <p className="font-mono text-[0.64rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      {labels.followUps}
                    </p>
                    <ul className="list-disc space-y-1 ps-5 text-sm leading-relaxed text-(--ink-secondary)">
                      {card.followUps.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/25 px-6 py-3 sm:px-8">
              <button
                type="button"
                tabIndex={isFlipped ? 0 : -1}
                onClick={onFlip}
                className="cursor-pointer font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {labels.hideAnswer}
              </button>

              <div className="flex items-center gap-3">
                {onToggleBookmark ? (
                  <button
                    type="button"
                    tabIndex={isFlipped ? 0 : -1}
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
                    <span>{isBookmarked ? labels.savedBookmark : labels.saveBookmark}</span>
                  </button>
                ) : null}
                <Link
                  href={`/${locale}/${card.track}/${card.category}/${card.slug}`}
                  tabIndex={isFlipped ? 0 : -1}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                >
                  <span>{labels.viewQuestion}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
