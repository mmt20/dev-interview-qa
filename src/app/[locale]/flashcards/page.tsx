import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES } from '@/config/locales';
import { SITE_CONFIG } from '@/config/site';
import type { FlashcardItem } from '@/features/flashcards';
import { Breadcrumbs } from '@/features/study';
import { getAllQuestions, getTracksConfig } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { FlashcardsStudioClient } from './FlashcardsStudioClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface FlashcardsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: FlashcardsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const path = `/${locale}/flashcards`;
  return {
    title: dict.flashcards.title,
    description: dict.flashcards.subtitle,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/flashcards',
        ar: '/ar/flashcards',
        'x-default': '/en/flashcards',
      },
    },
    openGraph: {
      title: dict.flashcards.title,
      description: dict.flashcards.subtitle,
      url: `${SITE_CONFIG.baseUrl}${path}`,
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
    },
  };
}

export default async function FlashcardsPage({ params }: FlashcardsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const tracks = getTracksConfig().tracks;
  const trackMap = new Map(tracks.map((t) => [t.slug, t]));

  const cards: FlashcardItem[] = getAllQuestions().map((q) => {
    const track = trackMap.get(q.track);
    const cat = track?.categories.find((c) => c.slug === q.category);
    const useAr = locale === 'ar' && q.arFrontmatter !== null;
    const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
    return {
      id: q.id,
      track: q.track,
      trackTitle: track ? (locale === 'ar' && track.title.ar) || track.title.en : q.track,
      category: q.category,
      categoryTitle: cat ? (locale === 'ar' && cat.title.ar) || cat.title.en : q.category,
      slug: q.slug,
      level: q.level,
      title: fm.title,
      summary: fm.summary,
      seniorInsight: fm.seniorInsight,
      followUps: fm.followUps,
      contentLocale: useAr ? 'ar' : 'en',
      contentDir: useAr ? 'rtl' : 'ltr',
      hasArabicTranslation: q.hasArabicTranslation,
    };
  });

  return (
    <div>
      <Breadcrumbs
        items={[{ label: dict.study.home, href: `/${locale}` }, { label: dict.flashcards.title }]}
      />

      <header className="mb-6 space-y-2 border-b border-border pb-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          <span>
            Leitner · {cards.length} {dict.tracks.questionsLabel}
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
          {dict.flashcards.title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{dict.flashcards.subtitle}</p>
      </header>

      <FlashcardsStudioClient
        cards={cards}
        locale={locale}
        labels={{
          trackAll: dict.flashcards.trackAll,
          categoryAll: dict.flashcards.categoryAll,
          levelAll: dict.flashcards.levelAll,
          unlearnedOnly: dict.flashcards.unlearnedOnly,
          savedOnly: dict.flashcards.savedOnly,
          savedCount: dict.flashcards.savedCount,
          saveBookmark: dict.progress.saveBookmark,
          savedBookmark: dict.progress.savedBookmark,
          practiceSaved: dict.flashcards.practiceSaved,
          viewAllSaved: dict.flashcards.viewAllSaved,
          flipHint: dict.flashcards.flipHint,
          showAnswer: dict.flashcards.showAnswer,
          stillLearning: dict.flashcards.stillLearning,
          knowIt: dict.flashcards.knowIt,
          reviewMissed: dict.flashcards.reviewMissed,
          restart: dict.flashcards.restart,
          emptyDeck: dict.flashcards.emptyDeck,
          sessionComplete: dict.flashcards.sessionComplete,
          viewQuestion: dict.flashcards.viewQuestion,
          boxLabel: dict.flashcards.boxLabel,
          shortcutsHint: dict.flashcards.shortcutsHint,
          knownCount: dict.flashcards.knownCount,
          learningCount: dict.flashcards.learningCount,
          progressLabel: dict.flashcards.progressLabel,
          seniorInsight: dict.study.seniorInsight,
          resetFilters: dict.filters.resetFilters,
          previousCard: dict.flashcards.previousCard,
          nextCard: dict.flashcards.nextCard,
          deckBreakdown: dict.flashcards.deckBreakdown,
          boxNew: dict.flashcards.boxNew,
          boxReviewing: dict.flashcards.boxReviewing,
          boxMastered: dict.flashcards.boxMastered,
          sessionStats: dict.flashcards.sessionStats,
          shortcutsTitle: dict.flashcards.shortcutsTitle,
          shortcutFlip: dict.flashcards.shortcutFlip,
          shortcutNavigate: dict.flashcards.shortcutNavigate,
          promptLabel: dict.flashcards.promptLabel,
          answerLabel: dict.flashcards.answerLabel,
          hideAnswer: dict.flashcards.hideAnswer,
          detailedAnswer: dict.flashcards.detailedAnswer,
          loadingDetails: dict.flashcards.loadingDetails,
          detailsError: dict.flashcards.detailsError,
          retryDetails: dict.flashcards.retryDetails,
          followUps: dict.flashcards.followUps,
          levelNames: dict.levels,
        }}
        completedLabel={dict.progress.completed}
        backupButtonLabel={dict.progress.backupButton}
        backupLabels={{
          exportJson: dict.progress.exportJson,
          importJson: dict.progress.importJson,
          mergeMode: dict.progress.mergeMode,
          replaceMode: dict.progress.replaceMode,
          replaceConfirm: dict.progress.replaceConfirm,
          applyImport: dict.progress.applyImport,
          pruneArchived: dict.progress.pruneArchived,
          previewTitle: dict.progress.previewTitle,
          validIdsLabel: dict.progress.validIdsLabel,
          newlyLearnedLabel: dict.progress.newlyLearnedLabel,
          newlyBookmarkedLabel: dict.progress.newlyBookmarkedLabel,
          boxUpgradesLabel: dict.progress.boxUpgradesLabel,
          normalizedLabel: dict.progress.normalizedLabel,
          archivedLabel: dict.progress.archivedLabel,
          invalidFile: dict.progress.invalidFile,
          futureVersionError: dict.progress.futureVersionError,
          close: dict.progress.close,
          importSuccess: dict.progress.importSuccess,
        }}
      />
    </div>
  );
}
