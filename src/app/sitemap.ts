import type { MetadataRoute } from 'next';
import { getAllQuestions, getTrackSummaries } from '@/lib/content';
import { buildSitemapEntries } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries(getTrackSummaries(), getAllQuestions());
}
