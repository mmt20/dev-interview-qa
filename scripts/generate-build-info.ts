import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { BuildInfoSchema, type BuildInfo } from '../src/schemas/build-info.schema';

function safeGit(args: string[]): string | null {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

function resolveVersion(): string {
  const tag = safeGit(['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*.[0-9]*.[0-9]*']);
  if (!tag) {
    return '0.0.0-unreleased';
  }
  return tag.startsWith('v') ? tag.slice(1) : tag;
}

function main() {
  const commitSha =
    process.env.GITHUB_SHA?.trim() ||
    process.env.RENDER_GIT_COMMIT?.trim() ||
    process.env.VERCEL_GIT_COMMIT_SHA?.trim() ||
    safeGit(['rev-parse', 'HEAD']) ||
    'local-dev';
  const commitShortSha = commitSha === 'local-dev' ? 'local-dev' : commitSha.slice(0, 7);
  const branch =
    process.env.GITHUB_REF_NAME?.trim() ||
    process.env.RENDER_GIT_BRANCH?.trim() ||
    process.env.VERCEL_GIT_COMMIT_REF?.trim() ||
    safeGit(['rev-parse', '--abbrev-ref', 'HEAD']) ||
    'local';

  const rawRunNumber = process.env.GITHUB_RUN_NUMBER?.trim();
  const parsedRunNumber =
    rawRunNumber && /^\d+$/.test(rawRunNumber) && Number(rawRunNumber) > 0
      ? Number(rawRunNumber)
      : null;

  const version = resolveVersion();
  const buildId =
    parsedRunNumber !== null
      ? `${version}+build.${parsedRunNumber}.${commitShortSha}`
      : `${version}+local.${commitShortSha}`;

  const payload: BuildInfo = BuildInfoSchema.parse({
    schemaVersion: 1,
    version,
    commitSha,
    commitShortSha,
    branch,
    runNumber: parsedRunNumber,
    buildId,
    builtAt: new Date().toISOString(),
  });

  const outDir = path.join(process.cwd(), '.build');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'build-info.json');
  const tmpPath = `${outPath}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, outPath);

  console.log(`[generate-build-info] Wrote ${outPath} (${payload.buildId})`);
}

main();
