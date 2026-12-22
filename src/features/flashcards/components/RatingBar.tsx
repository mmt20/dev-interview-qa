'use client';

import type { FlashcardLabels, RatingChoice } from '../types/flashcards';

interface RatingBarProps {
  visible: boolean;
  labels: FlashcardLabels;
  onRate: (rating: RatingChoice) => void;
}

export function RatingBar({ visible, labels, onRate }: RatingBarProps) {
  return (
    <div
      className={`mt-4 flex flex-wrap justify-center gap-3 transition-opacity ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={() => onRate('learning')}
        className="cursor-pointer rounded-md border border-(--border-strong) bg-transparent px-4 py-2 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
      >
        [1] {labels.stillLearning}
      </button>
      <button
        type="button"
        onClick={() => onRate('know')}
        className="cursor-pointer rounded-md bg-(--btn-active-bg) px-4 py-2 text-xs font-medium text-(--btn-active-ink) transition-opacity hover:opacity-90"
      >
        [2] {labels.knowIt}
      </button>
    </div>
  );
}
