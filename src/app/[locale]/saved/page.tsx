import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES } from '@/config/locales';
import { Breadcrumbs } from '@/features/study';
import { buildQuestionCatalogData, getAllQuestions, getTracksConfig } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildSavedMetadata } from '@/lib/seo';
import { PageIntroHeader } from '../_components/PageIntroHeader';
import { buildSavedQuestionsListLabels } from '../_lib/label-builders';
import { SavedQuestionsClient } from './_components/SavedQuestionsClient';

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

      <PageIntroHeader
        eyebrow={dict.saved.eyebrow}
        title={dict.saved.title}
        subtitle={dict.saved.subtitle}
      />

      <SavedQuestionsClient
        items={items}
        tracks={trackOptions}
        locale={locale}
        labels={buildSavedQuestionsListLabels(dict)}
      />
    </div>
  );
}
