'use client';

import { Progress } from '@/components/ui/progress';
import { useProgress } from '../hooks/useProgress';

interface ProgressBarProps {
  questionIds: string[];
  completedLabel: string;
}

export function ProgressBar({ questionIds, completedLabel }: ProgressBarProps) {
  const { learned } = useProgress();
  const total = questionIds.length;
  if (total === 0) return null;

  let done = 0;
  for (const id of questionIds) {
    if (learned[id] === true) done += 1;
  }
  const pct = Math.round((done / total) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 font-mono text-[0.7rem] text-muted-foreground">
        <span>
          <span dir="ltr">
            {done} / {total}
          </span>{' '}
          {completedLabel}
        </span>
        <span dir="ltr" className="text-foreground">
          {pct}%
        </span>
      </div>
      <Progress value={pct} aria-label={`${done} of ${total} ${completedLabel}`} />
    </div>
  );
}
