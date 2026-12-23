import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES } from '@/config/locales';
import { Breadcrumbs } from '@/features/study';
import { buildQuestionCatalogData, getAllQuestions, getTracksConfig } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildSavedMetadata } from '@/lib/seo';
import { buildSavedQuestionsListLabels } from '../_lib/label-builders';
import { SavedQuestionsClient } from './SavedQuestionsClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface SavedPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SavedPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildSavedMetadata(dict.saved.title, dict.saved.subtitle);
}

export default async function SavedPage({ params }: SavedPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const { trackOptions, entries: items } = buildQuestionCatalogData(
    getAllQuestions(),
    getTracksConfig().tracks,
    locale,
  );

  return (
    <div>
      <Breadcrumbs
        items={[{ label: dict.study.home, href: `/${locale}` }, { label: dict.saved.title }]}
      />

      <header className="mb-6 space-y-2 border-b border-border pb-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          <span>{dict.saved.eyebrow}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
          {dict.saved.title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{dict.saved.subtitle}</p>
      </header>

      <SavedQuestionsClient
        items={items}
        tracks={trackOptions}
        locale={locale}
        labels={buildSavedQuestionsListLabels(dict)}
      />
    </div>
  );
}
