import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES } from '@/config/locales';
import { Breadcrumbs } from '@/features/study';
import { buildQuestionCatalogData, getAllQuestions, getTracksConfig } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildFlashcardsMetadata } from '@/lib/seo';
import { buildBackupModalLabels, buildFlashcardLabels } from '../_lib/label-builders';
import { FlashcardsStudioClient } from './FlashcardsStudioClient';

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

      <header className="mb-6 space-y-2 border-b border-border pb-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          <span>
            Leitner · {cards.length} {dict.tracks.questionsLabel}
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
          {dict.flashcards.title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{dict.flashcards.subtitle}</p>
      </header>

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
