'use client';

import { useCallback, useMemo, useState } from 'react';
import type { LeitnerBox } from '@/types/progress';
import {
  applyFlashcardRating,
  buildWeightedDeck,
  filterFlashcards,
  LEITNER_MIN_BOX,
} from '../engine/leitner';
import type { FlashcardFilterState, FlashcardItem, RatingChoice } from '../types/flashcards';
import { useFlashcardKeyboard } from './useFlashcardKeyboard';

const DEFAULT_FILTERS: FlashcardFilterState = {
  track: 'all',
  category: 'all',
  level: 'all',
  unlearnedOnly: false,
};

interface UseFlashcardSessionOptions {
  cards: FlashcardItem[];
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
  onRateCard: (questionId: string, box: LeitnerBox) => void;
}

export function useFlashcardSession({
  cards,
  learned,
  leitnerBoxes,
  onRateCard,
}: UseFlashcardSessionOptions) {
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

  const flip = useCallback(() => setIsFlipped((prev) => !prev), []);

  useFlashcardKeyboard({
    enabled: Boolean(currentCard),
    isFlipped,
    onFlip: flip,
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

  return {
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
    reviewMissed: () => resetDeck(missedCards),
    restart: () => resetDeck(filterFlashcards(cards, filters, learned)),
  };
}
