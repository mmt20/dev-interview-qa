import { z } from 'zod';

// Prevent Zod v4's JIT `Function("")` probe from triggering CSP eval violations in browsers.
z.config({ jitless: true });

export const CURRENT_PROGRESS_SCHEMA_VERSION = 2;
export const PROGRESS_STORAGE_KEY = 'interview-qa:progress:v2';
export const LEGACY_PROGRESS_STORAGE_KEY = 'interview-qa:progress:v1';

const QuestionIdKeySchema = z.string().regex(/^(fe|be|do)-[a-z0-9]+-[a-z0-9-]+$/);

export const LeitnerBoxSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);

export const ProgressExportV1Schema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().datetime(),
  learned: z.record(QuestionIdKeySchema, z.boolean()),
  leitnerBoxes: z.record(QuestionIdKeySchema, LeitnerBoxSchema),
});

export const ProgressExportSchema = z.object({
  schemaVersion: z.literal(CURRENT_PROGRESS_SCHEMA_VERSION),
  exportedAt: z.string().datetime(),
  learned: z.record(QuestionIdKeySchema, z.boolean()),
  leitnerBoxes: z.record(QuestionIdKeySchema, LeitnerBoxSchema),
  bookmarks: z.record(QuestionIdKeySchema, z.boolean()).default({}),
});

export type LeitnerBox = z.infer<typeof LeitnerBoxSchema>;
export type ProgressExport = z.infer<typeof ProgressExportSchema>;
