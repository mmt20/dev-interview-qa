import Link from 'next/link';
import type { Locale } from '@/config/locales';
import { getDictionary } from '@/lib/i18n';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  locale: Locale;
}

export function SiteHeader({ locale }: SiteHeaderProps) {
  const dict = getDictionary(locale);
  const nextLocale: Locale = locale === 'en' ? 'ar' : 'en';

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link
          href={`/${locale}`}
          className="text-base font-semibold tracking-tight text-[var(--ink)]"
        >
          {dict.brand}
        </Link>
        <nav className="flex items-center gap-3" aria-label="Primary">
          <Link
            href={`/${nextLocale}`}
            aria-label={dict.localeSwitcher.label}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
          >
            {dict.localeSwitcher.target}
          </Link>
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
