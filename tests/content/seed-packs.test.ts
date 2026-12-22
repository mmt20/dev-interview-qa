import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveQuestion } from '@/lib/content/registry.core';
import { InteractiveDiagramSpecSchema } from '@/schemas/diagram.schema';
import { QuestionMetaSchema } from '@/schemas/question-meta.schema';

const ROOT = process.cwd();

function collectTrackQuestions(track: 'backend' | 'devops') {
  const trackDir = path.join(ROOT, 'content', track);
  const items: Array<{ category: string; slug: string; dir: string }> = [];
  for (const cat of fs.readdirSync(trackDir, { withFileTypes: true })) {
    if (!cat.isDirectory()) continue;
    const catDir = path.join(trackDir, cat.name);
    for (const q of fs.readdirSync(catDir, { withFileTypes: true })) {
      if (q.isDirectory()) {
        items.push({ category: cat.name, slug: q.name, dir: path.join(catDir, q.name) });
      }
    }
  }
  return items;
}

describe('Phase 4 Backend & DevOps seed packs', () => {
  it('validates 18 Backend seed questions (5 J / 7 M / 6 S), 4 diagrams, and https references', () => {
    const items = collectTrackQuestions('backend');
    expect(items).toHaveLength(18);
    const levels = { junior: 0, mid: 0, senior: 0 };
    let diagrams = 0;

    for (const item of items) {
      const meta = QuestionMetaSchema.parse(
        JSON.parse(fs.readFileSync(path.join(item.dir, 'meta.json'), 'utf8')),
      );
      expect(meta.references.length).toBeGreaterThanOrEqual(1);
      for (const ref of meta.references) {
        expect(ref.url.startsWith('https://')).toBe(true);
      }
      levels[meta.level] += 1;
      const diagPath = path.join(item.dir, 'diagrams', 'main.diagram.json');
      if (fs.existsSync(diagPath)) {
        InteractiveDiagramSpecSchema.parse(JSON.parse(fs.readFileSync(diagPath, 'utf8')));
        diagrams += 1;
      }
    }

    expect(levels).toEqual({ junior: 5, mid: 7, senior: 6 });
    expect(diagrams).toBe(4);
  });

  it('validates 18 DevOps seed questions (5 J / 8 M / 5 S), 4 diagrams, and https references', () => {
    const items = collectTrackQuestions('devops');
    expect(items).toHaveLength(18);
    const levels = { junior: 0, mid: 0, senior: 0 };
    let diagrams = 0;

    for (const item of items) {
      const meta = QuestionMetaSchema.parse(
        JSON.parse(fs.readFileSync(path.join(item.dir, 'meta.json'), 'utf8')),
      );
      expect(meta.references.length).toBeGreaterThanOrEqual(1);
      for (const ref of meta.references) {
        expect(ref.url.startsWith('https://')).toBe(true);
      }
      levels[meta.level] += 1;
      const diagPath = path.join(item.dir, 'diagrams', 'main.diagram.json');
      if (fs.existsSync(diagPath)) {
        InteractiveDiagramSpecSchema.parse(JSON.parse(fs.readFileSync(diagPath, 'utf8')));
        diagrams += 1;
      }
    }

    expect(levels).toEqual({ junior: 5, mid: 8, senior: 5 });
    expect(diagrams).toBe(4);
  });

  it('resolves untranslated Arabic Backend & DevOps routes as non-indexable English fallbacks', () => {
    const beAr = resolveQuestion(
      'ar',
      'backend',
      'databases-storage',
      'btree-indexing-and-query-plans',
    );
    expect(beAr?.isFallback).toBe(true);
    expect(beAr?.contentLocale).toBe('en');
    expect(beAr?.contentDir).toBe('ltr');
    expect(beAr?.uiDir).toBe('rtl');
    expect(beAr?.indexable).toBe(false);

    const doAr = resolveQuestion(
      'ar',
      'devops',
      'kubernetes-orchestration',
      'readiness-liveness-and-startup-probes',
    );
    expect(doAr?.isFallback).toBe(true);
    expect(doAr?.contentLocale).toBe('en');
    expect(doAr?.contentDir).toBe('ltr');
    expect(doAr?.uiDir).toBe('rtl');
    expect(doAr?.indexable).toBe(false);
  });
});
