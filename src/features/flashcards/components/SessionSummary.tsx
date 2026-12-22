'use client';

import type { FlashcardItem, FlashcardLabels } from '../types/flashcards';

interface SessionSummaryProps {
  knownCount: number;
  learningCount: number;
  missedCards: FlashcardItem[];
  labels: FlashcardLabels;
  onReviewMissed: () => void;
  onRestart: () => void;
}

export function SessionSummary({
  knownCount,
  learningCount,
  missedCards,
  labels,
  onReviewMissed,
  onRestart,
}: SessionSummaryProps) {
  return (
    <div className="rounded-xl border border-(--border-strong) bg-(--surface) p-8 text-center">
      <h2 className="text-xl font-semibold text-(--ink)">{labels.sessionComplete}</h2>
      <div className="mt-4 flex justify-center gap-8 font-mono text-sm">
        <div>
          <p className="text-2xl font-semibold text-(--accent)">{knownCount}</p>
          <p className="text-xs text-(--muted)">{labels.knownCount}</p>
        </div>
        <div>
          <p className="text-2xl font-semibold text-(--ink)">{learningCount}</p>
          <p className="text-xs text-(--muted)">{labels.learningCount}</p>
        </div>
      </div>

      {missedCards.length > 0 ? (
        <ul className="mx-auto mt-6 max-w-md space-y-1.5 text-start text-xs text-(--ink-secondary)">
          {missedCards.map((card) => (
            <li key={card.id} className="rounded-md border border-(--border) bg-(--bg) px-3 py-2">
              {card.title}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {missedCards.length > 0 ? (
          <button
            type="button"
            onClick={onReviewMissed}
            className="cursor-pointer rounded-md bg-(--btn-active-bg) px-4 py-2 text-xs font-medium text-(--btn-active-ink) hover:opacity-90"
          >
            {labels.reviewMissed} ({missedCards.length})
          </button>
        ) : null}
        <button
          type="button"
          onClick={onRestart}
          className="cursor-pointer rounded-md border border-(--border-strong) px-4 py-2 text-xs font-medium text-(--ink) hover:bg-(--surface-hover)"
        >
          {labels.restart}
        </button>
      </div>
    </div>
  );
}
