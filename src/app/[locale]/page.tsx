import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllQuestions,
  getTrackSummaries,
  groupQuestionIdsByTrack,
  selectBalancedFeaturedQuestions,
} from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildHomeMetadata } from '@/lib/seo';
import { HomeContributeSection } from './_components/HomeContributeSection';
import { HomeFeaturedSection } from './_components/HomeFeaturedSection';
import { HomeHeroSection } from './_components/HomeHeroSection';
import { HomePillarsSection } from './_components/HomePillarsSection';
import { HomeTracksSection } from './_components/HomeTracksSection';
import { buildBackupModalLabels } from './_lib/label-builders';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildHomeMetadata(locale);
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const trackSummaries = getTrackSummaries();
  const allQuestions = getAllQuestions();
  const allQuestionIds = allQuestions.map((q) => q.id);
  const totalDiagrams = allQuestions.filter((q) => q.hasDiagram).length;
  const untranslatedCount = allQuestions.filter((q) => !q.hasArabicTranslation).length;
  const trackQuestionIds = groupQuestionIdsByTrack(allQuestions);
  const featuredQuestions = selectBalancedFeaturedQuestions(allQuestions, 6);

  return (
    <div className="space-y-16">
      <HomeHeroSection
        locale={locale}
        totalQuestions={allQuestions.length}
        totalDiagrams={totalDiagrams}
        allQuestionIds={allQuestionIds}
        labels={{
          eyebrow: dict.hero.eyebrow,
          title: dict.hero.title,
          subtitle: dict.hero.subtitle,
          startStudying: dict.hero.startStudying,
          flashcards: dict.nav.flashcards,
          statsQuestions: dict.hero.statsQuestions,
          statsDiagrams: dict.hero.statsDiagrams,
          statsBilingual: dict.hero.statsBilingual,
          completed: dict.progress.completed,
          localProgressHint: dict.hero.localProgressHint,
          backupButton: dict.progress.backupButton,
        }}
        backupLabels={buildBackupModalLabels(dict)}
      />

      <HomePillarsSection heading={dict.hero.pillarsHeading} pillars={dict.hero.pillars} />

      <HomeTracksSection
        locale={locale}
        trackSummaries={trackSummaries}
        trackQuestionIds={trackQuestionIds}
        totalQuestions={allQuestions.length}
        labels={{
          heading: dict.tracks.heading,
          questionsLabel: dict.tracks.questionsLabel,
          categoriesLabel: dict.tracks.categoriesLabel,
          comingSoon: dict.tracks.comingSoon,
          completed: dict.progress.completed,
        }}
      />

      <HomeFeaturedSection
        locale={locale}
        questions={featuredQuestions}
        labels={{
          title: dict.hero.featuredTitle,
          subtitle: dict.hero.featuredSubtitle,
          diagramBadge: dict.study.diagramBadge,
          levels: dict.levels,
        }}
      />

      <HomeContributeSection untranslatedCount={untranslatedCount} labels={dict.contribute} />
    </div>
  );
}
