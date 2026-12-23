import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Breadcrumbs, CategoryPrevNextNav } from '@/features/study';
import {
  buildCategoryPageData,
  getAllCategoryParams,
  getCategoryBySlug,
  getTrackBySlug,
} from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildCategoryMetadata } from '@/lib/seo';
import {
  buildCategoryQuestionListLabels,
  buildTrackTopicsSidebarLabels,
} from '../../_lib/label-builders';
import { CategoryHeroSection } from './_components/CategoryHeroSection';
import { CategoryQuestionListClient } from './_components/CategoryQuestionListClient';
import { TrackTopicsSidebarClient } from './_components/TrackTopicsSidebarClient';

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
    labels: buildTrackTopicsSidebarLabels(dict),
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

          <CategoryHeroSection
            locale={locale}
            trackSlug={data.track.slug}
            trackTitle={trackTitle}
            categorySlug={data.category.config.slug}
            catTitle={catTitle}
            catIndex={catIndex}
            totalCategories={totalCategories}
            questionCount={data.questions.length}
            diagramCount={diagramCount}
            totalReadMinutes={totalReadMinutes}
            levels={data.category.levels}
            questionIds={questionIds}
            questionTargets={questionTargets}
            labels={{
              startStudying: dict.hero.startStudying,
              continueStudying: dict.tracks.continueStudying,
              reviewCategory: dict.tracks.reviewCategory,
              practiceFlashcards: dict.tracks.practiceFlashcards,
              statsQuestionsHeading: dict.tracks.statsQuestionsHeading,
              statsDiagramsHeading: dict.tracks.statsDiagramsHeading,
              estReadLabel: dict.tracks.estReadLabel,
              minShort: dict.tracks.minShort,
              statsLevelsHeading: dict.tracks.statsLevelsHeading,
              completed: dict.progress.completed,
              levels: dict.levels,
            }}
          />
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
