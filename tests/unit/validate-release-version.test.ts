import { describe, expect, it } from 'vitest';
import {
  determineRequiredBump,
  validateReleaseTarget,
} from '../../scripts/validate-release-version';

describe('determineRequiredBump', () => {
  it('prioritizes breaking changes as MAJOR', () => {
    expect(determineRequiredBump(['feat: add search', 'fix!: change meta format'])).toBe('major');
    expect(
      determineRequiredBump(['docs: update readme\n\nBREAKING CHANGE: renamed ID field']),
    ).toBe('major');
  });

  it('maps feat commits to MINOR', () => {
    expect(determineRequiredBump(['fix: typo', 'feat(study): add filters'])).toBe('minor');
  });

  it('maps fix, perf, refactor, and docs to PATCH', () => {
    expect(determineRequiredBump(['fix: broken link'])).toBe('patch');
    expect(determineRequiredBump(['perf: lazy load mermaid'])).toBe('patch');
    expect(determineRequiredBump(['refactor: simplify resolver'])).toBe('patch');
    expect(determineRequiredBump(['docs: update contributing'])).toBe('patch');
  });

  it('returns none when only maintenance commits exist', () => {
    expect(determineRequiredBump(['chore: bump devDep', 'ci: tweak cache'])).toBe('none');
  });
});

describe('validateReleaseTarget', () => {
  it('permits initial v0.1.0 or v1.0.0 baseline when no prior tag exists', () => {
    expect(validateReleaseTarget('v0.1.0', null, ['feat: initial app'])).toEqual({ ok: true });
    expect(validateReleaseTarget('v1.0.0', null, ['feat: initial app'])).toEqual({ ok: true });
    expect(validateReleaseTarget('v0.0.1', null, ['feat: initial app']).ok).toBe(false);
    expect(validateReleaseTarget('v2.0.0', null, ['feat: initial app']).ok).toBe(false);
  });

  it('accepts exact required bumps', () => {
    expect(validateReleaseTarget('v1.0.1', 'v1.0.0', ['fix: bug'])).toEqual({ ok: true });
    expect(validateReleaseTarget('v1.1.0', 'v1.0.0', ['feat: new track'])).toEqual({ ok: true });
    expect(validateReleaseTarget('v2.0.0', 'v1.1.0', ['feat!: breaking'])).toEqual({ ok: true });
  });

  it('rejects under-bumped, over-bumped, non-monotonic, invalid, and empty releases', () => {
    expect(validateReleaseTarget('1.0.1', 'v1.0.0', ['fix: bug']).ok).toBe(false);
    expect(validateReleaseTarget('v1.0.0', 'v1.0.0', ['fix: bug']).ok).toBe(false);
    expect(validateReleaseTarget('v1.0.1', 'v1.0.0', ['feat: new']).ok).toBe(false);
    expect(validateReleaseTarget('v1.1.0', 'v1.0.0', ['feat!: breaking']).ok).toBe(false);
    expect(validateReleaseTarget('v1.2.0', 'v1.0.0', ['feat: new']).ok).toBe(false);
    expect(validateReleaseTarget('v1.0.1', 'v1.0.0', ['chore: deps']).ok).toBe(false);
  });
});
