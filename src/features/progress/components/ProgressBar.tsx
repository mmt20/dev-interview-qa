'use client';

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
      <div className="flex items-center justify-between gap-2 font-mono text-[0.72rem] text-(--muted)">
        <span>
          {done} / {total} {completedLabel}
        </span>
        <span>{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${done} of ${total} ${completedLabel}`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-(--border)"
      >
        <div
          className="h-full bg-(--accent) transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
