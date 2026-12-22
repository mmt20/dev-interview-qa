'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Locale } from '@/config/locales';
import type { LeitnerBox } from '@/types/progress';
import { LEITNER_MIN_BOX } from '../engine/leitner';
import { useFlashcardSession } from '../hooks/useFlashcardSession';
import type { FlashcardItem, FlashcardLabels } from '../types/flashcards';
import { FlashcardFilters } from './FlashcardFilters';
import { FlashcardStatsSidebar } from './FlashcardStatsSidebar';
import { FlipCard } from './FlipCard';
import { RatingBar } from './RatingBar';
import { SessionSummary } from './SessionSummary';

interface FlashcardDeckProps {
  cards: FlashcardItem[];
  locale: Locale;
  labels: FlashcardLabels;
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
  bookmarks?: Record<string, boolean>;
  onRateCard: (questionId: string, box: LeitnerBox) => void;
  onToggleBookmark?: (questionId: string) => void;
  sidebarTopSlot?: ReactNode;
}

const EMPTY_BOOKMARKS: Record<string, boolean> = {};

export function FlashcardDeck({
  cards,
  locale,
  labels,
  learned,
  leitnerBoxes,
  bookmarks = EMPTY_BOOKMARKS,
  onRateCard,
  onToggleBookmark,
  sidebarTopSlot,
}: FlashcardDeckProps) {
  const {
    filters,
    hasActiveFilters,
    totalSavedCount,
    queue,
    activeDeckCards,
    pointer,
    isFlipped,
    navDirection,
    knownCount,
    learningCount,
    currentCard,
    isComplete,
    canGoPrev,
    canGoNext,
    trackOptions,
    categoryOptions,
    missedCards,
    pct,
    flip,
    goPrev,
    goNext,
    handleFilterChange,
    resetFilters,
    handleRate,
    reviewMissed,
    restart,
  } = useFlashcardSession({ cards, learned, leitnerBoxes, bookmarks, onRateCard });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-5">
        <FlashcardFilters
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          totalSavedCount={totalSavedCount}
          trackOptions={trackOptions}
          categoryOptions={categoryOptions}
          labels={labels}
          onChange={handleFilterChange}
          onReset={resetFilters}
        />

        {queue.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 p-8 text-center text-sm text-muted-foreground">
            <p>{labels.emptyDeck}</p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                {labels.resetFilters}
              </Button>
            ) : null}
          </Card>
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
            <div className="mb-3 space-y-2">
              <div className="flex items-center justify-between font-mono text-[0.72rem] text-muted-foreground">
                <span>
                  {labels.progressLabel} {pointer + 1} / {queue.length}
                </span>
                <span className="text-foreground">{pct}%</span>
              </div>
              <Progress
                value={pct}
                aria-label={`${labels.progressLabel} ${pointer + 1} / ${queue.length}`}
              />
            </div>

            <FlipCard
              key={`${currentCard.id}-${pointer}`}
              card={currentCard}
              box={leitnerBoxes[currentCard.id] ?? LEITNER_MIN_BOX}
              isFlipped={isFlipped}
              isBookmarked={bookmarks[currentCard.id] === true}
              navDirection={navDirection}
              locale={locale}
              labels={labels}
              onFlip={flip}
              onToggleBookmark={
                onToggleBookmark ? () => onToggleBookmark(currentCard.id) : undefined
              }
            />

            <RatingBar
              isFlipped={isFlipped}
              canGoPrev={canGoPrev}
              canGoNext={canGoNext}
              labels={labels}
              onFlip={flip}
              onPrev={goPrev}
              onNext={goNext}
              onRate={handleRate}
            />
          </div>
        ) : null}
      </div>

      <FlashcardStatsSidebar
        locale={locale}
        activeDeckCards={activeDeckCards}
        leitnerBoxes={leitnerBoxes}
        knownCount={knownCount}
        learningCount={learningCount}
        pointer={pointer}
        totalSavedCount={totalSavedCount}
        savedOnlyActive={filters.savedOnly}
        onToggleSavedOnly={() => handleFilterChange({ ...filters, savedOnly: !filters.savedOnly })}
        labels={labels}
        onRestart={restart}
        topSlot={sidebarTopSlot}
      />
    </div>
  );
}
