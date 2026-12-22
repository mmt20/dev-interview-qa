'use client';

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
    <button
      type="button"
      onClick={() => toggleLearned(questionId)}
      aria-pressed={isLearned}
      className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
        isLearned
          ? 'border-(--accent) bg-(--accent-soft) text-(--accent)'
          : 'border-(--border-strong) bg-transparent text-(--ink) hover:bg-(--surface-hover)'
      }`}
    >
      {isLearned ? `✓ ${learnedLabel}` : markLabel}
    </button>
  );
}
