import { ArrowRight, Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { ProgressBar } from '@/features/progress';
import { Breadcrumbs } from '@/features/study';
import { getAllQuestions, getAllTrackParams, getTrackBySlug } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildTrackMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTrackParams();
}

interface TrackPageProps {
  params: Promise<{ locale: string; track: string }>;
}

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
  const trackQuestions = getAllQuestions().filter((q) => q.track === track.config.slug);
  const trackQuestionIds = trackQuestions.map((q) => q.id);
  const trackDiagramCount = trackQuestions.filter((q) => q.hasDiagram).length;

  let juniorCount = 0;
  let midCount = 0;
  let seniorCount = 0;

  const categoryQuestionIds = new Map<string, string[]>();
  const categoryDiagramCounts = new Map<string, number>();

  for (const q of trackQuestions) {
    if (q.level === 'junior') juniorCount += 1;
    else if (q.level === 'mid') midCount += 1;
    else seniorCount += 1;

    const existing = categoryQuestionIds.get(q.category) ?? [];
    existing.push(q.id);
    categoryQuestionIds.set(q.category, existing);

    if (q.hasDiagram) {
      categoryDiagramCounts.set(q.category, (categoryDiagramCounts.get(q.category) ?? 0) + 1);
    }
  }

  return (
    <div>
      <Breadcrumbs
        items={[{ label: dict.study.home, href: `/${locale}` }, { label: trackTitle }]}
      />

      <header className="mb-10 space-y-5 border-b border-border pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
              {trackTitle}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">{trackDesc}</p>
          </div>
          {trackQuestionIds.length > 0 ? (
            <Link
              href={`/${locale}/flashcards?track=${track.config.slug}`}
              className={buttonVariants({ variant: 'pill', size: 'sm' })}
            >
              <Layers className="size-3.5" aria-hidden="true" />
              <span>{dict.tracks.practiceFlashcards}</span>
            </Link>
          ) : null}
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
          <div className="bg-card px-4 py-3">
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-muted-foreground">
              {dict.tracks.questionsLabel}
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-foreground">
              {track.questionCount}
            </dd>
          </div>
          <div className="bg-card px-4 py-3">
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-muted-foreground">
              {dict.tracks.categoriesLabel}
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-foreground">
              {track.categoryCount}
            </dd>
          </div>
          <div className="bg-card px-4 py-3">
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-muted-foreground">
              {dict.tracks.diagramsLabel}
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-foreground">
              {trackDiagramCount}
            </dd>
          </div>
          <div className="bg-card px-4 py-3">
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-muted-foreground">
              J / M / S
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-foreground sm:text-base">
              {juniorCount} · {midCount} · {seniorCount}
            </dd>
          </div>
        </dl>

        {trackQuestionIds.length > 0 ? (
          <div className="max-w-md pt-1">
            <ProgressBar questionIds={trackQuestionIds} completedLabel={dict.progress.completed} />
          </div>
        ) : null}
      </header>

      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {track.categories.map((cat, index) => {
          const catTitle = (locale === 'ar' && cat.config.title.ar) || cat.config.title.en;
          const catQIds = categoryQuestionIds.get(cat.config.slug) ?? [];
          const catDiagrams = categoryDiagramCounts.get(cat.config.slug) ?? 0;
          const diagramText =
            catDiagrams === 1 ? dict.tracks.diagramSingular : dict.tracks.diagramsLabel;
          return (
            <Link
              key={cat.config.slug}
              href={`/${locale}/${track.config.slug}/${cat.config.slug}`}
              className="group flex flex-col justify-between gap-4 bg-card p-5 transition-colors hover:bg-secondary/60"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.68rem] text-muted-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {catDiagrams > 0 ? (
                    <Badge variant="brand" className="text-[0.62rem]">
                      {catDiagrams} {diagramText}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold tracking-[-0.02em] text-foreground group-hover:text-brand">
                    {catTitle}
                  </h2>
                  <ArrowRight
                    className="mt-1 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-3">
                {catQIds.length > 0 ? (
                  <ProgressBar questionIds={catQIds} completedLabel={dict.progress.completed} />
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] text-muted-foreground">
                  <span>
                    {cat.questionCount > 0
                      ? `${cat.questionCount} ${dict.tracks.questionsLabel}`
                      : dict.tracks.comingSoon}
                  </span>
                  {cat.questionCount > 0 ? (
                    <span>
                      J:{cat.levels.junior} · M:{cat.levels.mid} · S:{cat.levels.senior}
                    </span>
                  ) : null}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
