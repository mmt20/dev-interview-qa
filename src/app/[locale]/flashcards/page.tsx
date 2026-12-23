import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES } from '@/config/locales';
import { Breadcrumbs } from '@/features/study';
import { buildQuestionCatalogData, getAllQuestions, getTracksConfig } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildFlashcardsMetadata } from '@/lib/seo';
import { PageIntroHeader } from '../_components/PageIntroHeader';
import { buildBackupModalLabels, buildFlashcardLabels } from '../_lib/label-builders';
import { FlashcardsStudioClient } from './_components/FlashcardsStudioClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface FlashcardsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: FlashcardsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildFlashcardsMetadata(locale, dict.flashcards.title, dict.flashcards.subtitle);
}

export default async function FlashcardsPage({ params }: FlashcardsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const { entries: cards } = buildQuestionCatalogData(
    getAllQuestions(),
    getTracksConfig().tracks,
    locale,
  );

  return (
    <div>
      <Breadcrumbs
        items={[{ label: dict.study.home, href: `/${locale}` }, { label: dict.flashcards.title }]}
      />

      <PageIntroHeader
        eyebrow={`Leitner · ${cards.length} ${dict.tracks.questionsLabel}`}
        title={dict.flashcards.title}
        subtitle={dict.flashcards.subtitle}
      />

      <FlashcardsStudioClient
        cards={cards}
        locale={locale}
        labels={buildFlashcardLabels(dict)}
        completedLabel={dict.progress.completed}
        backupButtonLabel={dict.progress.backupButton}
        backupLabels={buildBackupModalLabels(dict)}
      />
    </div>
  );
}
