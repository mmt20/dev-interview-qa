import { z } from 'zod';

export const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  message: 'Slug must be lowercase kebab-case ASCII.',
});

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1).optional(),
});

export const CategoryConfigSchema = z.object({
  slug: SlugSchema,
  shortId: z
    .string()
    .regex(/^[a-z0-9]+$/)
    .optional(),
  title: LocalizedTextSchema,
  description: LocalizedTextSchema.optional(),
  order: z.number().int().positive(),
});

export const TrackConfigSchema = z.object({
  slug: z.enum(['frontend', 'backend', 'devops']),
  idPrefix: z.enum(['fe', 'be', 'do']),
  title: LocalizedTextSchema,
  description: LocalizedTextSchema,
  icon: z.enum(['layout', 'server', 'container']),
  order: z.number().int().positive(),
  categories: z.array(CategoryConfigSchema).min(1),
});

export const TracksConfigSchema = z.object({
  schemaVersion: z.literal(1),
  tracks: z.array(TrackConfigSchema).min(1),
});

export type Slug = z.infer<typeof SlugSchema>;
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
export type CategoryConfig = z.infer<typeof CategoryConfigSchema>;
export type TrackConfig = z.infer<typeof TrackConfigSchema>;
export type TracksConfig = z.infer<typeof TracksConfigSchema>;
