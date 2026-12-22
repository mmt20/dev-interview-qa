'use client';

import { Bookmark } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { useProgress } from '../hooks/useProgress';

interface HeaderBookmarkLinkProps {
  href: string;
  label: string;
  questionIds: string[];
  showLabel?: boolean;
  className?: string;
}

export function HeaderBookmarkLink({
  href,
  label,
  questionIds,
  showLabel = false,
  className,
}: HeaderBookmarkLinkProps) {
  const pathname = usePathname() ?? '';
  const isActive = pathname === href || pathname.startsWith(`${href}/`);
  const { bookmarks } = useProgress();

  let count = 0;
  for (const id of questionIds) {
    if (bookmarks[id] === true) count += 1;
  }

  if (showLabel) {
    return (
      <Link
        href={href}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'inline-flex h-9 items-center justify-between gap-2 rounded-lg border px-3 text-xs transition-colors',
          isActive
            ? 'border-(--border-strong) bg-secondary text-foreground'
            : 'border-border bg-card/85 text-muted-foreground hover:border-(--border-strong) hover:bg-card hover:text-foreground',
          className,
        )}
      >
        <span className="inline-flex items-center gap-2 font-medium text-foreground">
          <Bookmark
            className={`size-3.5 ${isActive ? 'fill-current text-brand' : 'text-muted-foreground'}`}
            aria-hidden="true"
          />
          <span>{label}</span>
        </span>
        <span dir="ltr" className="font-mono text-[0.7rem] text-muted-foreground tabular-nums">
          {count}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      aria-label={label}
      className={cn(
        buttonVariants({ variant: isActive ? 'secondary' : 'ghost', size: 'icon' }),
        isActive
          ? 'border border-(--border-strong) bg-secondary text-foreground hover:bg-secondary'
          : 'text-muted-foreground hover:text-foreground',
        className,
      )}
    >
      <Bookmark
        className={`size-4 ${isActive ? 'fill-current text-brand' : ''}`}
        aria-hidden="true"
      />
    </Link>
  );
}
