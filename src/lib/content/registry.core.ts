import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { LOCALES, type Locale } from '@/config/locales';
import { getDirection, isLocale } from '@/lib/i18n';
import { sanitizeSvg } from '@/lib/mdx/svg-sanitizer.core';
import {
  InteractiveDiagramSpecSchema,
  type InteractiveDiagramSpec,
} from '@/schemas/diagram.schema';
import {
  LocalizedFrontmatterSchema,
  type LocalizedFrontmatter,
} from '@/schemas/frontmatter.schema';
import {
  QuestionMetaSchema,
  type DifficultyLevel,
  type QuestionMeta,
} from '@/schemas/question-meta.schema';
import {
  TracksConfigSchema,
  type CategoryConfig,
  type TrackConfig,
  type TracksConfig,
} from '@/schemas/track.schema';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const TRACKS_PATH = path.join(CONTENT_DIR, 'tracks.json');

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export interface QuestionListItem {
  id: string;
  track: TrackConfig['slug'];
  category: string;
  slug: string;
  order: number;
  level: DifficultyLevel;
  tags: string[];
  hasArabicTranslation: boolean;
  hasDiagram: boolean;
  readMinutes: { en: number; ar: number | null };
  enFrontmatter: LocalizedFrontmatter;
  arFrontmatter: LocalizedFrontmatter | null;
  meta: QuestionMeta;
}

export interface CategorySummary {
  config: CategoryConfig;
  trackSlug: TrackConfig['slug'];
  questionCount: number;
  arabicCount: number;
  diagramCount: number;
  questionIds: string[];
  levels: Record<DifficultyLevel, number>;
}

export interface TrackSummary {
  config: TrackConfig;
  categoryCount: number;
  questionCount: number;
  arabicCount: number;
  categories: CategorySummary[];
}

export interface SiblingQuestionLink {
  track: TrackConfig['slug'];
  category: string;
  slug: string;
  title: string;
  hasArabicTranslation: boolean;
}

export interface ResolvedQuestion {
  meta: QuestionMeta;
  track: TrackConfig;
  category: CategoryConfig;
  slug: string;
  uiLocale: Locale;
  uiDir: 'ltr' | 'rtl';
  contentLocale: Locale;
  contentDir: 'ltr' | 'rtl';
  isFallback: boolean;
  hasArabicTranslation: boolean;
  indexable: boolean;
  frontmatter: LocalizedFrontmatter;
  mdxBody: string;
  diagrams: {
    interactive: Record<string, InteractiveDiagramSpec>;
    svg: Record<string, string>;
    mermaid: Record<string, string>;
  };
  prev: SiblingQuestionLink | null;
  next: SiblingQuestionLink | null;
  contentRelativeDir: string;
}

interface InternalQuestionRecord extends QuestionListItem {
  dirPath: string;
  enBody: string;
  arBody: string | null;
}

let cachedTracks: TracksConfig | null = null;
let cachedRecords: InternalQuestionRecord[] | null = null;

function shouldCache(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function getTracksConfig(): TracksConfig {
  if (cachedTracks && shouldCache()) {
    return cachedTracks;
  }
  const raw = JSON.parse(fs.readFileSync(TRACKS_PATH, 'utf8'));
  const parsed = TracksConfigSchema.parse(raw);
  cachedTracks = parsed;
  return parsed;
}

function loadAllRecords(): InternalQuestionRecord[] {
  if (cachedRecords && shouldCache()) {
    return cachedRecords;
  }
  const tracks = getTracksConfig().tracks;
  const records: InternalQuestionRecord[] = [];

  for (const track of tracks) {
    const trackDir = path.join(CONTENT_DIR, track.slug);
    if (!fs.existsSync(trackDir)) continue;

    for (const category of [...track.categories].sort((a, b) => a.order - b.order)) {
      const catDir = path.join(trackDir, category.slug);
      if (!fs.existsSync(catDir)) continue;

      const catRecords: InternalQuestionRecord[] = [];
      for (const entry of fs.readdirSync(catDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const slug = entry.name;
        const qDir = path.join(catDir, slug);
        const metaPath = path.join(qDir, 'meta.json');
        const enPath = path.join(qDir, 'en.mdx');
        if (!fs.existsSync(metaPath) || !fs.existsSync(enPath)) continue;

        const meta = QuestionMetaSchema.parse(JSON.parse(fs.readFileSync(metaPath, 'utf8')));
        const enParsed = matter(fs.readFileSync(enPath, 'utf8'));
        const enFrontmatter = LocalizedFrontmatterSchema.parse(enParsed.data);

        const arPath = path.join(qDir, 'ar.mdx');
        let arFrontmatter: LocalizedFrontmatter | null = null;
        let arBody: string | null = null;
        if (fs.existsSync(arPath)) {
          const arParsed = matter(fs.readFileSync(arPath, 'utf8'));
          arFrontmatter = LocalizedFrontmatterSchema.parse(arParsed.data);
          arBody = arParsed.content;
        }

        catRecords.push({
          id: meta.id,
          track: track.slug,
          category: category.slug,
          slug,
          order: meta.order,
          level: meta.level,
          tags: meta.tags,
          hasArabicTranslation: arFrontmatter !== null,
          hasDiagram: meta.diagrams.length > 0,
          readMinutes: {
            en: estimateReadingMinutes(enParsed.content),
            ar: arBody !== null ? estimateReadingMinutes(arBody) : null,
          },
          enFrontmatter,
          arFrontmatter,
          meta,
          dirPath: qDir,
          enBody: enParsed.content,
          arBody,
        });
      }

      catRecords.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
      records.push(...catRecords);
    }
  }

  cachedRecords = records;
  return records;
}

export function getAllQuestions(): QuestionListItem[] {
  return loadAllRecords().map((rec) => ({
    id: rec.id,
    track: rec.track,
    category: rec.category,
    slug: rec.slug,
    order: rec.order,
    level: rec.level,
    tags: rec.tags,
    hasArabicTranslation: rec.hasArabicTranslation,
    hasDiagram: rec.hasDiagram,
    readMinutes: rec.readMinutes,
    enFrontmatter: rec.enFrontmatter,
    arFrontmatter: rec.arFrontmatter,
    meta: rec.meta,
  }));
}

export function getTrackSummaries(): TrackSummary[] {
  const tracks = [...getTracksConfig().tracks].sort((a, b) => a.order - b.order);
  const all = loadAllRecords();

  return tracks.map((track) => {
    const trackRecords = all.filter((r) => r.track === track.slug);
    const categories = [...track.categories]
      .sort((a, b) => a.order - b.order)
      .map((category) => {
        const catRecords = trackRecords.filter((r) => r.category === category.slug);
        const levels: Record<DifficultyLevel, number> = { junior: 0, mid: 0, senior: 0 };
        let arabicCount = 0;
        let diagramCount = 0;
        for (const r of catRecords) {
          levels[r.level] += 1;
          if (r.hasArabicTranslation) arabicCount += 1;
          if (r.hasDiagram) diagramCount += 1;
        }
        return {
          config: category,
          trackSlug: track.slug,
          questionCount: catRecords.length,
          arabicCount,
          diagramCount,
          questionIds: catRecords.map((r) => r.id),
          levels,
        };
      });

    return {
      config: track,
      categoryCount: categories.length,
      questionCount: trackRecords.length,
      arabicCount: trackRecords.filter((r) => r.hasArabicTranslation).length,
      categories,
    };
  });
}

export function getTrackBySlug(trackSlug: string): TrackSummary | null {
  return getTrackSummaries().find((t) => t.config.slug === trackSlug) ?? null;
}

export function getCategoryBySlug(
  trackSlug: string,
  categorySlug: string,
): { track: TrackConfig; category: CategorySummary; questions: QuestionListItem[] } | null {
  const trackSummary = getTrackBySlug(trackSlug);
  if (!trackSummary) return null;
  const category = trackSummary.categories.find((c) => c.config.slug === categorySlug);
  if (!category) return null;
  const questions = getAllQuestions().filter(
    (q) => q.track === trackSummary.config.slug && q.category === categorySlug,
  );
  return { track: trackSummary.config, category, questions };
}

export function getAllTrackParams(): Array<{ locale: Locale; track: string }> {
  const tracks = getTracksConfig().tracks;
  return LOCALES.flatMap((locale) => tracks.map((t) => ({ locale, track: t.slug })));
}

export function getAllCategoryParams(): Array<{ locale: Locale; track: string; category: string }> {
  const tracks = getTracksConfig().tracks;
  return LOCALES.flatMap((locale) =>
    tracks.flatMap((t) => t.categories.map((c) => ({ locale, track: t.slug, category: c.slug }))),
  );
}

export function getAllQuestionParams(): Array<{
  locale: Locale;
  track: string;
  category: string;
  slug: string;
}> {
  const records = loadAllRecords();
  return LOCALES.flatMap((locale) =>
    records.map((r) => ({
      locale,
      track: r.track,
      category: r.category,
      slug: r.slug,
    })),
  );
}

function toSiblingLink(record: InternalQuestionRecord, locale: Locale): SiblingQuestionLink {
  const fm = locale === 'ar' && record.arFrontmatter ? record.arFrontmatter : record.enFrontmatter;
  return {
    track: record.track,
    category: record.category,
    slug: record.slug,
    title: fm.title,
    hasArabicTranslation: record.hasArabicTranslation,
  };
}

export function resolveQuestion(
  locale: string,
  trackSlug: string,
  categorySlug: string,
  slug: string,
): ResolvedQuestion | null {
  if (!isLocale(locale)) return null;

  const tracks = getTracksConfig().tracks;
  const track = tracks.find((t) => t.slug === trackSlug);
  if (!track) return null;
  const category = track.categories.find((c) => c.slug === categorySlug);
  if (!category) return null;

  const allInTrack = loadAllRecords().filter((r) => r.track === track.slug);
  const idx = allInTrack.findIndex((r) => r.category === categorySlug && r.slug === slug);
  if (idx === -1) return null;

  const record = allInTrack[idx];
  if (!record) return null;

  const isArabic = locale === 'ar';
  const useArabic = isArabic && record.arFrontmatter !== null && record.arBody !== null;
  const isFallback = isArabic && !useArabic;

  const contentLocale: Locale = useArabic ? 'ar' : 'en';
  const frontmatter = useArabic
    ? (record.arFrontmatter as LocalizedFrontmatter)
    : record.enFrontmatter;
  const mdxBody = useArabic ? (record.arBody as string) : record.enBody;

  const interactive: Record<string, InteractiveDiagramSpec> = {};
  const svg: Record<string, string> = {};
  const mermaid: Record<string, string> = {};

  const diagramsDir = path.join(record.dirPath, 'diagrams');
  for (const entry of record.meta.diagrams) {
    const filePath = path.join(diagramsDir, entry.file);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (entry.type === 'interactive') {
      interactive[entry.file] = InteractiveDiagramSpecSchema.parse(JSON.parse(raw));
    } else if (entry.type === 'svg') {
      svg[entry.file] = sanitizeSvg(raw).sanitizedSvg;
    } else if (entry.type === 'mermaid') {
      mermaid[entry.file] = raw;
    }
  }

  const prevRec = idx > 0 ? allInTrack[idx - 1] : undefined;
  const nextRec = idx < allInTrack.length - 1 ? allInTrack[idx + 1] : undefined;

  return {
    meta: record.meta,
    track,
    category,
    slug: record.slug,
    uiLocale: locale,
    uiDir: getDirection(locale),
    contentLocale,
    contentDir: getDirection(contentLocale),
    isFallback,
    hasArabicTranslation: record.hasArabicTranslation,
    indexable: !isFallback,
    frontmatter,
    mdxBody,
    diagrams: { interactive, svg, mermaid },
    prev: prevRec ? toSiblingLink(prevRec, locale) : null,
    next: nextRec ? toSiblingLink(nextRec, locale) : null,
    contentRelativeDir: `content/${record.track}/${record.category}/${record.slug}`,
  };
}
