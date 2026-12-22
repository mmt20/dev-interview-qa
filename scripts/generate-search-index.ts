import fs from 'node:fs';
import path from 'node:path';
import { LOCALES } from '@/config/locales';
import { getAllQuestions } from '@/lib/content/registry.core';
import { SearchIndexFileSchema, type SearchIndexEntry } from '@/schemas/search-index.schema';

const outDir = path.join(process.cwd(), 'public', 'search');
fs.mkdirSync(outDir, { recursive: true });

const questions = getAllQuestions();
const generatedAt = new Date().toISOString();

for (const locale of LOCALES) {
  const entries: SearchIndexEntry[] = questions.map((q) => {
    const useAr = locale === 'ar' && q.arFrontmatter !== null;
    const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
    return {
      id: q.id,
      track: q.track,
      category: q.category,
      slug: q.slug,
      level: q.level,
      title: fm.title,
      summary: fm.summary,
      tags: q.tags,
      hasTranslation: q.hasArabicTranslation,
      hasDiagram: q.hasDiagram,
    };
  });

  const payload = SearchIndexFileSchema.parse({
    schemaVersion: 1,
    locale,
    generatedAt,
    entries,
  });

  const outPath = path.join(outDir, `search-index.${locale}.json`);
  fs.writeFileSync(outPath, `${JSON.stringify(payload)}\n`, 'utf8');
}

console.log(
  `[generate-search-index] Wrote search-index.{en,ar}.json (${questions.length} entries each).`,
);
