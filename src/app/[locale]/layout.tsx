import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from 'next/font/google';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { LOCALES } from '@/config/locales';
import { SITE_CONFIG } from '@/config/site';
import { HeaderBookmarkLink, HeaderProgressChip } from '@/features/progress';
import { SearchTrigger } from '@/features/search';
import { getAllQuestions } from '@/lib/content';
import { getDictionary, getDirection, isLocale } from '@/lib/i18n';
import '@/styles/globals.css';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-arabic',
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  colorScheme: 'dark light',
};

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.baseUrl),
  title: {
    default: SITE_CONFIG.title,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
};

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dir = getDirection(locale);
  const dict = getDictionary(locale);
  const allQuestionIds = getAllQuestions().map((q) => q.id);
  const fontClasses =
    locale === 'ar'
      ? `${geist.variable} ${geistMono.variable} ${ibmPlexArabic.variable}`
      : `${geist.variable} ${geistMono.variable}`;

  return (
    <html lang={locale} dir={dir} className={fontClasses} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        {/* Same-origin beforeInteractive script (script-src 'self'): hoisted to <head> by Next.js, zero inline script, zero theme flash */}
        <Script src="/scripts/theme-init.js" strategy="beforeInteractive" />
        <SiteHeader
          locale={locale}
          progressSlot={
            <HeaderProgressChip
              href={`/${locale}/flashcards`}
              label={dict.nav.flashcards}
              questionIds={allQuestionIds}
              completedLabel={dict.progress.completed}
              className="hidden md:inline-flex"
            />
          }
          mobileProgressSlot={
            <HeaderProgressChip
              href={`/${locale}/flashcards`}
              label={dict.nav.flashcards}
              questionIds={allQuestionIds}
              completedLabel={dict.progress.completed}
              showLabelAlways
              className="w-full justify-between"
            />
          }
          bookmarkSlot={
            <HeaderBookmarkLink
              href={`/${locale}/saved`}
              label={dict.nav.saved}
              questionIds={allQuestionIds}
            />
          }
          mobileBookmarkSlot={
            <HeaderBookmarkLink
              href={`/${locale}/saved`}
              label={dict.nav.saved}
              questionIds={allQuestionIds}
              showLabel
              className="w-full"
            />
          }
          searchSlot={
            <SearchTrigger
              locale={locale}
              triggerLabel={dict.search.trigger}
              shortcutLabel={dict.search.shortcut}
              labels={{
                placeholder: dict.search.placeholder,
                empty: dict.search.empty,
                close: dict.search.close,
                resultsLabel: dict.search.resultsLabel,
                allTracks: dict.search.allTracks,
                allLevels: dict.search.allLevels,
                diagramsOnly: dict.search.diagramsOnly,
                savedFlashcards: dict.search.savedFlashcards,
                savedQuestions: dict.search.savedQuestions,
                recentSearches: dict.search.recentSearches,
                clearRecent: dict.search.clearRecent,
                quickJumps: dict.search.quickJumps,
                resultsCount: dict.search.resultsCount,
                navigateHint: dict.search.navigateHint,
                openHint: dict.search.openHint,
                closeHint: dict.search.closeHint,
                levelNames: dict.levels,
                trackNames: {
                  frontend: dict.nav.frontend,
                  backend: dict.nav.backend,
                  devops: dict.nav.devops,
                },
                flashcardsLabel: dict.nav.flashcards,
              }}
            />
          }
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8 xl:border-x xl:border-(--border-subtle)">
          {children}
        </main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
