import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface SemVer {
  major: number;
  minor: number;
  patch: number;
}

export type BumpKind = 'major' | 'minor' | 'patch' | 'none';

const TAG_REGEX = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const BREAKING_HEADER_REGEX = /^[a-z]+(?:\([^)]+\))?!:/;
const BREAKING_FOOTER_REGEX = /(?:^|\n)BREAKING[ -]CHANGE:/;
const FEAT_REGEX = /^feat(?:\([^)]+\))?!?:/;
const PATCH_REGEX = /^(?:fix|perf|refactor|docs)(?:\([^)]+\))?!?:/;

export function parseSemVerTag(tag: string): SemVer | null {
  const match = TAG_REGEX.exec(tag.trim());
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

export function compareSemVer(a: SemVer, b: SemVer): number {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

export function determineRequiredBump(commitMessages: readonly string[]): BumpKind {
  let hasFeat = false;
  let hasPatch = false;

  for (const raw of commitMessages) {
    const msg = raw.trim();
    if (!msg) continue;
    const firstLine = msg.split('\n')[0] ?? '';

    if (BREAKING_HEADER_REGEX.test(firstLine) || BREAKING_FOOTER_REGEX.test(msg)) {
      return 'major';
    }
    if (FEAT_REGEX.test(firstLine)) {
      hasFeat = true;
    } else if (PATCH_REGEX.test(firstLine)) {
      hasPatch = true;
    }
  }

  if (hasFeat) return 'minor';
  if (hasPatch) return 'patch';
  return 'none';
}

export function validateReleaseTarget(
  targetTag: string,
  previousTag: string | null,
  commitMessages: readonly string[],
): { ok: true } | { ok: false; reason: string } {
  const target = parseSemVerTag(targetTag);
  if (!target) {
    return { ok: false, reason: `Invalid SemVer tag "${targetTag}". Expected vMAJOR.MINOR.PATCH.` };
  }

  if (!previousTag) {
    if (targetTag === 'v0.1.0' || targetTag === 'v1.0.0') {
      return { ok: true };
    }
    return {
      ok: false,
      reason: `No prior release tag found. Initial baseline release must be v0.1.0 or v1.0.0 (got ${targetTag}).`,
    };
  }

  const prev = parseSemVerTag(previousTag);
  if (!prev) {
    return { ok: false, reason: `Previous tag "${previousTag}" is not valid SemVer.` };
  }

  if (compareSemVer(target, prev) <= 0) {
    return {
      ok: false,
      reason: `Target ${targetTag} must be strictly greater than previous tag ${previousTag}.`,
    };
  }

  const required = determineRequiredBump(commitMessages);
  if (required === 'none') {
    return {
      ok: false,
      reason: `No releasable commits found since ${previousTag}.`,
    };
  }

  const expected: SemVer =
    required === 'major'
      ? { major: prev.major + 1, minor: 0, patch: 0 }
      : required === 'minor'
        ? { major: prev.major, minor: prev.minor + 1, patch: 0 }
        : { major: prev.major, minor: prev.minor, patch: prev.patch + 1 };

  if (compareSemVer(target, expected) !== 0) {
    return {
      ok: false,
      reason: `Commits since ${previousTag} require a ${required.toUpperCase()} bump to v${expected.major}.${expected.minor}.${expected.patch} (got ${targetTag}).`,
    };
  }

  return { ok: true };
}

function getArg(flag: string): string | null {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 ? (process.argv[idx + 1] ?? null) : null;
}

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

export function resolvePreviousTag(
  targetTag: string,
  runGit: (args: string[]) => string | null = safeGit,
): string | null {
  const tagCommit = runGit(['rev-list', '-n', '1', `refs/tags/${targetTag}`]);
  const headCommit = runGit(['rev-parse', 'HEAD']);

  if (tagCommit && headCommit && tagCommit === headCommit) {
    return runGit([
      'describe',
      '--tags',
      '--abbrev=0',
      '--match',
      'v[0-9]*.[0-9]*.[0-9]*',
      '--exclude',
      targetTag,
      'HEAD',
    ]);
  }

  return runGit(['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*.[0-9]*.[0-9]*', 'HEAD']);
}

function runCli() {
  const targetTag = getArg('--target');
  const checkChangelog = process.argv.includes('--check-changelog');

  if (!targetTag) {
    console.error('Usage: validate-release-version.ts --target vX.Y.Z [--check-changelog]');
    process.exit(1);
  }

  const previousTag = resolvePreviousTag(targetTag);

  const range = previousTag ? `${previousTag}..HEAD` : 'HEAD';
  const logRaw = safeGit(['log', range, '--format=%B%x1e']) ?? '';
  const commitMessages = logRaw
    .split('\x1e')
    .map((m) => m.trim())
    .filter(Boolean);

  const result = validateReleaseTarget(targetTag, previousTag, commitMessages);
  if (!result.ok) {
    console.error(`[validate-release-version] ERROR: ${result.reason}`);
    process.exit(1);
  }

  if (checkChangelog) {
    const changelogPath = path.join(process.cwd(), 'CHANGELOG.md');
    const changelog = fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, 'utf8') : '';
    const version = targetTag.slice(1);
    if (!changelog.includes(`## [${version}]`)) {
      console.error(`[validate-release-version] ERROR: CHANGELOG.md missing "## [${version}]".`);
      process.exit(1);
    }
    if (determineRequiredBump(commitMessages) === 'major' && !changelog.includes('Breaking')) {
      console.error(
        '[validate-release-version] ERROR: Breaking commits detected but CHANGELOG.md does not highlight Breaking Changes.',
      );
      process.exit(1);
    }
  }

  console.log(`[validate-release-version] PASSED for ${targetTag}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]).endsWith('validate-release-version.ts')) {
  runCli();
}
