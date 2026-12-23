import { describe, expect, it } from 'vitest';
import { getAllQuestions, getTrackSummaries, resolveQuestion } from '@/lib/content/registry.core';
import {
  buildFlashcardsMetadata,
  buildQuestionMetadata,
  buildSavedMetadata,
  buildSitemapEntries,
} from '@/lib/seo/metadata.core';

describe('content resolver and SEO matrix', () => {
  it('resolves migrated closure question in both EN and AR with genuine translation', () => {
    const en = resolveQuestion('en', 'frontend', 'javascript', 'closure');
    const ar = resolveQuestion('ar', 'frontend', 'javascript', 'closure');
    expect(en).not.toBeNull();
    expect(ar).not.toBeNull();
    expect(en?.isFallback).toBe(false);
    expect(en?.contentDir).toBe('ltr');
    expect(ar?.isFallback).toBe(false);
    expect(ar?.contentLocale).toBe('ar');
    expect(ar?.contentDir).toBe('rtl');
    expect(ar?.uiDir).toBe('rtl');
    expect(en?.diagrams.interactive['main.diagram.json']).toBeDefined();
  });

  it('returns null for invalid locales or unknown questions', () => {
    expect(resolveQuestion('fr', 'frontend', 'javascript', 'closure')).toBeNull();
    expect(resolveQuestion('en', 'frontend', 'javascript', 'does-not-exist')).toBeNull();
  });

  it('implements all 4 SEO metadata states per Blueprint §7.5', () => {
    const base = resolveQuestion('en', 'frontend', 'javascript', 'closure');
    expect(base).not.toBeNull();
    if (!base) return;

    // 1. /en without ar.mdx -> index, self-canonical, en + x-default (NO ar)
    const enOnly = buildQuestionMetadata({ ...base, hasArabicTranslation: false });
    expect(enOnly.robots).toEqual({ index: true, follow: true });
    expect(enOnly.alternates?.canonical).toBe('/en/frontend/javascript/closure');
    expect(enOnly.alternates?.languages).toEqual({
      en: '/en/frontend/javascript/closure',
      'x-default': '/en/frontend/javascript/closure',
    });

    // 2. /ar fallback -> noindex, follow, OMIT canonical & hreflang
    const arFallback = buildQuestionMetadata({
      ...base,
      uiLocale: 'ar',
      contentLocale: 'en',
      isFallback: true,
      hasArabicTranslation: false,
    });
    expect(arFallback.robots).toEqual({ index: false, follow: true });
    expect(arFallback.alternates).toBeUndefined();

    // 3. /en with ar.mdx -> reciprocal hreflang
    const enTranslated = buildQuestionMetadata({ ...base, hasArabicTranslation: true });
    expect(enTranslated.robots).toEqual({ index: true, follow: true });
    expect(enTranslated.alternates?.canonical).toBe('/en/frontend/javascript/closure');
    expect(enTranslated.alternates?.languages).toEqual({
      en: '/en/frontend/javascript/closure',
      ar: '/ar/frontend/javascript/closure',
      'x-default': '/en/frontend/javascript/closure',
    });

    // 4. /ar translated -> self-canonical AR + reciprocal hreflang
    const arTranslated = buildQuestionMetadata({
      ...base,
      uiLocale: 'ar',
      contentLocale: 'ar',
      isFallback: false,
      hasArabicTranslation: true,
    });
    expect(arTranslated.robots).toEqual({ index: true, follow: true });
    expect(arTranslated.alternates?.canonical).toBe('/ar/frontend/javascript/closure');
    expect(arTranslated.alternates?.languages).toEqual({
      en: '/en/frontend/javascript/closure',
      ar: '/ar/frontend/javascript/closure',
      'x-default': '/en/frontend/javascript/closure',
    });
  });

  it('excludes untranslated Arabic fallback URLs from sitemap entries', () => {
    const tracks = getTrackSummaries();
    const questions = getAllQuestions();
    const first = questions[0];
    expect(first).toBeDefined();
    if (!first) return;

    const synthetic = [{ ...first, slug: 'untranslated-sample', hasArabicTranslation: false }];
    const entries = buildSitemapEntries(tracks, synthetic);
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith('/en/frontend/javascript/untranslated-sample'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/ar/frontend/javascript/untranslated-sample'))).toBe(false);
  });

  it('builds flashcards and saved page metadata consistently', () => {
    const flashcards = buildFlashcardsMetadata('ar', 'البطاقات', 'مراجعة متباعدة');
    expect(flashcards.alternates?.canonical).toBe('/ar/flashcards');
    expect(flashcards.alternates?.languages).toEqual({
      en: '/en/flashcards',
      ar: '/ar/flashcards',
      'x-default': '/en/flashcards',
    });
    expect(flashcards.openGraph?.locale).toBe('ar_EG');

    const saved = buildSavedMetadata('Saved Questions', 'Bookmarked questions.');
    expect(saved.robots).toEqual({ index: false, follow: true });
  });
});
