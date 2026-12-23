import type { LeitnerBox } from '@/types/progress';
import type { FlashcardFilterState, FlashcardItem, RatingChoice } from '../types/flashcards';

export const LEITNER_MIN_BOX: LeitnerBox = 0;
export const LEITNER_MASTERED_BOX: LeitnerBox = 3;
export const REINSERT_OFFSET = 4;

export function filterFlashcards(
  cards: FlashcardItem[],
  filters: FlashcardFilterState,
  learned: Record<string, boolean>,
  bookmarks: Record<string, boolean> = {},
): FlashcardItem[] {
  return cards.filter((card) => {
    if (filters.track !== 'all' && card.track !== filters.track) return false;
    if (filters.category !== 'all' && card.category !== filters.category) return false;
    if (filters.level !== 'all' && card.level !== filters.level) return false;
    if (filters.unlearnedOnly && learned[card.id] === true) return false;
    if (filters.savedOnly && bookmarks[card.id] !== true) return false;
    return true;
  });
}

export function buildWeightedDeck(
  cards: FlashcardItem[],
  boxes: Record<string, LeitnerBox>,
  rng: () => number = Math.random,
): FlashcardItem[] {
  return cards
    .map((card) => ({
      card,
      score: rng() * 2 + (boxes[card.id] ?? LEITNER_MIN_BOX),
    }))
    .sort((a, b) => a.score - b.score)
    .map((entry) => entry.card);
}

export interface RatingTransition {
  nextBox: LeitnerBox;
  nextLearned: boolean;
  nextQueue: FlashcardItem[];
  nextPointer: number;
  nextMissed: string[];
}

export function applyFlashcardRating(
  queue: FlashcardItem[],
  pointer: number,
  currentBox: LeitnerBox,
  rating: RatingChoice,
  missed: string[],
): RatingTransition {
  const card = queue[pointer];
  if (!card) {
    return {
      nextBox: currentBox,
      nextLearned: currentBox === LEITNER_MASTERED_BOX,
      nextQueue: queue,
      nextPointer: pointer,
      nextMissed: missed,
    };
  }

  if (rating === 'know') {
    const nextBox = Math.min(currentBox + 1, LEITNER_MASTERED_BOX) as LeitnerBox;
    return {
      nextBox,
      nextLearned: nextBox === LEITNER_MASTERED_BOX,
      nextQueue: queue,
      nextPointer: pointer + 1,
      nextMissed: missed,
    };
  }

  const nextQueue = [...queue];
  const insertAt = Math.min(pointer + REINSERT_OFFSET, nextQueue.length);
  nextQueue.splice(insertAt, 0, card);
  const nextMissed = missed.includes(card.id) ? missed : [...missed, card.id];

  return {
    nextBox: LEITNER_MIN_BOX,
    nextLearned: false,
    nextQueue,
    nextPointer: pointer + 1,
    nextMissed,
  };
}

export interface DeckBreakdown {
  total: number;
  newCount: number;
  reviewingCount: number;
  masteredCount: number;
  masteredPct: number;
  reviewingPct: number;
}

export function computeDeckBreakdown(
  cards: FlashcardItem[],
  leitnerBoxes: Record<string, LeitnerBox>,
): DeckBreakdown {
  let newCount = 0;
  let reviewingCount = 0;
  let masteredCount = 0;

  for (const card of cards) {
    const box = leitnerBoxes[card.id] ?? LEITNER_MIN_BOX;
    if (box >= LEITNER_MASTERED_BOX) {
      masteredCount += 1;
    } else if (box > LEITNER_MIN_BOX) {
      reviewingCount += 1;
    } else {
      newCount += 1;
    }
  }

  const total = cards.length;
  return {
    total,
    newCount,
    reviewingCount,
    masteredCount,
    masteredPct: total > 0 ? Math.round((masteredCount / total) * 100) : 0,
    reviewingPct: total > 0 ? Math.round((reviewingCount / total) * 100) : 0,
  };
}
