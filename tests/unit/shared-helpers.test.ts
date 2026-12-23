import { describe, expect, it } from 'vitest';
import { pickLocalized } from '@/lib/i18n';
import { buildQuestionMarkdownPath, getDisplayTags, isRecord } from '@/lib/utils/helpers';

describe('shared helpers', () => {
  it('pickLocalized returns Arabic when available and falls back to English', () => {
    expect(pickLocalized({ en: 'Frontend', ar: 'الواجهة الأمامية' }, 'ar')).toBe(
      'الواجهة الأمامية',
    );
    expect(pickLocalized({ en: 'Frontend' }, 'ar')).toBe('Frontend');
    expect(pickLocalized({ en: 'Frontend', ar: 'الواجهة الأمامية' }, 'en')).toBe('Frontend');
  });

  it('isRecord distinguishes plain objects from primitives, null, and arrays', () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord({ a: 1 })).toBe(true);
    expect(isRecord(null)).toBe(false);
    expect(isRecord(undefined)).toBe(false);
    expect(isRecord([])).toBe(false);
    expect(isRecord('text')).toBe(false);
    expect(isRecord(42)).toBe(false);
  });

  it('getDisplayTags excludes the question level case-insensitively and limits count', () => {
    expect(getDisplayTags(['scope', 'Mid', 'functions', 'closures', 'extra'], 'mid')).toEqual([
      'scope',
      'functions',
      'closures',
    ]);
    expect(getDisplayTags(['a', 'b', 'c'], 'senior', 2)).toEqual(['a', 'b']);
  });

  it('buildQuestionMarkdownPath creates canonical static Markdown export URLs', () => {
    expect(buildQuestionMarkdownPath('en', 'frontend', 'javascript', 'closure')).toBe(
      '/md/en/frontend/javascript/closure.md',
    );
    expect(buildQuestionMarkdownPath('ar', 'devops', 'cicd-releases', 'fast-ci')).toBe(
      '/md/ar/devops/cicd-releases/fast-ci.md',
    );
  });
});
