'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { useProgress } from '../hooks/useProgress';

interface HeaderProgressChipProps {
  href: string;
  label: string;
  questionIds: string[];
  completedLabel: string;
  showLabelAlways?: boolean;
  currentPathname?: string;
  className?: string;
}

const RADIUS = 5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function HeaderProgressChip({
  href,
  label,
  questionIds,
  completedLabel,
  showLabelAlways = false,
  currentPathname,
  className,
}: HeaderProgressChipProps) {
  const routerPathname = usePathname() ?? '';
  const pathname = currentPathname ?? routerPathname;
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  const { learned } = useProgress();
  const total = questionIds.length;
  const completedCount = questionIds.filter((id) => learned[id] === true).length;
  const pct = total > 0 ? Math.min(1, completedCount / total) : 0;
  const dashOffset = CIRCUMFERENCE * (1 - pct);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      aria-label={`${label} — ${completedCount} / ${total} ${completedLabel}`}
      className={cn(
        'inline-flex h-8 shrink-0 items-center gap-2 rounded-lg border px-2.5 text-xs transition-colors',
        isActive
          ? 'border-(--border-strong) bg-secondary text-foreground'
          : 'border-border bg-card/85 text-muted-foreground hover:border-(--border-strong) hover:bg-card hover:text-foreground',
        className,
      )}
    >
      <span className="inline-flex items-center gap-2">
        <svg viewBox="0 0 14 14" className="size-3.5 -rotate-90 shrink-0" aria-hidden="true">
          <circle
            cx="7"
            cy="7"
            r={RADIUS}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.75"
          />
          <circle
            cx="7"
            cy="7"
            r={RADIUS}
            fill="none"
            stroke="var(--brand)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span
          className={
            showLabelAlways
              ? 'inline font-sans text-xs font-medium text-foreground'
              : 'hidden font-sans text-xs font-medium text-foreground lg:inline'
          }
        >
          {label}
        </span>
      </span>

      <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] tabular-nums">
        <span
          className={showLabelAlways ? 'inline opacity-40' : 'hidden opacity-40 lg:inline'}
          aria-hidden="true"
        >
          ·
        </span>
        <span dir="ltr">
          <span className="font-medium text-foreground">{completedCount}</span>
          <span className="opacity-60">/{total}</span>
        </span>
      </span>
    </Link>
  );
}
