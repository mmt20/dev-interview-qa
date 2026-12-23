import { Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TrackIcon } from '@/components/shared/TrackIcon';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/features/progress';
import { Breadcrumbs } from '@/features/study';
import {
  buildTrackPageData,
  getAllQuestions,
  getAllTrackParams,
  getTrackBySlug,
} from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildTrackMetadata } from '@/lib/seo';
import { buildTrackCategoryGridLabels } from '../_lib/label-builders';
import { TrackCategoryGridClient } from './TrackCategoryGridClient';
import { TrackContinueCtaClient } from './TrackContinueCtaClient';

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
  const {
    trackTitle,
    trackDesc,
    trackQuestionIds,
    trackDiagramCount,
    levelCounts,
    trackTargets,
    categoryItems,
  } = buildTrackPageData(track, getAllQuestions(), locale);

  return (
    <div className="space-y-10">
      <div>
        <Breadcrumbs
          items={[{ label: dict.study.home, href: `/${locale}` }, { label: trackTitle }]}
        />

        <section className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
              <TrackIcon track={track.config.slug} className="size-3.5 text-brand" />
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
                  title={`${dict.levels.junior}: ${levelCounts.junior} · ${dict.levels.mid}: ${levelCounts.mid} · ${dict.levels.senior}: ${levelCounts.senior}`}
                  className="mt-1 text-sm font-semibold text-foreground sm:text-base"
                >
                  {levelCounts.junior} · {levelCounts.mid} · {levelCounts.senior}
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

      <TrackCategoryGridClient items={categoryItems} labels={buildTrackCategoryGridLabels(dict)} />
    </div>
  );
}
