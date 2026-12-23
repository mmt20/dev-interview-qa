import { describe, expect, it } from 'vitest';
import { getAllQuestions, getTrackBySlug, getTracksConfig } from '@/lib/content/registry.core';
import {
  buildCategoryPageData,
  buildQuestionCatalogData,
  buildQuestionTocItems,
  buildTrackPageData,
  groupQuestionIdsByTrack,
  localizeQuestionItem,
  selectBalancedFeaturedQuestions,
} from '@/lib/content/view-models.core';

describe('page view-model builders', () => {
  it('localizes question items for EN, AR translated, and AR fallback', () => {
    const questions = getAllQuestions();
    const closure = questions.find((q) => q.id === 'fe-js-closure');
    expect(closure).toBeDefined();
    if (!closure) return;

    const enView = localizeQuestionItem(closure, 'en');
    expect(enView.contentLocale).toBe('en');
    expect(enView.contentDir).toBe('ltr');
    expect(enView.showUntranslatedBadge).toBe(false);
    expect(enView.href).toBe('/en/frontend/javascript/closure');

    const arView = localizeQuestionItem(closure, 'ar');
    expect(arView.contentLocale).toBe('ar');
    expect(arView.contentDir).toBe('rtl');
    expect(arView.showUntranslatedBadge).toBe(false);
    expect(arView.href).toBe('/ar/frontend/javascript/closure');

    const fallback = { ...closure, hasArabicTranslation: false, arFrontmatter: null };
    const arFallbackView = localizeQuestionItem(fallback, 'ar');
    expect(arFallbackView.contentLocale).toBe('en');
    expect(arFallbackView.contentDir).toBe('ltr');
    expect(arFallbackView.showUntranslatedBadge).toBe(true);
    expect(arFallbackView.title).toBe(closure.enFrontmatter.title);
  });

  it('balances featured diagram questions round-robin across tracks', () => {
    const featured = selectBalancedFeaturedQuestions(getAllQuestions(), 6);
    expect(featured).toHaveLength(6);
    expect(featured.every((q) => q.hasDiagram)).toBe(true);
    const firstThreeTracks = featured.slice(0, 3).map((q) => q.track);
    expect(firstThreeTracks).toEqual(['frontend', 'backend', 'devops']);
  });

  it('groups question IDs by track', () => {
    const grouped = groupQuestionIdsByTrack(getAllQuestions());
    expect(grouped.get('frontend')?.length).toBeGreaterThan(0);
    expect(grouped.get('backend')?.length).toBeGreaterThan(0);
    expect(grouped.get('devops')?.length).toBeGreaterThan(0);
  });

  it('builds track and category page data cleanly including prev/next boundaries', () => {
    const allQuestions = getAllQuestions();
    const backend = getTrackBySlug('backend');
    expect(backend).not.toBeNull();
    if (!backend) return;

    const trackData = buildTrackPageData(backend, allQuestions, 'en');
    expect(
      trackData.levelCounts.junior + trackData.levelCounts.mid + trackData.levelCounts.senior,
    ).toBe(trackData.trackQuestionIds.length);
    expect(trackData.categoryItems.length).toBe(backend.categories.length);

    const firstCat = backend.categories[0];
    expect(firstCat).toBeDefined();
    if (!firstCat) return;
    const catQuestions = allQuestions.filter(
      (q) => q.track === 'backend' && q.category === firstCat.config.slug,
    );
    const catData = buildCategoryPageData(
      backend.config,
      firstCat,
      catQuestions,
      backend.categories,
      'en',
    );
    expect(catData.prevCategory).toBeNull();
    expect(catData.nextCategory).not.toBeNull();
    expect(catData.catIndex).toBe(1);
    expect(catData.totalReadMinutes).toBeGreaterThan(0);
    expect(catData.rows).toHaveLength(catQuestions.length);
  });

  it('builds shared catalog data and conditional TOC items', () => {
    const catalog = buildQuestionCatalogData(getAllQuestions(), getTracksConfig().tracks, 'en');
    expect(catalog.trackOptions.map((t) => t.slug)).toEqual(['frontend', 'backend', 'devops']);
    expect(catalog.entries.length).toBe(getAllQuestions().length);

    const toc = buildQuestionTocItems(
      [{ id: 'intro', text: 'Intro' }],
      { seniorInsight: 'Senior', followUps: 'Follow-ups', references: 'Refs' },
      { hasFollowUps: false, hasReferences: true },
    );
    expect(toc.map((t) => t.id)).toEqual(['intro', 'senior-insight-heading', 'references-heading']);
  });
});
