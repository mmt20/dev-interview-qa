import type { Metadata, MetadataRoute } from 'next';
import type { Locale } from '@/config/locales';
import { SITE_CONFIG } from '@/config/site';
import type {
  CategorySummary,
  QuestionListItem,
  ResolvedQuestion,
  TrackSummary,
} from '@/lib/content/registry.core';
import { pickLocalized } from '@/lib/i18n';
import type { CategoryConfig, TrackConfig } from '@/schemas/track.schema';

function absoluteUrl(pathname: string): string {
  return `${SITE_CONFIG.baseUrl}${pathname}`;
}

export function buildHomeMetadata(locale: Locale): Metadata {
  const path = `/${locale}`;
  return {
    title:
      locale === 'ar'
        ? 'أسئلة وأجوبة مقابلات هندسة البرمجيات'
        : 'Structured technical interview Q&A for engineers',
    description:
      locale === 'ar'
        ? 'منصة دراسة مفتوحة المصدر تغطي Frontend وBackend وDevOps مع دعم كامل للعربية واتجاه RTL.'
        : SITE_CONFIG.description,
    alternates: {
      canonical: path,
      languages: {
        en: '/en',
        ar: '/ar',
        'x-default': '/en',
      },
    },
    openGraph: {
      title: SITE_CONFIG.name,
      description: SITE_CONFIG.description,
      url: absoluteUrl(path),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
    },
  };
}

export function buildTrackMetadata(track: TrackSummary, locale: Locale): Metadata {
  const title = pickLocalized(track.config.title, locale);
  const description = pickLocalized(track.config.description, locale);
  const path = `/${locale}/${track.config.slug}`;

  return {
    title: locale === 'ar' ? `مسار ${title}` : `${title} Interview Q&A`,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: `/en/${track.config.slug}`,
        ar: `/ar/${track.config.slug}`,
        'x-default': `/en/${track.config.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
    },
  };
}

export function buildCategoryMetadata(
  track: TrackConfig,
  category: CategorySummary,
  locale: Locale,
): Metadata {
  const catTitle = pickLocalized(category.config.title, locale);
  const trackTitle = pickLocalized(track.title, locale);
  const path = `/${locale}/${track.slug}/${category.config.slug}`;
  const description =
    locale === 'ar'
      ? `${category.questionCount} سؤال مقابلة في قسم ${catTitle} ضمن مسار ${trackTitle}.`
      : `${category.questionCount} interview questions covering ${catTitle} in the ${trackTitle} track.`;

  return {
    title: `${catTitle} — ${trackTitle}`,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: `/en/${track.slug}/${category.config.slug}`,
        ar: `/ar/${track.slug}/${category.config.slug}`,
        'x-default': `/en/${track.slug}/${category.config.slug}`,
      },
    },
    openGraph: {
      title: `${catTitle} — ${trackTitle}`,
      description,
      url: absoluteUrl(path),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
    },
  };
}

export function buildFlashcardsMetadata(
  locale: Locale,
  title: string,
  description: string,
): Metadata {
  const path = `/${locale}/flashcards`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/flashcards',
        ar: '/ar/flashcards',
        'x-default': '/en/flashcards',
      },
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
    },
  };
}

export function buildSavedMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: {
      index: false,
      follow: true,
    },
  };
}

/**
 * Implements Architecture Blueprint v8 Section 7.5 SEO matrix strictly:
 * - /en without ar.mdx: index, self-canonical, en + x-default (NO ar)
 * - /ar fallback: noindex, follow, OMIT canonical & hreflang
 * - /en or /ar with genuine translation: index, self-canonical, en + ar + x-default
 */
export function buildQuestionMetadata(
  question: Pick<
    ResolvedQuestion,
    | 'track'
    | 'category'
    | 'slug'
    | 'uiLocale'
    | 'contentLocale'
    | 'isFallback'
    | 'hasArabicTranslation'
    | 'frontmatter'
  >,
): Metadata {
  const basePath = `/${question.track.slug}/${question.category.slug}/${question.slug}`;
  const enPath = `/en${basePath}`;
  const arPath = `/ar${basePath}`;
  const currentPath = `/${question.uiLocale}${basePath}`;

  if (question.isFallback) {
    return {
      title: question.frontmatter.title,
      description: question.frontmatter.summary,
      robots: {
        index: false,
        follow: true,
      },
      openGraph: {
        title: question.frontmatter.title,
        description: question.frontmatter.summary,
        url: absoluteUrl(currentPath),
        locale: 'en_US',
        type: 'article',
      },
    };
  }

  const languages: Record<string, string> = question.hasArabicTranslation
    ? { en: enPath, ar: arPath, 'x-default': enPath }
    : { en: enPath, 'x-default': enPath };

  return {
    title: question.frontmatter.title,
    description: question.frontmatter.summary,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: currentPath,
      languages,
    },
    openGraph: {
      title: question.frontmatter.title,
      description: question.frontmatter.summary,
      url: absoluteUrl(currentPath),
      locale: question.contentLocale === 'ar' ? 'ar_EG' : 'en_US',
      type: 'article',
    },
  };
}

export function buildQuestionJsonLd(
  question: ResolvedQuestion,
  category: CategoryConfig,
): Record<string, unknown> {
  const url = absoluteUrl(
    `/${question.uiLocale}/${question.track.slug}/${category.slug}/${question.slug}`,
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'QAPage',
    inLanguage: question.contentLocale,
    url,
    mainEntity: {
      '@type': 'Question',
      name: question.frontmatter.title,
      text: question.frontmatter.title,
      answerCount: 1,
      acceptedAnswer: {
        '@type': 'Answer',
        text: question.frontmatter.summary,
        url,
      },
    },
  };
}

export function buildSitemapEntries(
  tracks: TrackSummary[],
  questions: QuestionListItem[],
): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl('/en'),
      alternates: {
        languages: {
          en: absoluteUrl('/en'),
          ar: absoluteUrl('/ar'),
          'x-default': absoluteUrl('/en'),
        },
      },
    },
    {
      url: absoluteUrl('/ar'),
      alternates: {
        languages: {
          en: absoluteUrl('/en'),
          ar: absoluteUrl('/ar'),
          'x-default': absoluteUrl('/en'),
        },
      },
    },
    {
      url: absoluteUrl('/en/flashcards'),
      alternates: {
        languages: {
          en: absoluteUrl('/en/flashcards'),
          ar: absoluteUrl('/ar/flashcards'),
          'x-default': absoluteUrl('/en/flashcards'),
        },
      },
    },
    {
      url: absoluteUrl('/ar/flashcards'),
      alternates: {
        languages: {
          en: absoluteUrl('/en/flashcards'),
          ar: absoluteUrl('/ar/flashcards'),
          'x-default': absoluteUrl('/en/flashcards'),
        },
      },
    },
  ];

  for (const track of tracks) {
    const enTrackUrl = absoluteUrl(`/en/${track.config.slug}`);
    const arTrackUrl = absoluteUrl(`/ar/${track.config.slug}`);
    const trackAlts = { en: enTrackUrl, ar: arTrackUrl, 'x-default': enTrackUrl };
    entries.push(
      { url: enTrackUrl, alternates: { languages: trackAlts } },
      { url: arTrackUrl, alternates: { languages: trackAlts } },
    );

    for (const cat of track.categories) {
      const enCatUrl = absoluteUrl(`/en/${track.config.slug}/${cat.config.slug}`);
      const arCatUrl = absoluteUrl(`/ar/${track.config.slug}/${cat.config.slug}`);
      const catAlts = { en: enCatUrl, ar: arCatUrl, 'x-default': enCatUrl };
      entries.push(
        { url: enCatUrl, alternates: { languages: catAlts } },
        { url: arCatUrl, alternates: { languages: catAlts } },
      );
    }
  }

  for (const q of questions) {
    const enUrl = absoluteUrl(`/en/${q.track}/${q.category}/${q.slug}`);
    if (q.hasArabicTranslation) {
      const arUrl = absoluteUrl(`/ar/${q.track}/${q.category}/${q.slug}`);
      const qAlts = { en: enUrl, ar: arUrl, 'x-default': enUrl };
      entries.push(
        { url: enUrl, lastModified: q.meta.updatedAt, alternates: { languages: qAlts } },
        { url: arUrl, lastModified: q.meta.updatedAt, alternates: { languages: qAlts } },
      );
    } else {
      entries.push({
        url: enUrl,
        lastModified: q.meta.updatedAt,
        alternates: { languages: { en: enUrl, 'x-default': enUrl } },
      });
    }
  }

  return entries;
}
