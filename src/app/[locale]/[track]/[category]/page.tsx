import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProgressBar } from '@/features/progress';
import { Breadcrumbs, CategoryQuestionList, type CategoryQuestionRow } from '@/features/study';
import { getAllCategoryParams, getCategoryBySlug } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildCategoryMetadata } from '@/lib/seo';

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
  const rows: CategoryQuestionRow[] = data.questions.map((q) => {
    const useAr = locale === 'ar' && q.arFrontmatter !== null;
    const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
    return {
      id: q.id,
      track: q.track,
      category: q.category,
      slug: q.slug,
      level: q.level,
      title: fm.title,
      summary: fm.summary,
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

      <header className="mb-8 space-y-3">
        <h1 className="text-3xl font-semibold tracking-tighter text-(--ink)">{catTitle}</h1>
        <p className="font-mono text-xs text-(--muted)">
          {data.questions.length} {dict.tracks.questionsLabel}
        </p>
        {questionIds.length > 0 ? (
          <div className="max-w-md pt-1">
            <ProgressBar questionIds={questionIds} completedLabel={dict.progress.completed} />
          </div>
        ) : null}
      </header>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-(--border) bg-(--surface) p-6 text-sm text-(--muted)">
          {dict.tracks.emptyCategory}
        </div>
      ) : (
        <CategoryQuestionList
          items={rows}
          locale={locale}
          allLevelsLabel={dict.filters.allLevels}
          levelLabels={dict.levels}
          diagramBadge={dict.study.diagramBadge}
          untranslatedBadge={dict.study.untranslatedBadge}
        />
      )}
    </div>
  );
}
