import { Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/features/progress';
import { Breadcrumbs, CategoryPrevNextNav } from '@/features/study';
import {
  buildCategoryPageData,
  getAllCategoryParams,
  getCategoryBySlug,
  getTrackBySlug,
} from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildCategoryMetadata } from '@/lib/seo';
import { buildCategoryQuestionListLabels } from '../../_lib/label-builders';
import { CategoryContinueCtaClient } from './CategoryContinueCtaClient';
import { CategoryQuestionListClient } from './CategoryQuestionListClient';
import { TrackTopicsSidebarClient } from './TrackTopicsSidebarClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCategoryParams();
}

interface CategoryPageProps {
  params: Promise<{ locale: string; track: string; category: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { locale, track, category } = await params;
  if (!isLocale(locale)) return {};
  const data = getCategoryBySlug(track, category);
  if (!data) return {};
  return buildCategoryMetadata(data.track, data.category, locale);
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { locale, track: trackSlug, category: categorySlug } = await params;
  if (!isLocale(locale)) notFound();

  const data = getCategoryBySlug(trackSlug, categorySlug);
  if (!data) notFound();

  const dict = getDictionary(locale);
  const trackSummary = getTrackBySlug(trackSlug);
  const {
    trackTitle,
    catTitle,
    trackHref,
    catIndex,
    totalCategories,
    prevCategory,
    nextCategory,
    questionIds,
    diagramCount,
    totalReadMinutes,
    sidebarItems,
    questionTargets,
    rows,
  } = buildCategoryPageData(
    data.track,
    data.category,
    data.questions,
    trackSummary?.categories ?? [],
    locale,
  );
  const levels = data.category.levels;

  const sidebarProps = {
    locale,
    items: sidebarItems,
    currentCategorySlug: data.category.config.slug,
    currentCategoryTitle: catTitle,
    currentIndex: catIndex,
    trackTitle,
    trackHref,
    sectionLabel: dict.tracks.trackTopics,
    openAriaLabel: dict.tracks.openTrackTopics,
    completedLabel: dict.progress.completed,
  };

  return (
    <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[248px_minmax(0,1fr)] xl:gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pe-2">
          <TrackTopicsSidebarClient variant="desktop" {...sidebarProps} />
        </div>
      </aside>

      <div className="min-w-0 space-y-8">
        <div>
          <Breadcrumbs
            items={[
              { label: dict.study.home, href: `/${locale}` },
              { label: trackTitle, href: trackHref },
              { label: catTitle },
            ]}
          />

          <TrackTopicsSidebarClient variant="mobile" {...sidebarProps} />

          <section className="grid gap-6 border-b border-border pb-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-end">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
                <span>{trackTitle}</span>
                {totalCategories > 0 && catIndex > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr">
                      {String(catIndex).padStart(2, '0')}/{String(totalCategories).padStart(2, '0')}
                    </span>
                  </>
                ) : null}
              </div>

              <h1 className="text-3xl leading-[1.08] font-semibold tracking-tighter text-foreground sm:text-4xl">
                {catTitle}
              </h1>

              {questionIds.length > 0 ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <CategoryContinueCtaClient
                    questions={questionTargets}
                    startLabel={dict.hero.startStudying}
                    continueLabel={dict.tracks.continueStudying}
                    reviewLabel={dict.tracks.reviewCategory}
                  />
                  <Link
                    href={`/${locale}/flashcards?track=${data.track.slug}&category=${data.category.config.slug}`}
                    className={buttonVariants({ variant: 'outline', size: 'lg' })}
                  >
                    <Layers className="size-4" aria-hidden="true" />
                    <span>{dict.tracks.practiceFlashcards}</span>
                  </Link>
                </div>
              ) : null}
            </div>

            <Card className="gap-0 overflow-hidden p-0">
              <dl className="grid grid-cols-3 gap-px border-b border-border bg-border font-mono">
                <div className="bg-card px-4 py-3.5">
                  <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                    {dict.tracks.statsQuestionsHeading}
                  </dt>
                  <dd className="mt-1 text-xl font-semibold text-foreground">
                    {data.questions.length}
                  </dd>
                </div>
                {diagramCount > 0 ? (
                  <div className="bg-card px-4 py-3.5">
                    <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                      {dict.tracks.statsDiagramsHeading}
                    </dt>
                    <dd className="mt-1 text-xl font-semibold text-brand">{diagramCount}</dd>
                  </div>
                ) : (
                  <div className="bg-card px-4 py-3.5">
                    <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                      {dict.tracks.estReadLabel}
                    </dt>
                    <dd className="mt-1 text-base font-semibold text-foreground sm:text-lg">
                      ~{totalReadMinutes} {dict.tracks.minShort}
                    </dd>
                  </div>
                )}
                <div className="bg-card px-4 py-3.5">
                  <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                    {dict.tracks.statsLevelsHeading}
                  </dt>
                  <dd
                    dir="ltr"
                    title={`${dict.levels.junior}: ${levels.junior} · ${dict.levels.mid}: ${levels.mid} · ${dict.levels.senior}: ${levels.senior}`}
                    className="mt-1 text-sm font-semibold text-foreground sm:text-base"
                  >
                    {levels.junior} · {levels.mid} · {levels.senior}
                  </dd>
                </div>
              </dl>

              {questionIds.length > 0 ? (
                <div className="p-5">
                  <ProgressBar questionIds={questionIds} completedLabel={dict.progress.completed} />
                </div>
              ) : null}
            </Card>
          </section>
        </div>

        {rows.length === 0 ? (
          <Card className="p-6 text-sm text-muted-foreground">{dict.tracks.emptyCategory}</Card>
        ) : (
          <CategoryQuestionListClient
            items={rows}
            locale={locale}
            labels={buildCategoryQuestionListLabels(dict)}
          />
        )}

        <CategoryPrevNextNav
          prev={prevCategory}
          next={nextCategory}
          prevLabel={dict.tracks.prevCategory}
          nextLabel={dict.tracks.nextCategory}
          questionsLabel={dict.tracks.questionsLabel}
          ariaLabel={dict.tracks.categoryPagination}
          fallbackTrack={{
            href: trackHref,
            title: trackTitle,
            label: dict.tracks.backToTrack,
            categoryCount: totalCategories,
            categoriesLabel: dict.tracks.categoriesLabel,
          }}
        />
      </div>
    </div>
  );
}
