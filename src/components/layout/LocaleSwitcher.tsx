'use client';

import { Check, Languages } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            className="text-muted-foreground hover:text-foreground"
          >
            <Languages className="size-4" aria-hidden="true" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-24">
        {/* Native <a> intentionally forces full document load across [locale] root layouts for server-rendered lang/dir */}
        <DropdownMenuItem
          render={
            <a
              href={enHref}
              aria-current={locale === 'en' ? 'page' : undefined}
              className="flex w-full cursor-pointer items-center justify-between gap-3 font-mono text-xs font-medium"
            />
          }
        >
          <span>EN</span>
          {locale === 'en' ? <Check className="size-3.5 text-brand" aria-hidden="true" /> : null}
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a
              href={arHref}
              aria-current={locale === 'ar' ? 'page' : undefined}
              className="flex w-full cursor-pointer items-center justify-between gap-3 font-mono text-xs font-medium"
            />
          }
        >
          <span>AR</span>
          {locale === 'ar' ? <Check className="size-3.5 text-brand" aria-hidden="true" /> : null}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
