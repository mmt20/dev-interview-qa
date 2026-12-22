import { describe, expect, it } from 'vitest';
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
