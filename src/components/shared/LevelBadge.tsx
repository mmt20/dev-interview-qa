import { Badge } from '@/components/ui/badge';
import type { DifficultyLevel } from '@/types/content';

interface LevelBadgeProps {
  level: DifficultyLevel;
  label: string;
}

const LEVEL_VARIANT: Record<DifficultyLevel, 'outline' | 'brand' | 'secondary'> = {
  junior: 'outline',
  mid: 'brand',
  senior: 'secondary',
};

export function LevelBadge({ level, label }: LevelBadgeProps) {
  return (
    <Badge
      variant={LEVEL_VARIANT[level]}
      className={
        level === 'senior'
          ? 'border-(--border-strong) font-mono text-[0.65rem] uppercase text-foreground'
          : 'font-mono text-[0.65rem] uppercase'
      }
    >
      {label}
    </Badge>
  );
}
