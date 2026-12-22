'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/config/locales';

interface HeaderNavLinksProps {
  locale: Locale;
  ariaLabel?: string;
  labels: {
    frontend: string;
    backend: string;
    devops: string;
  };
  currentPathname?: string;
}

export function HeaderNavLinks({
  locale,
  ariaLabel = 'Primary',
  labels,
  currentPathname,
}: HeaderNavLinksProps) {
  const routerPathname = usePathname() ?? '';
  const pathname = currentPathname ?? routerPathname;

  const links = [
    { href: `/${locale}/frontend`, label: labels.frontend },
    { href: `/${locale}/backend`, label: labels.backend },
    { href: `/${locale}/devops`, label: labels.devops },
  ];

  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label={ariaLabel}>
      {links.map(({ href, label }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={`rounded-md px-2 py-1.5 text-xs transition-colors lg:px-2.5 ${
              isActive
                ? 'bg-secondary font-medium text-foreground'
                : 'font-normal text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
