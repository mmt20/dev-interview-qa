import { describe, expect, it } from 'vitest';
import {
  FutureSchemaVersionError,
  migrateProgressPayload,
  previewProgressImport,
} from '@/features/progress/store/progress-import';
import {
  mergeProgressSnapshots,
  normalizeProgressSnapshot,
  parseStoredProgress,
  pruneArchivedIds,
  replaceProgressSnapshot,
} from '@/features/progress/store/progress-logic';

describe('progress store normalization, migration, and backup semantics', () => {
  it('normalizes all inconsistent (learned, leitnerBoxes) combinations non-destructively while keeping bookmarks independent', () => {
    const { snapshot, normalizedCount } = normalizeProgressSnapshot({
      learned: {
        'fe-js-a': true,
        'fe-js-b': true,
        'fe-js-c': false,
        'fe-js-d': false,
      },
      leitnerBoxes: {
        'fe-js-a': 1, // promote to 3
        // fe-js-b missing box -> promote to 3
        'fe-js-c': 3, // learned becomes true
        'fe-js-d': 2, // keep false + box 2
      },
      bookmarks: {
        'fe-js-a': true, // kept even though mastered
        'fe-js-d': false, // dropped cleanly
      },
    });

    expect(normalizedCount).toBe(3);
    expect(snapshot.learned).toEqual({
      'fe-js-a': true,
      'fe-js-b': true,
      'fe-js-c': true,
      'fe-js-d': false,
    });
    expect(snapshot.leitnerBoxes).toEqual({
      'fe-js-a': 3,
      'fe-js-b': 3,
      'fe-js-c': 3,
      'fe-js-d': 2,
    });
    expect(snapshot.bookmarks).toEqual({ 'fe-js-a': true });
  });

  it('migrates v1 backup payloads cleanly to v2 with empty bookmarks', () => {
    const migrated = migrateProgressPayload({
      schemaVersion: 1,
      exportedAt: '2026-12-22T12:00:00.000Z',
      learned: { 'fe-js-a': true },
      leitnerBoxes: { 'fe-js-a': 3 },
    });

    expect(migrated).toEqual({
      schemaVersion: 2,
      exportedAt: '2026-12-22T12:00:00.000Z',
      learned: { 'fe-js-a': true },
      leitnerBoxes: { 'fe-js-a': 3 },
      bookmarks: {},
    });
  });

  it('rejects unsupported future schemaVersion without losing data', () => {
    expect(() =>
      migrateProgressPayload({
        schemaVersion: 99,
        exportedAt: '2026-12-22T12:00:00.000Z',
        learned: {},
        leitnerBoxes: {},
      }),
    ).toThrow(FutureSchemaVersionError);
  });

  it('merges non-destructively via Math.max(localBox, importedBox) and unions bookmarks', () => {
    const merged = mergeProgressSnapshots(
      {
        learned: { 'fe-js-a': true, 'fe-js-b': false },
        leitnerBoxes: { 'fe-js-a': 3, 'fe-js-b': 1 },
        bookmarks: { 'fe-js-a': true },
      },
      {
        learned: { 'fe-js-a': false, 'fe-js-b': false, 'fe-js-c': true },
        leitnerBoxes: { 'fe-js-a': 1, 'fe-js-b': 2, 'fe-js-c': 0 },
        bookmarks: { 'fe-js-c': true },
      },
    );

    expect(merged.leitnerBoxes).toEqual({
      'fe-js-a': 3,
      'fe-js-b': 2,
      'fe-js-c': 3,
    });
    expect(merged.learned).toEqual({
      'fe-js-a': true,
      'fe-js-b': false,
      'fe-js-c': true,
    });
    expect(merged.bookmarks).toEqual({
      'fe-js-a': true,
      'fe-js-c': true,
    });
  });

  it('replaces local progress strictly with normalized imported snapshot', () => {
    const replaced = replaceProgressSnapshot({
      learned: { 'fe-js-x': true },
      leitnerBoxes: { 'fe-js-x': 0 },
      bookmarks: { 'fe-js-y': true },
    });
    expect(replaced.learned).toEqual({ 'fe-js-x': true });
    expect(replaced.leitnerBoxes).toEqual({ 'fe-js-x': 3 });
    expect(replaced.bookmarks).toEqual({ 'fe-js-y': true });
  });

  it('computes accurate dry-run import previews (including newlyBookmarkedCount) and prunes archived IDs', () => {
    const local = {
      learned: { 'fe-js-a': false, 'fe-js-old': true },
      leitnerBoxes: { 'fe-js-a': 1 as const, 'fe-js-old': 3 as const },
      bookmarks: { 'fe-js-old': true },
    };
    const validIds = new Set(['fe-js-a', 'fe-js-b']);
    const preview = previewProgressImport(
      local,
      {
        schemaVersion: 2,
        exportedAt: '2026-12-22T12:00:00.000Z',
        learned: { 'fe-js-a': true, 'fe-js-archived': true },
        leitnerBoxes: { 'fe-js-a': 2, 'fe-js-archived': 3 },
        bookmarks: { 'fe-js-b': true },
      },
      validIds,
    );

    expect(preview.validCount).toBe(2);
    expect(preview.newlyLearnedCount).toBe(1);
    expect(preview.newlyBookmarkedCount).toBe(1);
    expect(preview.boxUpgradeCount).toBe(1);
    expect(preview.normalizedCount).toBe(1);
    expect(preview.archivedIds).toEqual(['fe-js-archived']);

    const pruned = pruneArchivedIds(local, validIds);
    expect(pruned.learned).toEqual({ 'fe-js-a': false });
    expect(pruned.leitnerBoxes).toEqual({ 'fe-js-a': 1 });
    expect(pruned.bookmarks).toEqual({});
  });

  it('parses v1 and v2 localStorage snapshots with lightweight guards and drops malformed entries', () => {
    const parsed = parseStoredProgress({
      schemaVersion: 2,
      learned: {
        'fe-js-closure': true,
        'invalid id': true,
        'fe-js-bad': 'yes',
      },
      leitnerBoxes: {
        'fe-js-closure': 1,
        'fe-js-other': 2,
        'fe-js-overflow': 9,
      },
      bookmarks: {
        'fe-js-closure': true,
        'bad id': true,
        'fe-js-other': false,
      },
    });

    expect(parsed.learned).toEqual({
      'fe-js-closure': true,
      'fe-js-other': false,
    });
    expect(parsed.leitnerBoxes).toEqual({
      'fe-js-closure': 3,
      'fe-js-other': 2,
    });
    expect(parsed.bookmarks).toEqual({
      'fe-js-closure': true,
    });

    const parsedV1 = parseStoredProgress({
      schemaVersion: 1,
      learned: { 'fe-js-closure': true },
      leitnerBoxes: { 'fe-js-closure': 3 },
    });
    expect(parsedV1).toEqual({
      learned: { 'fe-js-closure': true },
      leitnerBoxes: { 'fe-js-closure': 3 },
      bookmarks: {},
    });

    expect(
      parseStoredProgress({
        schemaVersion: 99,
        learned: { 'fe-js-closure': true },
        leitnerBoxes: { 'fe-js-closure': 3 },
      }),
    ).toEqual({ learned: {}, leitnerBoxes: {}, bookmarks: {} });
  });
});
