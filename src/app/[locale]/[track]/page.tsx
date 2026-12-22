import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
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
  const trackQuestionIds = getAllQuestions()
    .filter((q) => q.track === track.config.slug)
    .map((q) => q.id);

  return (
    <div>
      <Breadcrumbs
        items={[{ label: dict.study.home, href: `/${locale}` }, { label: trackTitle }]}
      />

      <header className="mb-10 space-y-3">
        <h1 className="text-3xl font-semibold tracking-tighter text-(--ink)">{trackTitle}</h1>
        <p className="max-w-2xl text-sm text-(--ink-secondary)">{trackDesc}</p>
        <p className="font-mono text-xs text-(--muted)">
          {track.questionCount} {dict.tracks.questionsLabel} · {track.categoryCount}{' '}
          {dict.tracks.categoriesLabel}
        </p>
        {trackQuestionIds.length > 0 ? (
          <div className="max-w-md pt-2">
            <ProgressBar questionIds={trackQuestionIds} completedLabel={dict.progress.completed} />
          </div>
        ) : null}
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {track.categories.map((cat) => {
          const catTitle = (locale === 'ar' && cat.config.title.ar) || cat.config.title.en;
          return (
            <Link
              key={cat.config.slug}
              href={`/${locale}/${track.config.slug}/${cat.config.slug}`}
              className="flex flex-col justify-between rounded-lg border border-(--border) bg-(--surface) p-5 transition-colors hover:border-(--border-strong)"
            >
              <h2 className="text-base font-semibold tracking-[-0.02em] text-(--ink)">
                {catTitle}
              </h2>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-(--border) pt-3 font-mono text-[0.7rem] text-(--muted)">
                <span>
                  {cat.questionCount > 0
                    ? `${cat.questionCount} ${dict.tracks.questionsLabel}`
                    : dict.tracks.comingSoon}
                </span>
                {cat.questionCount > 0 ? (
                  <span>
                    J:{cat.levels.junior} M:{cat.levels.mid} S:{cat.levels.senior}
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
