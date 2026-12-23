import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
import { TrackCategoryGridClient } from './_components/TrackCategoryGridClient';
import { TrackHeroSection } from './_components/TrackHeroSection';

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

        <TrackHeroSection
          locale={locale}
          trackSlug={track.config.slug}
          trackTitle={trackTitle}
          trackDesc={trackDesc}
          questionCount={track.questionCount}
          categoryCount={track.categoryCount}
          diagramCount={trackDiagramCount}
          levelCounts={levelCounts}
          questionIds={trackQuestionIds}
          questionTargets={trackTargets}
          labels={{
            eyebrow: dict.tracks.trackEyebrow,
            startStudying: dict.hero.startStudying,
            continueStudying: dict.tracks.continueStudying,
            reviewTrack: dict.tracks.reviewTrack,
            practiceFlashcards: dict.tracks.practiceFlashcards,
            statsQuestionsHeading: dict.tracks.statsQuestionsHeading,
            statsCategoriesHeading: dict.tracks.statsCategoriesHeading,
            statsDiagramsHeading: dict.tracks.statsDiagramsHeading,
            statsLevelsHeading: dict.tracks.statsLevelsHeading,
            completed: dict.progress.completed,
            levels: dict.levels,
          }}
        />
      </div>

      <TrackCategoryGridClient items={categoryItems} labels={buildTrackCategoryGridLabels(dict)} />
    </div>
  );
}
