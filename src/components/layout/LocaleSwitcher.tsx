'use client';

import { usePathname } from 'next/navigation';
import type { Locale } from '@/config/locales';

interface LocaleSwitcherProps {
  locale: Locale;
  label: string;
}

function buildLocaleHref(pathname: string, targetLocale: Locale): string {
  if (/^\/(?:en|ar)(?:\/|$)/.test(pathname)) {
    return pathname.replace(/^\/(?:en|ar)(?=\/|$)/, `/${targetLocale}`);
  }
  return `/${targetLocale}`;
}

export function LocaleSwitcher({ locale, label }: LocaleSwitcherProps) {
  const pathname = usePathname() ?? `/${locale}`;
  const enHref = buildLocaleHref(pathname, 'en');
  const arHref = buildLocaleHref(pathname, 'ar');

  return (
    <div
      className="flex overflow-hidden rounded-md border border-(--border-strong)"
      role="group"
      aria-label={label}
    >
      {/* Native <a> intentionally forces full document load across [locale] root layouts for server-rendered lang/dir */}
      <a
        href={enHref}
        aria-current={locale === 'en' ? 'page' : undefined}
        className={`px-2.5 py-1 font-mono text-[0.72rem] font-medium transition-colors ${
          locale === 'en'
            ? 'bg-(--btn-active-bg) text-(--btn-active-ink)'
            : 'text-(--muted) hover:bg-(--surface-hover) hover:text-(--ink)'
        }`}
      >
        EN
      </a>
      <a
        href={arHref}
        aria-current={locale === 'ar' ? 'page' : undefined}
        className={`px-2.5 py-1 font-mono text-[0.72rem] font-medium transition-colors ${
          locale === 'ar'
            ? 'bg-(--btn-active-bg) text-(--btn-active-ink)'
            : 'text-(--muted) hover:bg-(--surface-hover) hover:text-(--ink)'
        }`}
      >
        AR
      </a>
    </div>
  );
}
