import fs from 'node:fs';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'public', 'search');
fs.mkdirSync(outDir, { recursive: true });

for (const locale of ['en', 'ar']) {
  const outPath = path.join(outDir, `search-index.${locale}.json`);
  fs.writeFileSync(outPath, '[]\n', 'utf8');
}

console.log('[generate-search-index] Wrote baseline search-index.{en,ar}.json (Phase 0).');
