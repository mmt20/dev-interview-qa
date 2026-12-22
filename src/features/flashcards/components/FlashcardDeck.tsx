'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Locale } from '@/config/locales';
import type { LeitnerBox } from '@/types/progress';
import {
  applyFlashcardRating,
  buildWeightedDeck,
  filterFlashcards,
  LEITNER_MIN_BOX,
} from '../engine/leitner';
import { useFlashcardKeyboard } from '../hooks/useFlashcardKeyboard';
import type {
  FlashcardFilterState,
  FlashcardItem,
  FlashcardLabels,
  RatingChoice,
} from '../types/flashcards';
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

const DEFAULT_FILTERS: FlashcardFilterState = {
  track: 'all',
  category: 'all',
  level: 'all',
  unlearnedOnly: false,
};

export function FlashcardDeck({
  cards,
  locale,
  labels,
  learned,
  leitnerBoxes,
  onRateCard,
}: FlashcardDeckProps) {
  const [filters, setFilters] = useState<FlashcardFilterState>(DEFAULT_FILTERS);
  const [queue, setQueue] = useState<FlashcardItem[]>(() => cards);
  const [pointer, setPointer] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [learningCount, setLearningCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  const trackOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of cards) map.set(c.track, c.trackTitle);
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [cards]);

  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of cards) {
      if (filters.track === 'all' || c.track === filters.track) {
        map.set(c.category, c.categoryTitle);
      }
    }
    return [...map.entries()].map(([value, label]) => ({ value, label }));
  }, [cards, filters.track]);

  const resetDeck = useCallback(
    (source: FlashcardItem[]) => {
      setQueue(buildWeightedDeck(source, leitnerBoxes));
      setPointer(0);
      setIsFlipped(false);
      setKnownCount(0);
      setLearningCount(0);
      setMissedIds([]);
    },
    [leitnerBoxes],
  );

  const handleFilterChange = useCallback(
    (next: FlashcardFilterState) => {
      setFilters(next);
      resetDeck(filterFlashcards(cards, next, learned));
    },
    [cards, learned, resetDeck],
  );

  const currentCard = queue[pointer];
  const isComplete = queue.length > 0 && pointer >= queue.length;

  const handleRate = useCallback(
    (rating: RatingChoice) => {
      if (!currentCard) return;
      const box = leitnerBoxes[currentCard.id] ?? LEITNER_MIN_BOX;
      const transition = applyFlashcardRating(queue, pointer, box, rating, missedIds);
      onRateCard(currentCard.id, transition.nextBox);
      setQueue(transition.nextQueue);
      setPointer(transition.nextPointer);
      setMissedIds(transition.nextMissed);
      setIsFlipped(false);
      if (rating === 'know') setKnownCount((c) => c + 1);
      else setLearningCount((c) => c + 1);
    },
    [currentCard, leitnerBoxes, missedIds, onRateCard, pointer, queue],
  );

  useFlashcardKeyboard({
    enabled: Boolean(currentCard),
    isFlipped,
    onFlip: () => setIsFlipped((prev) => !prev),
    onPrev: () => {
      setPointer((p) => Math.max(0, p - 1));
      setIsFlipped(false);
    },
    onNext: () => {
      setPointer((p) => Math.min(Math.max(0, queue.length - 1), p + 1));
      setIsFlipped(false);
    },
    onRate: handleRate,
  });

  const missedCards = useMemo(
    () =>
      missedIds
        .map((id) => cards.find((c) => c.id === id))
        .filter((c): c is FlashcardItem => Boolean(c)),
    [cards, missedIds],
  );

  const pct = queue.length > 0 ? Math.min(100, Math.round((pointer / queue.length) * 100)) : 0;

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
        <div className="rounded-lg border border-(--border) bg-(--surface) p-8 text-center text-sm text-(--muted)">
          {labels.emptyDeck}
        </div>
      ) : isComplete ? (
        <SessionSummary
          knownCount={knownCount}
          learningCount={learningCount}
          missedCards={missedCards}
          labels={labels}
          onReviewMissed={() => resetDeck(missedCards)}
          onRestart={() => resetDeck(filterFlashcards(cards, filters, learned))}
        />
      ) : currentCard ? (
        <div>
          <div className="mb-3 flex items-center justify-between font-mono text-[0.72rem] text-(--muted)">
            <span>
              {labels.progressLabel} {pointer + 1} / {queue.length}
            </span>
            <span>{pct}%</span>
          </div>
          <div className="mb-5 h-0.5 w-full overflow-hidden bg-(--border)">
            <div
              className="h-full bg-(--ink) transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <FlipCard
            card={currentCard}
            box={leitnerBoxes[currentCard.id] ?? LEITNER_MIN_BOX}
            isFlipped={isFlipped}
            locale={locale}
            labels={labels}
            onFlip={() => setIsFlipped((prev) => !prev)}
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
