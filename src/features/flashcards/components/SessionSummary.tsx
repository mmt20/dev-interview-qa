'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
    <Card className="p-8 text-center">
      <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
        {labels.sessionComplete}
      </h2>
      <div className="mt-5 flex justify-center gap-10 font-mono text-sm">
        <div>
          <p className="text-3xl font-semibold text-brand">{knownCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">{labels.knownCount}</p>
        </div>
        <div>
          <p className="text-3xl font-semibold text-foreground">{learningCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">{labels.learningCount}</p>
        </div>
      </div>

      {missedCards.length > 0 ? (
        <ul className="mx-auto mt-6 max-w-md divide-y divide-border overflow-hidden rounded-md border border-border bg-background text-start text-xs text-(--ink-secondary)">
          {missedCards.map((card) => (
            <li key={card.id} className="px-3.5 py-2.5">
              {card.title}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {missedCards.length > 0 ? (
          <Button variant="default" onClick={onReviewMissed}>
            {labels.reviewMissed} ({missedCards.length})
          </Button>
        ) : null}
        <Button variant="outline" onClick={onRestart}>
          {labels.restart}
        </Button>
      </div>
    </Card>
  );
}
