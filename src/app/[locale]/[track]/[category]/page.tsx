import { Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/features/progress';
import { Breadcrumbs, type CategoryQuestionRow } from '@/features/study';
import { getAllCategoryParams, getCategoryBySlug } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildCategoryMetadata } from '@/lib/seo';
import { CategoryQuestionListClient } from './CategoryQuestionListClient';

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
  const trackTitle = (locale === 'ar' && data.track.title.ar) || data.track.title.en;
  const catTitle =
    (locale === 'ar' && data.category.config.title.ar) || data.category.config.title.en;

  const questionIds = data.questions.map((q) => q.id);
  const rows: CategoryQuestionRow[] = data.questions.map((q, index) => {
    const useAr = locale === 'ar' && q.arFrontmatter !== null;
    const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
    return {
      id: q.id,
      orderIndex: index + 1,
      track: q.track,
      category: q.category,
      slug: q.slug,
      level: q.level,
      title: fm.title,
      summary: fm.summary,
      tags: q.tags.slice(0, 3),
      contentLocale: useAr ? 'ar' : 'en',
      contentDir: useAr ? 'rtl' : 'ltr',
      hasDiagram: q.hasDiagram,
      showUntranslatedBadge: locale === 'ar' && !q.hasArabicTranslation,
    };
  });

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: dict.study.home, href: `/${locale}` },
          { label: trackTitle, href: `/${locale}/${data.track.slug}` },
          { label: catTitle },
        ]}
      />

      <header className="mb-8 space-y-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
              {catTitle}
            </h1>
            <p className="font-mono text-xs text-muted-foreground">
              {data.questions.length} {dict.tracks.questionsLabel}
            </p>
          </div>
          {questionIds.length > 0 ? (
            <Link
              href={`/${locale}/flashcards?track=${data.track.slug}&category=${data.category.config.slug}`}
              className={buttonVariants({ variant: 'pill', size: 'sm' })}
            >
              <Layers className="size-3.5" aria-hidden="true" />
              <span>{dict.tracks.practiceFlashcards}</span>
            </Link>
          ) : null}
        </div>
        {questionIds.length > 0 ? (
          <div className="max-w-md pt-1">
            <ProgressBar questionIds={questionIds} completedLabel={dict.progress.completed} />
          </div>
        ) : null}
      </header>

      {rows.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">{dict.tracks.emptyCategory}</Card>
      ) : (
        <CategoryQuestionListClient
          items={rows}
          locale={locale}
          allLevelsLabel={dict.filters.allLevels}
          unlearnedOnlyLabel={dict.filters.unlearnedOnly}
          learnedBadgeLabel={dict.filters.learnedBadge}
          showingLabel={dict.filters.showingLabel}
          searchPlaceholder={dict.filters.searchPlaceholder}
          searchAriaLabel={dict.filters.searchAriaLabel}
          emptyFilteredLabel={dict.filters.emptyFiltered}
          resetFiltersLabel={dict.filters.resetFilters}
          markLearnedActionLabel={dict.filters.markLearnedAction}
          unmarkLearnedActionLabel={dict.filters.unmarkLearnedAction}
          levelLabels={dict.levels}
          diagramBadge={dict.study.diagramBadge}
          untranslatedBadge={dict.study.untranslatedBadge}
        />
      )}
    </div>
  );
}
