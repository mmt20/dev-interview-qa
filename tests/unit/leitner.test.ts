import { describe, expect, it } from 'vitest';
import {
  applyFlashcardRating,
  buildWeightedDeck,
  computeDeckBreakdown,
  filterFlashcards,
  REINSERT_OFFSET,
} from '@/features/flashcards/engine/leitner';
import type { FlashcardItem } from '@/features/flashcards/types/flashcards';

function makeCard(id: string, overrides: Partial<FlashcardItem> = {}): FlashcardItem {
  return {
    id,
    track: 'frontend',
    trackTitle: 'Frontend',
    category: 'javascript',
    categoryTitle: 'JavaScript',
    slug: id,
    level: 'mid',
    title: `Card ${id}`,
    summary: `Summary for ${id}`,
    contentLocale: 'en',
    contentDir: 'ltr',
    hasArabicTranslation: true,
    ...overrides,
  };
}

describe('Leitner flashcard engine', () => {
  it('promotes boxes 0 -> 1 -> 2 -> 3 and sets learned only at box 3', () => {
    const c = makeCard('fe-js-closure');
    const r1 = applyFlashcardRating([c], 0, 0, 'know', []);
    expect(r1.nextBox).toBe(1);
    expect(r1.nextLearned).toBe(false);

    const r2 = applyFlashcardRating([c], 0, 1, 'know', []);
    expect(r2.nextBox).toBe(2);
    expect(r2.nextLearned).toBe(false);

    const r3 = applyFlashcardRating([c], 0, 2, 'know', []);
    expect(r3.nextBox).toBe(3);
    expect(r3.nextLearned).toBe(true);

    const r4 = applyFlashcardRating([c], 0, 3, 'know', []);
    expect(r4.nextBox).toBe(3);
    expect(r4.nextLearned).toBe(true);
  });

  it('resets missed cards to box 0, clears learned, and re-inserts at p+4', () => {
    const cards = Array.from({ length: 6 }, (_, i) => makeCard(`fe-js-q${i}`));
    const transition = applyFlashcardRating(cards, 0, 3, 'learning', []);
    expect(transition.nextBox).toBe(0);
    expect(transition.nextLearned).toBe(false);
    expect(transition.nextMissed).toEqual(['fe-js-q0']);
    expect(transition.nextPointer).toBe(1);
    expect(transition.nextQueue).toHaveLength(7);
    expect(transition.nextQueue[REINSERT_OFFSET]?.id).toBe('fe-js-q0');
  });

  it('filters by track, category, level, unlearnedOnly, and savedOnly', () => {
    const cards = [
      makeCard('fe-js-a', { level: 'junior' }),
      makeCard('fe-react-b', { category: 'react', level: 'senior' }),
      makeCard('be-db-c', { track: 'backend', category: 'databases', level: 'mid' }),
    ];
    const learned = { 'fe-js-a': true };
    const bookmarks = { 'fe-js-a': true, 'be-db-c': true };

    expect(
      filterFlashcards(
        cards,
        { track: 'frontend', category: 'all', level: 'all', unlearnedOnly: true, savedOnly: false },
        learned,
        bookmarks,
      ).map((c) => c.id),
    ).toEqual(['fe-react-b']);

    expect(
      filterFlashcards(
        cards,
        { track: 'all', category: 'all', level: 'senior', unlearnedOnly: false, savedOnly: false },
        learned,
        bookmarks,
      ).map((c) => c.id),
    ).toEqual(['fe-react-b']);

    expect(
      filterFlashcards(
        cards,
        { track: 'all', category: 'all', level: 'all', unlearnedOnly: false, savedOnly: true },
        learned,
        bookmarks,
      ).map((c) => c.id),
    ).toEqual(['fe-js-a', 'be-db-c']);
  });

  it('weights lower-box cards earlier using injected RNG', () => {
    const cards = [makeCard('fe-js-mastered'), makeCard('fe-js-new')];
    const deck = buildWeightedDeck(cards, { 'fe-js-mastered': 3, 'fe-js-new': 0 }, () => 0.5);
    expect(deck.map((c) => c.id)).toEqual(['fe-js-new', 'fe-js-mastered']);
  });

  it('computes deck breakdown counts and percentages accurately', () => {
    const cards = [
      makeCard('fe-js-new'),
      makeCard('fe-js-r1'),
      makeCard('fe-js-r2'),
      makeCard('fe-js-m'),
    ];
    expect(
      computeDeckBreakdown(cards, {
        'fe-js-r1': 1,
        'fe-js-r2': 2,
        'fe-js-m': 3,
      }),
    ).toEqual({
      total: 4,
      newCount: 1,
      reviewingCount: 2,
      masteredCount: 1,
      masteredPct: 25,
      reviewingPct: 50,
    });
    expect(computeDeckBreakdown([], {})).toEqual({
      total: 0,
      newCount: 0,
      reviewingCount: 0,
      masteredCount: 0,
      masteredPct: 0,
      reviewingPct: 0,
    });
  });
});
