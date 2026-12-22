import { describe, expect, it } from 'vitest';
import {
  extractLatestChangelogVersion,
  formatBuildId,
  resolveReleaseVersion,
} from '@/lib/build-info/resolve.core';
import { BuildInfoSchema } from '@/schemas/build-info.schema';

describe('BuildInfoSchema', () => {
  it('accepts valid CI build metadata', () => {
    const parsed = BuildInfoSchema.parse({
      schemaVersion: 1,
      version: '1.2.3',
      commitSha: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0',
      commitShortSha: 'a1b2c3d',
      branch: 'main',
      runNumber: 42,
      buildId: '1.2.3+build.42.a1b2c3d',
      builtAt: '2026-12-22T10:00:00.000Z',
    });

    expect(parsed.runNumber).toBe(42);
    expect(parsed.version).toBe('1.2.3');
  });

  it('accepts local development metadata with null runNumber', () => {
    const parsed = BuildInfoSchema.parse({
      schemaVersion: 1,
      version: '0.0.0-unreleased',
      commitSha: 'local-dev',
      commitShortSha: 'local-dev',
      branch: 'main',
      runNumber: null,
      buildId: '0.0.0-unreleased+local.local-dev',
      builtAt: '2026-12-22T10:00:00.000Z',
    });

    expect(parsed.runNumber).toBeNull();
  });

  it('rejects invalid semantic versions', () => {
    expect(() =>
      BuildInfoSchema.parse({
        schemaVersion: 1,
        version: 'v1.2.3',
        commitSha: 'local-dev',
        commitShortSha: 'local-dev',
        branch: 'main',
        runNumber: null,
        buildId: 'bad',
        builtAt: '2026-12-22T10:00:00.000Z',
      }),
    ).toThrow();
  });
});

describe('build-info resolution helpers', () => {
  it('extracts the newest SemVer version from CHANGELOG.md while skipping Unreleased', () => {
    const changelog = `# Changelog

## [Unreleased]

### Features
- pending change

## [0.2.0] - 2026-12-30

### Features
- new feature

## [0.1.0] - 2026-12-23
`;
    expect(extractLatestChangelogVersion(changelog)).toBe('0.2.0');
    expect(extractLatestChangelogVersion('# Changelog\n\nNo releases yet.')).toBeNull();
    expect(extractLatestChangelogVersion('## [Unreleased]\n\n- WIP')).toBeNull();
  });

  it('prioritizes gitTag over CHANGELOG.md and falls back to unreleased', () => {
    const changelog = '## [0.1.0] - 2026-12-23\n';
    expect(resolveReleaseVersion({ gitTag: 'v1.2.3', changelogContent: changelog })).toBe('1.2.3');
    expect(resolveReleaseVersion({ gitTag: null, changelogContent: changelog })).toBe('0.1.0');
    expect(resolveReleaseVersion({ gitTag: null, changelogContent: '# Changelog\n' })).toBe(
      '0.0.0-unreleased',
    );
  });

  it('formats buildId for CI, Render, Vercel, and local builds', () => {
    expect(formatBuildId({ version: '0.1.0', commitShortSha: 'abc1234', runNumber: 7 })).toBe(
      '0.1.0+build.7.abc1234',
    );
    expect(
      formatBuildId({
        version: '0.1.0',
        commitShortSha: 'abc1234',
        runNumber: null,
        isRender: true,
      }),
    ).toBe('0.1.0+render.abc1234');
    expect(
      formatBuildId({
        version: '0.1.0',
        commitShortSha: 'abc1234',
        runNumber: null,
        isVercel: true,
      }),
    ).toBe('0.1.0+vercel.abc1234');
    expect(formatBuildId({ version: '0.1.0', commitShortSha: 'abc1234', runNumber: null })).toBe(
      '0.1.0+local.abc1234',
    );
  });
});
