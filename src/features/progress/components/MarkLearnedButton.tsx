'use client';

import { Check, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProgress } from '../hooks/useProgress';

interface MarkLearnedButtonProps {
  questionId: string;
  markLabel: string;
  learnedLabel: string;
}

export function MarkLearnedButton({ questionId, markLabel, learnedLabel }: MarkLearnedButtonProps) {
  const { learned, toggleLearned } = useProgress();
  const isLearned = learned[questionId] === true;

  return (
    <Button
      variant={isLearned ? 'secondary' : 'outline'}
      size="sm"
      onClick={() => toggleLearned(questionId)}
      aria-pressed={isLearned}
      className={
        isLearned ? 'border border-(--brand)/40 bg-(--brand-soft) text-brand hover:opacity-90' : ''
      }
    >
      {isLearned ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : (
        <Circle className="size-3" aria-hidden="true" />
      )}
      <span>{isLearned ? learnedLabel : markLabel}</span>
    </Button>
  );
}
