import { Badge } from '@/components/ui/badge';
import type { DifficultyLevel } from '@/types/content';

interface LevelBadgeProps {
  level: DifficultyLevel;
  label: string;
}

const LEVEL_VARIANT: Record<DifficultyLevel, 'outline' | 'secondary' | 'brand'> = {
  junior: 'outline',
  mid: 'secondary',
  senior: 'brand',
};

const LEVEL_CLASS: Record<DifficultyLevel, string> = {
  junior: 'font-mono text-[0.65rem] uppercase text-muted-foreground',
  mid: 'border-border font-mono text-[0.65rem] uppercase text-foreground',
  senior: 'font-mono text-[0.65rem] uppercase',
};

export function LevelBadge({ level, label }: LevelBadgeProps) {
  return (
    <Badge variant={LEVEL_VARIANT[level]} className={LEVEL_CLASS[level]}>
      {label}
    </Badge>
  );
}
