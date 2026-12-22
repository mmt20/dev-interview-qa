import type { DifficultyLevel } from '@/types/content';

interface LevelBadgeProps {
  level: DifficultyLevel;
  label: string;
}

const LEVEL_STYLES: Record<DifficultyLevel, string> = {
  junior: 'border-(--border) text-(--muted)',
  mid: 'border-(--accent)/40 text-(--accent)',
  senior: 'border-(--border-strong) text-(--ink)',
};

export function LevelBadge({ level, label }: LevelBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.04em] ${LEVEL_STYLES[level]}`}
    >
      {label}
    </span>
  );
}
