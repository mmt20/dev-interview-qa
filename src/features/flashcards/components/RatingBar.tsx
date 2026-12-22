'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import type { FlashcardLabels, RatingChoice } from '../types/flashcards';

interface RatingBarProps {
  isFlipped: boolean;
  canGoPrev: boolean;
  canGoNext: boolean;
  labels: FlashcardLabels;
  onFlip: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRate: (rating: RatingChoice) => void;
}

export function RatingBar({
  isFlipped,
  canGoPrev,
  canGoNext,
  labels,
  onFlip,
  onPrev,
  onNext,
  onRate,
}: RatingBarProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <Button
        type="button"
        variant="outline"
        size="default"
        disabled={!canGoPrev}
        onClick={onPrev}
        aria-label={labels.previousCard}
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        <span className="hidden sm:inline">{labels.previousCard}</span>
      </Button>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {!isFlipped ? (
          <Button type="button" variant="default" size="lg" onClick={onFlip}>
            <span>{labels.showAnswer}</span>
            <Kbd className="bg-primary-foreground/15 text-primary-foreground">Space</Kbd>
          </Button>
        ) : (
          <>
            <Button type="button" variant="outline" size="lg" onClick={() => onRate('learning')}>
              <Kbd>1</Kbd>
              <span>{labels.stillLearning}</span>
            </Button>
            <Button type="button" variant="default" size="lg" onClick={() => onRate('know')}>
              <Kbd className="bg-primary-foreground/15 text-primary-foreground">2</Kbd>
              <span>{labels.knowIt}</span>
            </Button>
          </>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="default"
        disabled={!canGoNext}
        onClick={onNext}
        aria-label={labels.nextCard}
      >
        <span className="hidden sm:inline">{labels.nextCard}</span>
        <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
      </Button>
    </div>
  );
}
