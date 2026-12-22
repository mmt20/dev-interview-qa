import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface CategoryNavTarget {
  href: string;
  title: string;
  questionCount: number;
}

export interface CategoryTrackFallback {
  href: string;
  title: string;
  label: string;
  categoryCount: number;
  categoriesLabel: string;
}

interface CategoryPrevNextNavProps {
  prev: CategoryNavTarget | null;
  next: CategoryNavTarget | null;
  prevLabel: string;
  nextLabel: string;
  questionsLabel: string;
  ariaLabel: string;
  fallbackTrack?: CategoryTrackFallback;
}

export function CategoryPrevNextNav({
  prev,
  next,
  prevLabel,
  nextLabel,
  questionsLabel,
  ariaLabel,
  fallbackTrack,
}: CategoryPrevNextNavProps) {
  if (!prev && !next && !fallbackTrack) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={prev.href}
          className="group rounded-lg border border-border bg-card p-4 transition-colors hover:border-(--border-strong) hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <ArrowLeft className="size-3 rtl:rotate-180" aria-hidden="true" />
            <span>{prevLabel}</span>
          </span>
          <p className="mt-1 text-sm font-medium text-foreground group-hover:text-brand">
            {prev.title}
          </p>
          <p className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">
            {prev.questionCount} {questionsLabel}
          </p>
        </Link>
      ) : fallbackTrack ? (
        <Link
          href={fallbackTrack.href}
          className="group rounded-lg border border-border bg-card p-4 transition-colors hover:border-(--border-strong) hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <ArrowLeft className="size-3 rtl:rotate-180" aria-hidden="true" />
            <span>{fallbackTrack.label}</span>
          </span>
          <p className="mt-1 text-sm font-medium text-foreground group-hover:text-brand">
            {fallbackTrack.title}
          </p>
          <p className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">
            {fallbackTrack.categoryCount} {fallbackTrack.categoriesLabel}
          </p>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          href={next.href}
          className="group rounded-lg border border-border bg-card p-4 text-end transition-colors hover:border-(--border-strong) hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <span>{nextLabel}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </span>
          <p className="mt-1 text-sm font-medium text-foreground group-hover:text-brand">
            {next.title}
          </p>
          <p className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">
            {next.questionCount} {questionsLabel}
          </p>
        </Link>
      ) : fallbackTrack ? (
        <Link
          href={fallbackTrack.href}
          className="group rounded-lg border border-border bg-card p-4 text-end transition-colors hover:border-(--border-strong) hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <span>{fallbackTrack.label}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </span>
          <p className="mt-1 text-sm font-medium text-foreground group-hover:text-brand">
            {fallbackTrack.title}
          </p>
          <p className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">
            {fallbackTrack.categoryCount} {fallbackTrack.categoriesLabel}
          </p>
        </Link>
      ) : null}
    </nav>
  );
}
