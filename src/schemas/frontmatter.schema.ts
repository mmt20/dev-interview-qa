import { z } from 'zod';

export const LocalizedFrontmatterSchema = z.object({
  title: z.string().min(2).max(120),
  /** Concise 1-3 sentence definition used as the flashcard back and SEO description */
  summary: z.string().min(20).max(400),
  /** High-signal senior trade-off / gotcha takeaway */
  seniorInsight: z.string().min(10).max(500),
  /** Interviewer follow-up questions */
  followUps: z.array(z.string().min(5).max(200)).max(8).default([]),
  /** Optional metadata for non-English translations */
  translationStatus: z.enum(['complete', 'needs-review']).optional(),
  translatedBy: z.array(z.string().regex(/^[a-zA-Z0-9-]+$/)).optional(),
});

export type LocalizedFrontmatter = z.infer<typeof LocalizedFrontmatterSchema>;
