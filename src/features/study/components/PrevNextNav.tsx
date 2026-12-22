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
      className="mt-10 grid gap-3 border-t border-(--border) pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`/${locale}/${prev.track}/${prev.category}/${prev.slug}`}
          className="rounded-lg border border-(--border) bg-(--surface) p-4 transition-colors hover:border-(--border-strong)"
        >
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-(--muted)">
            {prevLabel}
          </span>
          <p className="mt-1 text-sm font-medium text-(--ink)">{prev.title}</p>
        </Link>
      ) : (
        <div />
      )}
      {next ? (
        <Link
          href={`/${locale}/${next.track}/${next.category}/${next.slug}`}
          className="rounded-lg border border-(--border) bg-(--surface) p-4 text-end transition-colors hover:border-(--border-strong)"
        >
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-(--muted)">
            {nextLabel}
          </span>
          <p className="mt-1 text-sm font-medium text-(--ink)">{next.title}</p>
        </Link>
      ) : null}
    </nav>
  );
}
