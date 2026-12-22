import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { InteractiveDiagramSpecSchema } from '@/schemas/diagram.schema';
import { QuestionMetaSchema } from '@/schemas/question-meta.schema';

const ROOT = process.cwd();
const FRONTEND_DIR = path.join(ROOT, 'content', 'frontend');
const REPORT_PATH = path.join(ROOT, 'docs', 'MIGRATION_REPORT.md');

function collectQuestionDirs(): string[] {
  const dirs: string[] = [];
  for (const cat of fs.readdirSync(FRONTEND_DIR, { withFileTypes: true })) {
    if (!cat.isDirectory()) continue;
    const catPath = path.join(FRONTEND_DIR, cat.name);
    for (const q of fs.readdirSync(catPath, { withFileTypes: true })) {
      if (q.isDirectory()) dirs.push(path.join(catPath, q.name));
    }
  }
  return dirs;
}

describe('migrated frontend content parity', () => {
  it('contains 118 questions, 118 Arabic translations, and 11 interactive diagrams (53 steps)', () => {
    const qDirs = collectQuestionDirs();
    expect(qDirs).toHaveLength(118);

    const ids = new Set<string>();
    let arCount = 0;
    let diagramCount = 0;
    let totalSteps = 0;
    const levels = { junior: 0, mid: 0, senior: 0 };

    for (const dir of qDirs) {
      const meta = QuestionMetaSchema.parse(
        JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')),
      );
      expect(ids.has(meta.id)).toBe(false);
      ids.add(meta.id);
      levels[meta.level] += 1;

      expect(fs.existsSync(path.join(dir, 'en.mdx'))).toBe(true);
      if (fs.existsSync(path.join(dir, 'ar.mdx'))) arCount += 1;

      const diagPath = path.join(dir, 'diagrams', 'main.diagram.json');
      if (fs.existsSync(diagPath)) {
        const spec = InteractiveDiagramSpecSchema.parse(
          JSON.parse(fs.readFileSync(diagPath, 'utf8')),
        );
        diagramCount += 1;
        totalSteps += spec.lanes.reduce((sum, l) => sum + l.steps.length, 0);
      }
    }

    expect(arCount).toBe(118);
    expect(levels).toEqual({ junior: 39, mid: 44, senior: 35 });
    expect(diagramCount).toBe(11);
    expect(totalSteps).toBe(53);
  });

  it('has generated docs/MIGRATION_REPORT.md marking parity PASSED', () => {
    expect(fs.existsSync(REPORT_PATH)).toBe(true);
    const report = fs.readFileSync(REPORT_PATH, 'utf8');
    expect(report).toContain('PASSED (100% Parity)');
  });
});
