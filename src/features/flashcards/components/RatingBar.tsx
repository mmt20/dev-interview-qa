'use client';

import { Button } from '@/components/ui/button';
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
      <Button variant="outline" size="default" onClick={() => onRate('learning')}>
        [1] {labels.stillLearning}
      </Button>
      <Button variant="default" size="default" onClick={() => onRate('know')}>
        [2] {labels.knowIt}
      </Button>
    </div>
  );
}
