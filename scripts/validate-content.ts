import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');
const SRC_CONTENT_DIR = path.join(ROOT, 'src', 'content');

if (fs.existsSync(SRC_CONTENT_DIR)) {
  console.error('[validate-content] ERROR: src/content/ must not exist. Keep content/ at root.');
  process.exit(1);
}

if (!fs.existsSync(CONTENT_DIR)) {
  console.log(
    '[validate-content] Phase 0 baseline: content/ not yet populated (activates in Phase 1).',
  );
  process.exit(0);
}

console.log('[validate-content] content/ directory detected — full Zod/AST checks run in Phase 1.');
