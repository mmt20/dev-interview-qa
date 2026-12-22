import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Breadcrumbs } from '@/features/study';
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

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: dict.study.home, href: `/${locale}` },
          { label: trackTitle, href: `/${locale}/${data.track.slug}` },
          { label: catTitle },
        ]}
      />

      <header className="mb-8 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tighter text-(--ink)">{catTitle}</h1>
        <p className="font-mono text-xs text-(--muted)">
          {data.questions.length} {dict.tracks.questionsLabel}
        </p>
      </header>

      {data.questions.length === 0 ? (
        <div className="rounded-lg border border-(--border) bg-(--surface) p-6 text-sm text-(--muted)">
          {dict.tracks.emptyCategory}
        </div>
      ) : (
        <ol className="space-y-3">
          {data.questions.map((q) => {
            const useAr = locale === 'ar' && q.arFrontmatter !== null;
            const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
            const showUntranslatedBadge = locale === 'ar' && !q.hasArabicTranslation;

            return (
              <li key={q.id}>
                <Link
                  href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
                  className="block rounded-lg border border-(--border) bg-(--surface) p-5 transition-colors hover:border-(--border-strong)"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold tracking-[-0.02em] text-(--ink)">
                      {fm.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {q.hasDiagram ? (
                        <span className="rounded-full border border-(--accent)/40 px-2 py-0.5 font-mono text-[0.65rem] text-(--accent)">
                          {dict.study.diagramBadge}
                        </span>
                      ) : null}
                      {showUntranslatedBadge ? (
                        <span className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] text-(--muted)">
                          {dict.study.untranslatedBadge}
                        </span>
                      ) : null}
                      <LevelBadge level={q.level} label={dict.levels[q.level]} />
                    </div>
                  </div>
                  <p
                    lang={useAr ? 'ar' : 'en'}
                    dir={useAr ? 'rtl' : 'ltr'}
                    className="mt-2 line-clamp-2 text-sm text-(--muted)"
                  >
                    {fm.summary}
                  </p>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
