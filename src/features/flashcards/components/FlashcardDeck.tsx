'use client';

import type { Locale } from '@/config/locales';
import type { LeitnerBox } from '@/types/progress';
import { LEITNER_MIN_BOX } from '../engine/leitner';
import { useFlashcardSession } from '../hooks/useFlashcardSession';
import type { FlashcardItem, FlashcardLabels } from '../types/flashcards';
import { FlashcardFilters } from './FlashcardFilters';
import { FlipCard } from './FlipCard';
import { RatingBar } from './RatingBar';
import { SessionSummary } from './SessionSummary';

interface FlashcardDeckProps {
  cards: FlashcardItem[];
  locale: Locale;
  labels: FlashcardLabels;
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
  onRateCard: (questionId: string, box: LeitnerBox) => void;
}

export function FlashcardDeck({
  cards,
  locale,
  labels,
  learned,
  leitnerBoxes,
  onRateCard,
}: FlashcardDeckProps) {
  const {
    filters,
    queue,
    pointer,
    isFlipped,
    knownCount,
    learningCount,
    currentCard,
    isComplete,
    trackOptions,
    categoryOptions,
    missedCards,
    pct,
    flip,
    handleFilterChange,
    handleRate,
    reviewMissed,
    restart,
  } = useFlashcardSession({ cards, learned, leitnerBoxes, onRateCard });

  return (
    <div>
      <FlashcardFilters
        filters={filters}
        trackOptions={trackOptions}
        categoryOptions={categoryOptions}
        labels={labels}
        onChange={handleFilterChange}
      />

      {queue.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {labels.emptyDeck}
        </div>
      ) : isComplete ? (
        <SessionSummary
          knownCount={knownCount}
          learningCount={learningCount}
          missedCards={missedCards}
          labels={labels}
          onReviewMissed={reviewMissed}
          onRestart={restart}
        />
      ) : currentCard ? (
        <div>
          <div className="mb-3 flex items-center justify-between font-mono text-[0.72rem] text-muted-foreground">
            <span>
              {labels.progressLabel} {pointer + 1} / {queue.length}
            </span>
            <span className="text-foreground">{pct}%</span>
          </div>
          <div className="mb-5 h-0.5 w-full overflow-hidden bg-border">
            <div
              className="h-full bg-brand transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <FlipCard
            card={currentCard}
            box={leitnerBoxes[currentCard.id] ?? LEITNER_MIN_BOX}
            isFlipped={isFlipped}
            locale={locale}
            labels={labels}
            onFlip={flip}
          />

          <RatingBar visible={isFlipped} labels={labels} onRate={handleRate} />

          <p className="mt-6 text-center font-mono text-[0.68rem] text-(--muted-subtle)">
            {labels.shortcutsHint}
          </p>
        </div>
      ) : null}
    </div>
  );
}
