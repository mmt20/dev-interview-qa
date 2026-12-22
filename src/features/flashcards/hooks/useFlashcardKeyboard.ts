'use client';

import { useEffect } from 'react';
import type { RatingChoice } from '../types/flashcards';

interface UseFlashcardKeyboardOptions {
  enabled: boolean;
  isFlipped: boolean;
  onFlip: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRate: (rating: RatingChoice) => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function useFlashcardKeyboard({
  enabled,
  isFlipped,
  onFlip,
  onPrev,
  onNext,
  onRate,
}: UseFlashcardKeyboardOptions): void {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === ' ') {
        event.preventDefault();
        onFlip();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      } else if (event.key === '1' && isFlipped) {
        event.preventDefault();
        onRate('learning');
      } else if (event.key === '2' && isFlipped) {
        event.preventDefault();
        onRate('know');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, isFlipped, onFlip, onPrev, onNext, onRate]);
}
