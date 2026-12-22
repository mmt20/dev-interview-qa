import { Database, Layers, Layout, Terminal } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/features/progress';
import {
  Breadcrumbs,
  type TrackCategoryCardItem,
  type TrackQuestionTarget,
} from '@/features/study';
import { getAllQuestions, getAllTrackParams, getTrackBySlug } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildTrackMetadata } from '@/lib/seo';
import { TrackCategoryGridClient } from './TrackCategoryGridClient';
import { TrackContinueCtaClient } from './TrackContinueCtaClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTrackParams();
}

interface TrackPageProps {
  params: Promise<{ locale: string; track: string }>;
}

const TRACK_ICONS = {
  frontend: Layout,
  backend: Database,
  devops: Terminal,
};

export async function generateMetadata({ params }: TrackPageProps): Promise<Metadata> {
  const { locale, track: trackSlug } = await params;
  if (!isLocale(locale)) return {};
  const track = getTrackBySlug(trackSlug);
  if (!track) return {};
  return buildTrackMetadata(track, locale);
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { locale, track: trackSlug } = await params;
  if (!isLocale(locale)) notFound();

  const track = getTrackBySlug(trackSlug);
  if (!track) notFound();

  const dict = getDictionary(locale);
  const trackTitle = (locale === 'ar' && track.config.title.ar) || track.config.title.en;
  const trackDesc = (locale === 'ar' && track.config.description.ar) || track.config.description.en;
  const TrackIcon = TRACK_ICONS[track.config.slug as keyof typeof TRACK_ICONS] ?? Layout;
  const trackQuestions = getAllQuestions().filter((q) => q.track === track.config.slug);
  const trackQuestionIds = trackQuestions.map((q) => q.id);
  const trackDiagramCount = trackQuestions.filter((q) => q.hasDiagram).length;

  let juniorCount = 0;
  let midCount = 0;
  let seniorCount = 0;

  const questionsByCategory = new Map<string, typeof trackQuestions>();
  const categoryDiagramCounts = new Map<string, number>();

  for (const q of trackQuestions) {
    if (q.level === 'junior') juniorCount += 1;
    else if (q.level === 'mid') midCount += 1;
    else seniorCount += 1;

    const existing = questionsByCategory.get(q.category) ?? [];
    existing.push(q);
    questionsByCategory.set(q.category, existing);

    if (q.hasDiagram) {
      categoryDiagramCounts.set(q.category, (categoryDiagramCounts.get(q.category) ?? 0) + 1);
    }
  }

  const trackTargets: TrackQuestionTarget[] = [];
  const categoryItems: TrackCategoryCardItem[] = track.categories.map((cat, index) => {
    const catTitle = (locale === 'ar' && cat.config.title.ar) || cat.config.title.en;
    const catQuestions = questionsByCategory.get(cat.config.slug) ?? [];
    const hasArPreview =
      locale === 'ar' && catQuestions.slice(0, 3).some((q) => q.arFrontmatter !== null);

    const previewTitles = catQuestions.slice(0, 3).map((q) => {
      const useAr = locale === 'ar' && q.arFrontmatter !== null;
      const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
      return fm.title;
    });

    for (const q of catQuestions) {
      const useAr = locale === 'ar' && q.arFrontmatter !== null;
      const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
      trackTargets.push({
        id: q.id,
        href: `/${locale}/${q.track}/${q.category}/${q.slug}`,
        title: fm.title,
      });
    }

    return {
      slug: cat.config.slug,
      orderIndex: index + 1,
      href: `/${locale}/${track.config.slug}/${cat.config.slug}`,
      title: catTitle,
      questionCount: cat.questionCount,
      questionIds: catQuestions.map((q) => q.id),
      diagramCount: categoryDiagramCounts.get(cat.config.slug) ?? 0,
      levels: cat.levels,
      previewTitles,
      contentLocale: hasArPreview ? 'ar' : 'en',
      contentDir: hasArPreview ? 'rtl' : 'ltr',
    };
  });

  return (
    <div className="space-y-10">
      <div>
        <Breadcrumbs
          items={[{ label: dict.study.home, href: `/${locale}` }, { label: trackTitle }]}
        />

        <section className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
              <TrackIcon className="size-3.5 text-brand" aria-hidden="true" />
              <span>{dict.tracks.trackEyebrow}</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl leading-[1.06] font-semibold tracking-tighter text-foreground sm:text-5xl">
                {trackTitle}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {trackDesc}
              </p>
            </div>

            {trackQuestionIds.length > 0 ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <TrackContinueCtaClient
                  questions={trackTargets}
                  startLabel={dict.hero.startStudying}
                  continueLabel={dict.tracks.continueStudying}
                  reviewLabel={dict.tracks.reviewTrack}
                />
                <Link
                  href={`/${locale}/flashcards?track=${track.config.slug}`}
                  className={buttonVariants({ variant: 'outline', size: 'lg' })}
                >
                  <Layers className="size-4" aria-hidden="true" />
                  <span>{dict.tracks.practiceFlashcards}</span>
                </Link>
              </div>
            ) : null}
          </div>

          <Card className="gap-0 overflow-hidden p-0">
            <dl className="grid grid-cols-2 gap-px border-b border-border bg-border font-mono">
              <div className="bg-card px-4 py-3.5">
                <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                  {dict.tracks.statsQuestionsHeading}
                </dt>
                <dd className="mt-1 text-xl font-semibold text-foreground">
                  {track.questionCount}
                </dd>
              </div>
              <div className="bg-card px-4 py-3.5">
                <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                  {dict.tracks.statsCategoriesHeading}
                </dt>
                <dd className="mt-1 text-xl font-semibold text-foreground">
                  {track.categoryCount}
                </dd>
              </div>
              <div className="bg-card px-4 py-3.5">
                <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                  {dict.tracks.statsDiagramsHeading}
                </dt>
                <dd className="mt-1 text-xl font-semibold text-brand">{trackDiagramCount}</dd>
              </div>
              <div className="bg-card px-4 py-3.5">
                <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                  {dict.tracks.statsLevelsHeading}
                </dt>
                <dd
                  dir="ltr"
                  title={`${dict.levels.junior}: ${juniorCount} · ${dict.levels.mid}: ${midCount} · ${dict.levels.senior}: ${seniorCount}`}
                  className="mt-1 text-sm font-semibold text-foreground sm:text-base"
                >
                  {juniorCount} · {midCount} · {seniorCount}
                </dd>
              </div>
            </dl>

            {trackQuestionIds.length > 0 ? (
              <div className="p-5">
                <ProgressBar
                  questionIds={trackQuestionIds}
                  completedLabel={dict.progress.completed}
                />
              </div>
            ) : null}
          </Card>
        </section>
      </div>

      <TrackCategoryGridClient
        items={categoryItems}
        searchPlaceholder={dict.tracks.filterCategoriesPlaceholder}
        searchAriaLabel={dict.tracks.filterCategoriesAriaLabel}
        allLabel={dict.tracks.allCategories}
        withDiagramsLabel={dict.tracks.withDiagrams}
        incompleteLabel={dict.tracks.incompleteOnly}
        showingLabel={dict.tracks.categoriesShowing}
        emptyLabel={dict.tracks.emptyFilteredCategories}
        resetLabel={dict.filters.resetFilters}
        completedLabel={dict.progress.completed}
        questionsLabel={dict.tracks.questionsLabel}
        comingSoonLabel={dict.tracks.comingSoon}
        diagramsLabel={dict.tracks.diagramsLabel}
        diagramSingularLabel={dict.tracks.diagramSingular}
        levelShortLabels={{
          junior: dict.tracks.levelJuniorShort,
          mid: dict.tracks.levelMidShort,
          senior: dict.tracks.levelSeniorShort,
        }}
      />
    </div>
  );
}
