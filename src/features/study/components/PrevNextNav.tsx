import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Locale } from '@/config/locales';

interface NavTarget {
  track: string;
  category: string;
  slug: string;
  title: string;
}

interface PrevNextNavProps {
  locale: Locale;
  prev: NavTarget | null;
  next: NavTarget | null;
  prevLabel: string;
  nextLabel: string;
}

export function PrevNextNav({ locale, prev, next, prevLabel, nextLabel }: PrevNextNavProps) {
  if (!prev && !next) {
    return null;
  }

  return (
    <nav
      aria-label="Question pagination"
      className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`/${locale}/${prev.track}/${prev.category}/${prev.slug}`}
          className="group rounded-lg border border-border bg-card p-4 transition-colors hover:border-(--border-strong) hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <ArrowLeft className="size-3 rtl:rotate-180" aria-hidden="true" />
            <span>{prevLabel}</span>
          </span>
          <p className="mt-1 text-sm font-medium text-foreground group-hover:text-brand">
            {prev.title}
          </p>
        </Link>
      ) : (
        <div />
      )}
      {next ? (
        <Link
          href={`/${locale}/${next.track}/${next.category}/${next.slug}`}
          className="group rounded-lg border border-border bg-card p-4 text-end transition-colors hover:border-(--border-strong) hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <span>{nextLabel}</span>
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden="true" />
          </span>
          <p className="mt-1 text-sm font-medium text-foreground group-hover:text-brand">
            {next.title}
          </p>
        </Link>
      ) : null}
    </nav>
  );
}
