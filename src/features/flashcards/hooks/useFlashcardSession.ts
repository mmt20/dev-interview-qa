'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import type { LeitnerBox } from '@/types/progress';
import {
  applyFlashcardRating,
  buildWeightedDeck,
  computeDeckBreakdown,
  filterFlashcards,
  LEITNER_MIN_BOX,
} from '../engine/leitner';
import type {
  CardNavDirection,
  FlashcardFilterState,
  FlashcardItem,
  RatingChoice,
} from '../types/flashcards';
import { useFlashcardKeyboard } from './useFlashcardKeyboard';

const DEFAULT_FILTERS: FlashcardFilterState = {
  track: 'all',
  category: 'all',
  level: 'all',
  unlearnedOnly: false,
  savedOnly: false,
};

function subscribeToLocationSearch(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function getClientSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}

function getServerSearch(): string {
  return '';
}

function toFilterKey(filters: FlashcardFilterState): string {
  return `${filters.track}|${filters.category}|${filters.level}|${filters.unlearnedOnly}|${filters.savedOnly}`;
}

function parseInitialFilters(search: string, cards: FlashcardItem[]): FlashcardFilterState {
  if (!search) return DEFAULT_FILTERS;
  const params = new URLSearchParams(search);
  const rawTrack = params.get('track');
  const rawCategory = params.get('category');
  const rawSaved = params.get('saved');

  const validTrack = rawTrack && cards.some((card) => card.track === rawTrack) ? rawTrack : 'all';
  const validCategory =
    rawCategory &&
    cards.some(
      (card) =>
        card.category === rawCategory && (validTrack === 'all' || card.track === validTrack),
    )
      ? rawCategory
      : 'all';

  return {
    track: validTrack,
    category: validCategory,
    level: 'all',
    unlearnedOnly: false,
    savedOnly: rawSaved === '1' || rawSaved === 'true',
  };
}

interface SessionState {
  key: string;
  queue: FlashcardItem[];
  pointer: number;
  isFlipped: boolean;
  knownCount: number;
  learningCount: number;
  missedIds: string[];
  navDirection: CardNavDirection;
}

const EMPTY_BOOKMARKS: Record<string, boolean> = {};

interface UseFlashcardSessionOptions {
  cards: FlashcardItem[];
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
  bookmarks?: Record<string, boolean>;
  onRateCard: (questionId: string, box: LeitnerBox) => void;
}

export function useFlashcardSession({
  cards,
  learned,
  leitnerBoxes,
  bookmarks = EMPTY_BOOKMARKS,
  onRateCard,
}: UseFlashcardSessionOptions) {
  const urlSearch = useSyncExternalStore(
    subscribeToLocationSearch,
    getClientSearch,
    getServerSearch,
  );
  const urlInitialFilters = useMemo(
    () => parseInitialFilters(urlSearch, cards),
    [cards, urlSearch],
  );
  const [userFilters, setUserFilters] = useState<FlashcardFilterState | null>(null);
  const filters = userFilters ?? urlInitialFilters;
  const filterKey = toFilterKey(filters);

  const defaultQueue = useMemo(
    () => filterFlashcards(cards, filters, learned, bookmarks),
    [bookmarks, cards, filters, learned],
  );

  const [sessionState, setSessionState] = useState<SessionState | null>(null);

  const activeSession = useMemo<SessionState>(
    () =>
      sessionState && sessionState.key === filterKey
        ? sessionState
        : {
            key: filterKey,
            queue: defaultQueue,
            pointer: 0,
            isFlipped: false,
            knownCount: 0,
            learningCount: 0,
            missedIds: [],
            navDirection: 'none',
          },
    [defaultQueue, filterKey, sessionState],
  );

  const { queue, pointer, isFlipped, knownCount, learningCount, missedIds, navDirection } =
    activeSession;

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
    (source: FlashcardItem[], targetKey: string) => {
      setSessionState({
        key: targetKey,
        queue: buildWeightedDeck(source, leitnerBoxes),
        pointer: 0,
        isFlipped: false,
        knownCount: 0,
        learningCount: 0,
        missedIds: [],
        navDirection: 'none',
      });
    },
    [leitnerBoxes],
  );

  const handleFilterChange = useCallback(
    (next: FlashcardFilterState) => {
      setUserFilters(next);
      resetDeck(filterFlashcards(cards, next, learned, bookmarks), toFilterKey(next));
    },
    [bookmarks, cards, learned, resetDeck],
  );

  const currentCard = queue[pointer];
  const isComplete = queue.length > 0 && pointer >= queue.length;

  const handleRate = useCallback(
    (rating: RatingChoice) => {
      if (!currentCard) return;
      const box = leitnerBoxes[currentCard.id] ?? LEITNER_MIN_BOX;
      const transition = applyFlashcardRating(queue, pointer, box, rating, missedIds);
      onRateCard(currentCard.id, transition.nextBox);
      setSessionState({
        key: filterKey,
        queue: transition.nextQueue,
        pointer: transition.nextPointer,
        missedIds: transition.nextMissed,
        isFlipped: false,
        knownCount: rating === 'know' ? knownCount + 1 : knownCount,
        learningCount: rating === 'know' ? learningCount : learningCount + 1,
        navDirection: 'next',
      });
    },
    [
      currentCard,
      filterKey,
      knownCount,
      learningCount,
      leitnerBoxes,
      missedIds,
      onRateCard,
      pointer,
      queue,
    ],
  );

  const flip = useCallback(() => {
    setSessionState((prev) => {
      const base = prev && prev.key === filterKey ? prev : activeSession;
      return { ...base, isFlipped: !base.isFlipped };
    });
  }, [activeSession, filterKey]);

  const goPrev = useCallback(() => {
    setSessionState((prev) => {
      const base = prev && prev.key === filterKey ? prev : activeSession;
      return {
        ...base,
        pointer: Math.max(0, base.pointer - 1),
        isFlipped: false,
        navDirection: 'prev',
      };
    });
  }, [activeSession, filterKey]);

  const goNext = useCallback(() => {
    setSessionState((prev) => {
      const base = prev && prev.key === filterKey ? prev : activeSession;
      return {
        ...base,
        pointer: Math.min(Math.max(0, base.queue.length - 1), base.pointer + 1),
        isFlipped: false,
        navDirection: 'next',
      };
    });
  }, [activeSession, filterKey]);

  useFlashcardKeyboard({
    enabled: Boolean(currentCard),
    isFlipped,
    onFlip: flip,
    onPrev: goPrev,
    onNext: goNext,
    onRate: handleRate,
  });

  const cardsById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const missedCards = useMemo(
    () => missedIds.map((id) => cardsById.get(id)).filter((c): c is FlashcardItem => Boolean(c)),
    [cardsById, missedIds],
  );

  const hasActiveFilters =
    filters.track !== 'all' ||
    filters.category !== 'all' ||
    filters.level !== 'all' ||
    filters.unlearnedOnly ||
    filters.savedOnly;

  const totalSavedCount = useMemo(
    () => cards.filter((c) => bookmarks[c.id] === true).length,
    [bookmarks, cards],
  );

  const activeDeckCards = useMemo(() => {
    const seen = new Set<string>();
    const unique: FlashcardItem[] = [];
    for (const c of queue) {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        unique.push(c);
      }
    }
    return unique;
  }, [queue]);

  const deckBreakdown = useMemo(
    () => computeDeckBreakdown(activeDeckCards, leitnerBoxes),
    [activeDeckCards, leitnerBoxes],
  );

  const pct = queue.length > 0 ? Math.min(100, Math.round((pointer / queue.length) * 100)) : 0;

  const resetFilters = useCallback(() => handleFilterChange(DEFAULT_FILTERS), [handleFilterChange]);
  const reviewMissed = useCallback(
    () => resetDeck(missedCards, filterKey),
    [filterKey, missedCards, resetDeck],
  );
  const restart = useCallback(
    () => resetDeck(filterFlashcards(cards, filters, learned, bookmarks), filterKey),
    [bookmarks, cards, filterKey, filters, learned, resetDeck],
  );

  return {
    filters,
    hasActiveFilters,
    totalSavedCount,
    queue,
    activeDeckCards,
    deckBreakdown,
    pointer,
    isFlipped,
    navDirection,
    knownCount,
    learningCount,
    currentCard,
    isComplete,
    canGoPrev: pointer > 0,
    canGoNext: pointer < queue.length - 1,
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
  };
}
