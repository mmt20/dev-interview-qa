import type { Locale } from '@/config/locales';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getDisplayTags(tags: readonly string[], level: string, max = 3): string[] {
  const normalizedLevel = level.toLowerCase();
  return tags.filter((tag) => tag.toLowerCase() !== normalizedLevel).slice(0, max);
}

export function buildQuestionMarkdownPath(
  locale: Locale,
  track: string,
  category: string,
  slug: string,
): string {
  return `/md/${locale}/${track}/${category}/${slug}.md`;
}
