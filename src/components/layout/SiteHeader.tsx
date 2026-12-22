import { Terminal } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { GitHubIcon } from '@/components/shared/GitHubIcon';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { GITHUB_CONFIG } from '@/config/github';
import type { Locale } from '@/config/locales';
import { getDictionary } from '@/lib/i18n';
import { LocaleSwitcher } from './LocaleSwitcher';
import { MobileDrawer } from './MobileDrawer';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  locale: Locale;
  searchSlot?: ReactNode;
}

export function SiteHeader({ locale, searchSlot }: SiteHeaderProps) {
  const dict = getDictionary(locale);

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-[-0.025em] text-foreground"
          >
            <span className="inline-flex size-6 items-center justify-center rounded-md border border-border bg-card text-foreground">
              <Terminal className="size-3.5" aria-hidden="true" />
            </span>
            <span className="hidden sm:inline">{dict.brand}</span>
            <Badge variant="outline" className="hidden px-1.5 py-0 text-[0.6rem] lg:inline-flex">
              Q&amp;A
            </Badge>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <Link
              href={`/${locale}/frontend`}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {dict.nav.frontend}
            </Link>
            <Link
              href={`/${locale}/backend`}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {dict.nav.backend}
            </Link>
            <Link
              href={`/${locale}/devops`}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {dict.nav.devops}
            </Link>
            <Link
              href={`/${locale}/flashcards`}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {dict.nav.flashcards}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {searchSlot}
          <div className="flex items-center gap-1">
            <a
              href={GITHUB_CONFIG.repoUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={dict.nav.githubRepo}
              className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            >
              <GitHubIcon className="size-4" />
            </a>
            <LocaleSwitcher locale={locale} label={dict.localeSwitcher.label} />
            <ThemeToggle
              label={dict.theme.toggleLabel}
              lightLabel={dict.theme.light}
              darkLabel={dict.theme.dark}
            />
            <MobileDrawer
              locale={locale}
              brand={dict.brand}
              labels={{
                openMenu: dict.nav.openMenu,
                closeMenu: dict.nav.closeMenu,
                menuLabel: dict.nav.menuLabel,
                frontend: dict.nav.frontend,
                backend: dict.nav.backend,
                devops: dict.nav.devops,
                flashcards: dict.nav.flashcards,
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
