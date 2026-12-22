import Link from 'next/link';
import type { Locale } from '@/config/locales';
import { getDictionary } from '@/lib/i18n';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  locale: Locale;
}

export function SiteHeader({ locale }: SiteHeaderProps) {
  const dict = getDictionary(locale);

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-[-0.02em] text-[var(--ink)]"
        >
          <span>{dict.brand}</span>
          <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[0.65rem] font-medium text-[var(--muted)]">
            Q&amp;A
          </span>
        </Link>
        <nav className="flex items-center gap-2" aria-label="Primary">
          <div
            className="flex overflow-hidden rounded-md border border-[var(--border-strong)]"
            role="group"
            aria-label={dict.localeSwitcher.label}
          >
            <Link
              href="/en"
              aria-current={locale === 'en' ? 'page' : undefined}
              className={`px-2.5 py-1 font-mono text-[0.72rem] font-medium transition-colors ${
                locale === 'en'
                  ? 'bg-[var(--btn-active-bg)] text-[var(--btn-active-ink)]'
                  : 'text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
              }`}
            >
              EN
            </Link>
            <Link
              href="/ar"
              aria-current={locale === 'ar' ? 'page' : undefined}
              className={`px-2.5 py-1 font-mono text-[0.72rem] font-medium transition-colors ${
                locale === 'ar'
                  ? 'bg-[var(--btn-active-bg)] text-[var(--btn-active-ink)]'
                  : 'text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
              }`}
            >
              AR
            </Link>
          </div>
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
