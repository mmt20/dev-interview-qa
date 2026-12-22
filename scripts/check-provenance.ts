import fs from 'node:fs';
import path from 'node:path';
import { getAllQuestions } from '@/lib/content/registry.core';

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, 'docs', 'PROVENANCE_AUDIT.md');

interface TrackStats {
  total: number;
  withArabic: number;
  withReferences: number;
  withDiagrams: number;
  thirdPartyAssetCount: number;
}

function main() {
  const questions = getAllQuestions();
  const stats = new Map<string, TrackStats>();

  for (const q of questions) {
    const cur = stats.get(q.track) ?? {
      total: 0,
      withArabic: 0,
      withReferences: 0,
      withDiagrams: 0,
      thirdPartyAssetCount: 0,
    };
    cur.total += 1;
    if (q.hasArabicTranslation) cur.withArabic += 1;
    if (q.meta.references.length > 0) cur.withReferences += 1;
    if (q.meta.diagrams.length > 0) cur.withDiagrams += 1;
    cur.thirdPartyAssetCount += q.meta.thirdPartyAssets.length;
    stats.set(q.track, cur);
  }

  const fe = stats.get('frontend') ?? {
    total: 0,
    withArabic: 0,
    withReferences: 0,
    withDiagrams: 0,
    thirdPartyAssetCount: 0,
  };
  const be = stats.get('backend') ?? {
    total: 0,
    withArabic: 0,
    withReferences: 0,
    withDiagrams: 0,
    thirdPartyAssetCount: 0,
  };
  const doStats = stats.get('devops') ?? {
    total: 0,
    withArabic: 0,
    withReferences: 0,
    withDiagrams: 0,
    thirdPartyAssetCount: 0,
  };

  const today = new Date().toISOString().slice(0, 10);
  const report = [
    '# Pre-Release Provenance Audit',
    '',
    `- **Generated:** ${today}`,
    '- **License Model:** MIT (`LICENSE` — code) + CC BY 4.0 (`LICENSE-CONTENT` — original content & diagrams)',
    '',
    '## Content Inventory Summary',
    '',
    '| Track | Questions | AR Translations | With `references` | Interactive Diagrams | `thirdPartyAssets` | Origin |',
    '| --- | ---: | ---: | ---: | ---: | ---: | --- |',
    `| Frontend | ${fe.total} | ${fe.withArabic} | ${fe.withReferences} | ${fe.withDiagrams} | ${fe.thirdPartyAssetCount} | Migrated from HTML source |`,
    `| Backend | ${be.total} | ${be.withArabic} | ${be.withReferences} | ${be.withDiagrams} | ${be.thirdPartyAssetCount} | Authored in Phase 4 |`,
    `| DevOps | ${doStats.total} | ${doStats.withArabic} | ${doStats.withReferences} | ${doStats.withDiagrams} | ${doStats.thirdPartyAssetCount} | Authored in Phase 4 |`,
    '',
    '## Blocking Pre-Release Checklist (Blueprint §11.5)',
    '',
    `- [ ] **Ownership / Permission Gate (BLOCKING):** Verify copyright ownership or compatible redistribution/adaptation permission for all **${fe.total}** migrated Frontend questions, **${fe.withArabic}** Arabic translations, and **${fe.withDiagrams}** diagrams before publishing under CC BY 4.0. Rewrite or exclude any unverified item.`,
    `- [ ] **Frontend References Backfill:** Populate authoritative \`references\` in \`meta.json\` for migrated Frontend items (currently ${fe.withReferences}/${fe.total}).`,
    '- [ ] **Originality Review:** Spot-check migrated prose and diagrams against third-party sources; rewrite any overly close passages.',
    '- [ ] **Third-Party Registry:** Confirm fonts, icons, and any non-original assets are recorded in `docs/THIRD_PARTY_LICENSES.md`.',
    '- [ ] **Maintainer Sign-off:** Record explicit approval before switching repository visibility to public and tagging `v1.0.0`.',
    '',
  ].join('\n');

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, report, 'utf8');
  console.log(
    `[check-provenance] Wrote ${OUT_PATH} (${questions.length} total questions: FE=${fe.total}, BE=${be.total}, DO=${doStats.total}).`,
  );
}

main();
