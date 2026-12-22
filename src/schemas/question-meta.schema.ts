import { z } from 'zod';

/**
 * Format: <track-prefix>-<category-short>-<topic-slug>
 * Example: fe-js-closure | be-db-acid-isolation | do-k8s-probes
 * Immutable once merged. Enforced globally unique by CI.
 */
export const QuestionIdSchema = z.string().regex(/^(fe|be|do)-[a-z0-9]+-[a-z0-9-]+$/, {
  message: 'Question ID must match ^(fe|be|do)-[a-z0-9]+-[a-z0-9-]+$.',
});

export const DifficultyLevelSchema = z.enum(['junior', 'mid', 'senior']);

export const ReferenceSchema = z.object({
  title: z.string().min(2).max(160),
  url: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), {
      message: 'Reference URLs must use https://',
    }),
  type: z.enum(['official-docs', 'spec', 'paper', 'article', 'book']),
});

export const ThirdPartyAssetSchema = z.object({
  asset: z.string().min(1),
  sourceUrl: z.string().url(),
  author: z.string().min(1),
  license: z.string().min(1),
  modifications: z.string().optional(),
});

export const DiagramManifestEntrySchema = z.object({
  key: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  type: z.enum(['interactive', 'svg', 'mermaid']),
  file: z.string().regex(/^[a-z0-9-]+\.(diagram\.json|svg|mmd)$/),
});

export const QuestionMetaSchema = z.object({
  schemaVersion: z.literal(1),
  id: QuestionIdSchema,
  level: DifficultyLevelSchema,
  tags: z
    .array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
    .min(1)
    .max(10),
  order: z.number().int().positive(),
  diagrams: z.array(DiagramManifestEntrySchema).default([]),
  references: z.array(ReferenceSchema).default([]),
  thirdPartyAssets: z.array(ThirdPartyAssetSchema).default([]),
  createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type QuestionId = z.infer<typeof QuestionIdSchema>;
export type DifficultyLevel = z.infer<typeof DifficultyLevelSchema>;
export type Reference = z.infer<typeof ReferenceSchema>;
export type ThirdPartyAsset = z.infer<typeof ThirdPartyAssetSchema>;
export type DiagramManifestEntry = z.infer<typeof DiagramManifestEntrySchema>;
export type QuestionMeta = z.infer<typeof QuestionMetaSchema>;
