import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES } from '@/config/locales';
import { Breadcrumbs, type SavedQuestionItem } from '@/features/study';
import { getAllQuestions, getTracksConfig } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { SavedQuestionsClient } from './SavedQuestionsClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface SavedPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SavedPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.saved.title,
    description: dict.saved.subtitle,
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SavedPage({ params }: SavedPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const tracks = getTracksConfig().tracks;
  const trackMap = new Map(tracks.map((t) => [t.slug, t]));

  const trackOptions = tracks
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((track) => ({
      slug: track.slug,
      title: (locale === 'ar' && track.title.ar) || track.title.en,
      href: `/${locale}/${track.slug}`,
    }));

  const items: SavedQuestionItem[] = getAllQuestions().map((q) => {
    const track = trackMap.get(q.track);
    const cat = track?.categories.find((c) => c.slug === q.category);
    const useAr = locale === 'ar' && q.arFrontmatter !== null;
    const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
    const readMinutes = useAr && q.readMinutes.ar ? q.readMinutes.ar : q.readMinutes.en;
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
      tags: q.tags,
      contentLocale: useAr ? 'ar' : 'en',
      contentDir: useAr ? 'rtl' : 'ltr',
      hasDiagram: q.hasDiagram,
      showUntranslatedBadge: locale === 'ar' && !q.hasArabicTranslation,
      readMinutes,
    };
  });

  return (
    <div>
      <Breadcrumbs
        items={[{ label: dict.study.home, href: `/${locale}` }, { label: dict.saved.title }]}
      />

      <header className="mb-6 space-y-2 border-b border-border pb-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          <span>{dict.saved.eyebrow}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
          {dict.saved.title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{dict.saved.subtitle}</p>
      </header>

      <SavedQuestionsClient
        items={items}
        tracks={trackOptions}
        locale={locale}
        allTracksLabel={dict.saved.allTracks}
        allLevelsLabel={dict.filters.allLevels}
        showingLabel={dict.filters.showingLabel}
        searchPlaceholder={dict.saved.searchPlaceholder}
        searchAriaLabel={dict.saved.searchAriaLabel}
        emptyTitle={dict.saved.emptyTitle}
        emptyBody={dict.saved.emptyBody}
        emptyFilteredLabel={dict.saved.emptyFiltered}
        resetFiltersLabel={dict.filters.resetFilters}
        practiceSavedLabel={dict.saved.practiceSavedFlashcards}
        markLearnedActionLabel={dict.filters.markLearnedAction}
        unmarkLearnedActionLabel={dict.filters.unmarkLearnedAction}
        learnedBadgeLabel={dict.filters.learnedBadge}
        saveActionLabel={dict.filters.saveAction}
        unsaveActionLabel={dict.filters.unsaveAction}
        diagramBadge={dict.study.diagramBadge}
        untranslatedBadge={dict.study.untranslatedBadge}
        minReadLabel={dict.study.minRead}
        levelLabels={dict.levels}
      />
    </div>
  );
}
