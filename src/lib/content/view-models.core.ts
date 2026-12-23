import type { Locale } from '@/config/locales';
import { pickLocalized } from '@/lib/i18n';
import type { CategoryConfig, TrackConfig } from '@/schemas/track.schema';
import type { CategorySummary, QuestionListItem, TrackSummary } from './registry.core';

export interface LocalizedQuestionView {
  title: string;
  summary: string;
  seniorInsight: string;
  followUps: string[];
  readMinutes: number;
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  showUntranslatedBadge: boolean;
  href: string;
}

export function localizeQuestionItem(q: QuestionListItem, locale: Locale): LocalizedQuestionView {
  const useAr = locale === 'ar' && q.arFrontmatter !== null;
  const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
  const readMinutes = useAr && q.readMinutes.ar ? q.readMinutes.ar : q.readMinutes.en;
  return {
    title: fm.title,
    summary: fm.summary,
    seniorInsight: fm.seniorInsight,
    followUps: fm.followUps,
    readMinutes,
    contentLocale: useAr ? 'ar' : 'en',
    contentDir: useAr ? 'rtl' : 'ltr',
    showUntranslatedBadge: locale === 'ar' && !q.hasArabicTranslation,
    href: `/${locale}/${q.track}/${q.category}/${q.slug}`,
  };
}

export function groupQuestionIdsByTrack(questions: QuestionListItem[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const q of questions) {
    const existing = map.get(q.track) ?? [];
    existing.push(q.id);
    map.set(q.track, existing);
  }
  return map;
}

export function selectBalancedFeaturedQuestions(
  questions: QuestionListItem[],
  limit = 6,
): QuestionListItem[] {
  const byTrack = new Map<string, QuestionListItem[]>();
  for (const q of questions) {
    if (!q.hasDiagram) continue;
    const list = byTrack.get(q.track) ?? [];
    list.push(q);
    byTrack.set(q.track, list);
  }

  const orderedTracks = ['frontend', 'backend', 'devops', ...byTrack.keys()];
  const uniqueTracks = [...new Set(orderedTracks)].filter((t) => (byTrack.get(t)?.length ?? 0) > 0);
  const selected: QuestionListItem[] = [];
  let round = 0;

  while (selected.length < limit) {
    let addedInRound = false;
    for (const track of uniqueTracks) {
      const candidate = byTrack.get(track)?.[round];
      if (candidate && selected.length < limit) {
        selected.push(candidate);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return selected;
}

export function buildTrackPageData(
  track: TrackSummary,
  allQuestions: QuestionListItem[],
  locale: Locale,
) {
  const trackTitle = pickLocalized(track.config.title, locale);
  const trackDesc = pickLocalized(track.config.description, locale);
  const trackQuestions = allQuestions.filter((q) => q.track === track.config.slug);
  const trackQuestionIds = trackQuestions.map((q) => q.id);
  const trackDiagramCount = trackQuestions.filter((q) => q.hasDiagram).length;

  const levelCounts = { junior: 0, mid: 0, senior: 0 };
  const questionsByCategory = new Map<string, QuestionListItem[]>();
  const categoryDiagramCounts = new Map<string, number>();

  for (const q of trackQuestions) {
    levelCounts[q.level] += 1;

    const existing = questionsByCategory.get(q.category) ?? [];
    existing.push(q);
    questionsByCategory.set(q.category, existing);

    if (q.hasDiagram) {
      categoryDiagramCounts.set(q.category, (categoryDiagramCounts.get(q.category) ?? 0) + 1);
    }
  }

  const trackTargets: Array<{ id: string; href: string; title: string }> = [];
  const categoryItems = track.categories.map((cat, index) => {
    const catTitle = pickLocalized(cat.config.title, locale);
    const catQuestions = questionsByCategory.get(cat.config.slug) ?? [];
    const previewSlice = catQuestions.slice(0, 3);
    const hasArPreview = locale === 'ar' && previewSlice.some((q) => q.arFrontmatter !== null);
    const previewTitles = previewSlice.map((q) => localizeQuestionItem(q, locale).title);

    for (const q of catQuestions) {
      const view = localizeQuestionItem(q, locale);
      trackTargets.push({
        id: q.id,
        href: view.href,
        title: view.title,
      });
    }

    return {
      slug: cat.config.slug,
      orderIndex: index + 1,
      href: `/${locale}/${track.config.slug}/${cat.config.slug}`,
      title: catTitle,
      questionCount: cat.questionCount,
      questionIds: catQuestions.map((q) => q.id),
      diagramCount: categoryDiagramCounts.get(cat.config.slug) ?? 0,
      levels: cat.levels,
      previewTitles,
      contentLocale: (hasArPreview ? 'ar' : 'en') as 'en' | 'ar',
      contentDir: (hasArPreview ? 'rtl' : 'ltr') as 'ltr' | 'rtl',
    };
  });

  return {
    trackTitle,
    trackDesc,
    trackQuestionIds,
    trackDiagramCount,
    levelCounts,
    trackTargets,
    categoryItems,
  };
}

export function buildCategoryPageData(
  track: TrackConfig,
  category: CategorySummary,
  questions: QuestionListItem[],
  allTrackCategories: CategorySummary[],
  locale: Locale,
) {
  const rawIdx = allTrackCategories.findIndex((c) => c.config.slug === category.config.slug);
  const catIndex = rawIdx >= 0 ? rawIdx + 1 : 0;
  const totalCategories = allTrackCategories.length;

  const toNavTarget = (idx: number) => {
    const entry = allTrackCategories[idx];
    if (!entry) return null;
    return {
      href: `/${locale}/${track.slug}/${entry.config.slug}`,
      title: pickLocalized(entry.config.title, locale),
      questionCount: entry.questionCount,
    };
  };

  const prevCategory = rawIdx > 0 ? toNavTarget(rawIdx - 1) : null;
  const nextCategory =
    rawIdx >= 0 && rawIdx < allTrackCategories.length - 1 ? toNavTarget(rawIdx + 1) : null;

  const trackTitle = pickLocalized(track.title, locale);
  const catTitle = pickLocalized(category.config.title, locale);
  const trackHref = `/${locale}/${track.slug}`;
  const questionIds = questions.map((q) => q.id);
  const diagramCount = questions.filter((q) => q.hasDiagram).length;

  const sidebarItems = allTrackCategories.map((entry, idx) => ({
    slug: entry.config.slug,
    orderIndex: idx + 1,
    href: `/${locale}/${track.slug}/${entry.config.slug}`,
    title: pickLocalized(entry.config.title, locale),
    questionCount: entry.questionCount,
    questionIds: entry.questionIds,
    diagramCount: entry.diagramCount,
  }));

  const questionTargets = questions.map((q) => {
    const view = localizeQuestionItem(q, locale);
    return {
      id: q.id,
      href: view.href,
      title: view.title,
    };
  });

  const rows = questions.map((q, index) => {
    const view = localizeQuestionItem(q, locale);
    return {
      id: q.id,
      orderIndex: index + 1,
      track: q.track,
      category: q.category,
      slug: q.slug,
      level: q.level,
      title: view.title,
      summary: view.summary,
      tags: q.tags,
      contentLocale: view.contentLocale,
      contentDir: view.contentDir,
      hasDiagram: q.hasDiagram,
      showUntranslatedBadge: view.showUntranslatedBadge,
      readMinutes: view.readMinutes,
    };
  });

  const totalReadMinutes = rows.reduce((sum, row) => sum + (row.readMinutes ?? 0), 0);

  return {
    trackTitle,
    catTitle,
    trackHref,
    catIndex,
    totalCategories,
    prevCategory,
    nextCategory,
    questionIds,
    diagramCount,
    totalReadMinutes,
    sidebarItems,
    questionTargets,
    rows,
  };
}

export function buildQuestionCatalogData(
  questions: QuestionListItem[],
  tracks: TrackConfig[],
  locale: Locale,
) {
  const trackMap = new Map(tracks.map((t) => [t.slug, t]));
  const categoryMaps = new Map<string, Map<string, CategoryConfig>>();
  for (const track of tracks) {
    categoryMaps.set(track.slug, new Map(track.categories.map((c) => [c.slug, c])));
  }

  const trackOptions = tracks
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((track) => ({
      slug: track.slug,
      title: pickLocalized(track.title, locale),
      href: `/${locale}/${track.slug}`,
    }));

  const entries = questions.map((q) => {
    const track = trackMap.get(q.track);
    const cat = categoryMaps.get(q.track)?.get(q.category);
    const view = localizeQuestionItem(q, locale);
    return {
      id: q.id,
      track: q.track,
      trackTitle: track ? pickLocalized(track.title, locale) : q.track,
      category: q.category,
      categoryTitle: cat ? pickLocalized(cat.title, locale) : q.category,
      slug: q.slug,
      level: q.level,
      title: view.title,
      summary: view.summary,
      tags: q.tags,
      seniorInsight: view.seniorInsight,
      followUps: view.followUps,
      contentLocale: view.contentLocale,
      contentDir: view.contentDir,
      hasArabicTranslation: q.hasArabicTranslation,
      hasDiagram: q.hasDiagram,
      showUntranslatedBadge: view.showUntranslatedBadge,
      readMinutes: view.readMinutes,
    };
  });

  return { trackOptions, entries };
}

export function buildQuestionSidebarItems(questions: QuestionListItem[], locale: Locale) {
  return questions.map((q, index) => {
    const view = localizeQuestionItem(q, locale);
    return {
      id: q.id,
      orderIndex: index + 1,
      level: q.level,
      href: view.href,
      title: view.title,
      contentLocale: view.contentLocale,
      contentDir: view.contentDir,
    };
  });
}

export function buildQuestionTocItems(
  headings: Array<{ id: string; text: string }>,
  labels: { seniorInsight: string; followUps: string; references: string },
  flags: { hasFollowUps: boolean; hasReferences: boolean },
) {
  return [
    ...headings,
    { id: 'senior-insight-heading', text: labels.seniorInsight },
    ...(flags.hasFollowUps ? [{ id: 'follow-ups-heading', text: labels.followUps }] : []),
    ...(flags.hasReferences ? [{ id: 'references-heading', text: labels.references }] : []),
  ];
}
