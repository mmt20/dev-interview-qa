import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@/config/locales';
import { getDictionary } from '@/lib/i18n';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  locale: Locale;
  searchSlot?: ReactNode;
}

export function SiteHeader({ locale, searchSlot }: SiteHeaderProps) {
  const dict = getDictionary(locale);

  return (
    <header className="sticky top-0 z-20 border-b border-(--border-subtle) bg-(--bg)/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-[-0.02em] text-(--ink)"
        >
          <span>{dict.brand}</span>
          <span className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] font-medium text-(--muted)">
            Q&amp;A
          </span>
        </Link>
        <nav className="flex items-center gap-3" aria-label="Primary">
          <div className="hidden items-center gap-1 sm:flex">
            <Link
              href={`/${locale}/frontend`}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-(--muted) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
            >
              {dict.nav.frontend}
            </Link>
            <Link
              href={`/${locale}/backend`}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-(--muted) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
            >
              {dict.nav.backend}
            </Link>
            <Link
              href={`/${locale}/devops`}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-(--muted) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
            >
              {dict.nav.devops}
            </Link>
            <Link
              href={`/${locale}/flashcards`}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-(--muted) transition-colors hover:bg-(--surface-hover) hover:text-(--ink)"
            >
              {dict.nav.flashcards}
            </Link>
          </div>
          {searchSlot}
          <LocaleSwitcher locale={locale} label={dict.localeSwitcher.label} />
          <ThemeToggle
            label={dict.theme.toggleLabel}
            lightLabel={dict.theme.light}
            darkLabel={dict.theme.dark}
          />
        </nav>
      </div>
    </header>
  );
}
