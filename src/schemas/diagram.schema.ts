import { z } from 'zod';

export const SafePathDSchema = z.string().regex(/^[MLHVCSQTAZmlhvcsqtaz0-9.,\s-]+$/, {
  message: 'SVG path data contains disallowed characters.',
});

export const LocalizedLabelSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1).optional(),
});

export const ToneSchema = z.enum(['c1', 'c2', 'c3', 'c4', 'neutral']);

export const SceneElementSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('node'),
    id: z.string().min(1),
    x: z.number(),
    y: z.number(),
    w: z.number().positive(),
    h: z.number().positive(),
    rx: z.number().nonnegative().default(7),
    label: z.string().min(1),
    tone: ToneSchema.default('neutral'),
    mono: z.boolean().default(false),
    activeSteps: z.array(z.number().int().nonnegative()),
  }),
  z.object({
    kind: z.literal('arrow'),
    id: z.string().min(1),
    d: SafePathDSchema,
    animateDot: z.boolean().default(false),
    activeSteps: z.array(z.number().int().nonnegative()),
  }),
  z.object({
    kind: z.literal('label'),
    id: z.string().min(1),
    x: z.number(),
    y: z.number(),
    text: z.string().min(1),
    anchor: z.enum(['start', 'middle', 'end']).default('start'),
    activeSteps: z.array(z.number().int().nonnegative()).optional(),
  }),
  z.object({
    kind: z.literal('frame'),
    id: z.string().min(1),
    variant: z.enum(['window', 'browser', 'server-rack', 'tree', 'group']),
    x: z.number(),
    y: z.number(),
    w: z.number().positive(),
    h: z.number().positive(),
    title: z.string().optional(),
    activeSteps: z.array(z.number().int().nonnegative()).optional(),
  }),
  z.object({
    kind: z.literal('connector'),
    id: z.string().min(1),
    d: SafePathDSchema,
  }),
]);

export const DiagramStepSchema = z.object({
  id: z.string().min(1),
  title: LocalizedLabelSchema,
  explanation: LocalizedLabelSchema,
});

export const DiagramLaneSchema = z.object({
  id: z.string().min(1),
  label: LocalizedLabelSchema.optional(),
  steps: z.array(DiagramStepSchema).min(1),
});

export const InteractiveDiagramSpecSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: LocalizedLabelSchema,
  ariaLabel: LocalizedLabelSchema,
  lanes: z.array(DiagramLaneSchema).min(1).max(4),
  scene: z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('primitives'),
      viewBox: z.object({
        width: z.number().positive().max(1200),
        height: z.number().positive().max(800),
      }),
      elements: z.array(SceneElementSchema).min(1),
    }),
    z.object({
      kind: z.literal('svg-file'),
      file: z.string().regex(/^[a-z0-9-]+\.svg$/),
      stepAttribute: z.literal('data-steps').default('data-steps'),
    }),
    z.object({
      kind: z.literal('none'),
    }),
  ]),
});

export type Tone = z.infer<typeof ToneSchema>;
export type SceneElement = z.infer<typeof SceneElementSchema>;
export type DiagramStep = z.infer<typeof DiagramStepSchema>;
export type DiagramLane = z.infer<typeof DiagramLaneSchema>;
export type InteractiveDiagramSpec = z.infer<typeof InteractiveDiagramSpecSchema>;
