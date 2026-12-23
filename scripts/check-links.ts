import { extractUniqueReferenceUrls, runLinkAudit } from '../src/lib/content/link-check.core';
import { getAllQuestions } from '../src/lib/content/registry.core';

async function main() {
  const questions = getAllQuestions();
  const targets = extractUniqueReferenceUrls(questions);

  if (targets.length === 0) {
    console.log('[check-links] No external reference URLs found.');
    return;
  }

  console.log(
    `[check-links] Auditing ${targets.length} unique reference URL(s) across ${questions.length} questions...`,
  );

  const summary = await runLinkAudit(targets, {
    concurrency: 6,
    timeoutMs: 10_000,
  });

  const warnings = summary.results.filter((r) => r.classification === 'warn');
  const broken = summary.results.filter((r) => r.classification === 'broken');

  if (warnings.length > 0) {
    console.warn(`[check-links] WARNINGS (${warnings.length} bot-protected or rate-limited):`);
    for (const item of warnings) {
      console.warn(
        `  - [${item.status ?? 'ERR'} ${item.method}] ${item.url} (${item.questionIds.join(', ')})`,
      );
    }
  }

  if (broken.length > 0) {
    console.error(`[check-links] BROKEN (${broken.length}):`);
    for (const item of broken) {
      const detail = item.status !== null ? String(item.status) : (item.error ?? 'network error');
      console.error(`  - [${detail} ${item.method}] ${item.url} (${item.questionIds.join(', ')})`);
    }
    console.error(
      `[check-links] FAILED: ${summary.ok} ok, ${summary.warned} warned, ${summary.broken} broken (total ${summary.total}).`,
    );
    process.exit(1);
  }

  console.log(
    `[check-links] PASSED: ${summary.ok} ok, ${summary.warned} warned, 0 broken (total ${summary.total}).`,
  );
}

main().catch((err) => {
  console.error('[check-links] Unexpected error:', err);
  process.exit(1);
});
