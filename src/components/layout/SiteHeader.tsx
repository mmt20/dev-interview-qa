import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandMark } from '@/components/shared/BrandMark';
import { GitHubIcon } from '@/components/shared/GitHubIcon';
import { buttonVariants } from '@/components/ui/button';
import { GITHUB_CONFIG } from '@/config/github';
import type { Locale } from '@/config/locales';
import { getDictionary } from '@/lib/i18n';
import { HeaderNavLinks } from './HeaderNavLinks';
import { LocaleSwitcher } from './LocaleSwitcher';
import { MobileDrawer } from './MobileDrawer';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  locale: Locale;
  searchSlot?: ReactNode;
  progressSlot?: ReactNode;
  mobileProgressSlot?: ReactNode;
  bookmarkSlot?: ReactNode;
  mobileBookmarkSlot?: ReactNode;
}

export function SiteHeader({
  locale,
  searchSlot,
  progressSlot,
  mobileProgressSlot,
  bookmarkSlot,
  mobileBookmarkSlot,
}: SiteHeaderProps) {
  const dict = getDictionary(locale);

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-border bg-background/85 leading-normal backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-5 lg:gap-3 lg:px-8">
        <div className="flex h-full min-w-0 items-center gap-2 lg:gap-4">
          <Link
            href={`/${locale}`}
            aria-label={dict.brand}
            className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85"
          >
            <BrandMark showBadge compactNameOnMobile />
          </Link>
          <span className="hidden h-4 w-px bg-border md:block" aria-hidden="true" />
          <HeaderNavLinks
            locale={locale}
            ariaLabel={dict.nav.primaryNav}
            labels={{
              frontend: dict.nav.frontend,
              backend: dict.nav.backend,
              devops: dict.nav.devops,
            }}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
          {searchSlot}
          {progressSlot}
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
          <div className="flex items-center gap-0.5 lg:gap-1">
            {bookmarkSlot}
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
              progressSlot={mobileProgressSlot}
              bookmarkSlot={mobileBookmarkSlot}
              labels={{
                openMenu: dict.nav.openMenu,
                closeMenu: dict.nav.closeMenu,
                menuLabel: dict.nav.menuLabel,
                tracksHeading: dict.footer.tracksHeading,
                studyHeading: dict.footer.studyHeading,
                frontend: dict.nav.frontend,
                backend: dict.nav.backend,
                devops: dict.nav.devops,
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
