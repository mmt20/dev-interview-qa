import { describe, expect, it } from 'vitest';
import { InteractiveDiagramSpecSchema } from '@/schemas/diagram.schema';
import { LocalizedFrontmatterSchema } from '@/schemas/frontmatter.schema';
import { ProgressExportSchema, ProgressExportV1Schema } from '@/schemas/progress-export.schema';
import { QuestionMetaSchema } from '@/schemas/question-meta.schema';
import { TracksConfigSchema } from '@/schemas/track.schema';

describe('shared Zod content schemas', () => {
  it('validates TracksConfigSchema', () => {
    const valid = {
      schemaVersion: 1,
      tracks: [
        {
          slug: 'frontend',
          idPrefix: 'fe',
          title: { en: 'Frontend', ar: 'الواجهة الأمامية' },
          description: { en: 'Frontend fundamentals' },
          icon: 'layout',
          order: 1,
          categories: [{ slug: 'javascript', title: { en: 'JavaScript' }, order: 1 }],
        },
      ],
    };
    expect(TracksConfigSchema.safeParse(valid).success).toBe(true);
  });

  it('enforces QuestionMetaSchema ID format and https:// references', () => {
    const base = {
      schemaVersion: 1 as const,
      id: 'fe-js-closure',
      level: 'mid' as const,
      tags: ['javascript', 'scope'],
      order: 1,
      diagrams: [],
      references: [
        {
          title: 'MDN Closures',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
          type: 'official-docs' as const,
        },
      ],
      thirdPartyAssets: [],
      createdAt: '2026-12-22',
      updatedAt: '2026-12-22',
    };
    expect(QuestionMetaSchema.safeParse(base).success).toBe(true);
    expect(QuestionMetaSchema.safeParse({ ...base, id: 'invalid-id' }).success).toBe(false);
    expect(
      QuestionMetaSchema.safeParse({
        ...base,
        references: [{ ...base.references[0], url: 'http://insecure.example/doc' }],
      }).success,
    ).toBe(false);
  });

  it('validates LocalizedFrontmatterSchema length bounds', () => {
    expect(
      LocalizedFrontmatterSchema.safeParse({
        title: 'Closure',
        summary:
          'A closure lets an inner function remember variables from its outer lexical scope.',
        seniorInsight:
          'Closures can retain detached DOM references if event listeners are not cleaned up.',
        followUps: ['How can closures cause memory leaks?'],
      }).success,
    ).toBe(true);
    expect(
      LocalizedFrontmatterSchema.safeParse({
        title: 'X',
        summary: 'Too short',
        seniorInsight: 'Short',
      }).success,
    ).toBe(false);
  });

  it('rejects unsafe SVG path data in InteractiveDiagramSpecSchema', () => {
    const base = {
      schemaVersion: 1 as const,
      id: 'demo',
      title: { en: 'Demo' },
      ariaLabel: { en: 'Demo diagram' },
      lanes: [
        {
          id: 'lane-1',
          steps: [{ id: 's0', title: { en: 'Step 1' }, explanation: { en: 'Explanation 1' } }],
        },
      ],
      scene: {
        kind: 'primitives' as const,
        viewBox: { width: 440, height: 160 },
        elements: [
          {
            kind: 'arrow' as const,
            id: 'a1',
            d: 'M10 10 H100',
            animateDot: true,
            activeSteps: [0],
          },
        ],
      },
    };
    expect(InteractiveDiagramSpecSchema.safeParse(base).success).toBe(true);
    expect(
      InteractiveDiagramSpecSchema.safeParse({
        ...base,
        scene: {
          ...base.scene,
          elements: [{ ...base.scene.elements[0], d: 'M10 10; url(evil)' }],
        },
      }).success,
    ).toBe(false);
  });

  it('validates ProgressExportSchema (v2) and ProgressExportV1Schema and rejects invalid Leitner box', () => {
    const validV1 = {
      schemaVersion: 1,
      exportedAt: '2026-12-22T12:00:00.000Z',
      learned: { 'fe-js-closure': true },
      leitnerBoxes: { 'fe-js-closure': 3 },
    };
    const validV2 = {
      schemaVersion: 2,
      exportedAt: '2026-12-22T12:00:00.000Z',
      learned: { 'fe-js-closure': true },
      leitnerBoxes: { 'fe-js-closure': 3 },
      bookmarks: { 'fe-js-closure': true },
    };
    expect(ProgressExportV1Schema.safeParse(validV1).success).toBe(true);
    expect(ProgressExportSchema.safeParse(validV2).success).toBe(true);
    expect(ProgressExportSchema.safeParse(validV1).success).toBe(false);
    expect(
      ProgressExportSchema.safeParse({
        ...validV2,
        leitnerBoxes: { 'fe-js-closure': 4 },
      }).success,
    ).toBe(false);
  });
});
