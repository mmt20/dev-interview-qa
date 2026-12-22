import { z } from 'zod';

// Prevent Zod v4's JIT `Function("")` probe from triggering CSP eval violations in browsers.
z.config({ jitless: true });

const DifficultyLevelRef = z.enum(['junior', 'mid', 'senior']);

export const SearchIndexEntrySchema = z.object({
  id: z.string().regex(/^(fe|be|do)-[a-z0-9]+-[a-z0-9-]+$/),
  track: z.enum(['frontend', 'backend', 'devops']),
  category: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  level: DifficultyLevelRef,
  title: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)),
  hasTranslation: z.boolean(),
  hasDiagram: z.boolean(),
});

export const SearchIndexFileSchema = z.object({
  schemaVersion: z.literal(1),
  locale: z.enum(['en', 'ar']),
  generatedAt: z.string().datetime(),
  entries: z.array(SearchIndexEntrySchema),
});

export type SearchIndexEntry = z.infer<typeof SearchIndexEntrySchema>;
export type SearchIndexFile = z.infer<typeof SearchIndexFileSchema>;
