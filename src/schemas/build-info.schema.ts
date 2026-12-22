import { z } from 'zod';

export const BuildInfoSchema = z.object({
  schemaVersion: z.literal(1),
  /** Latest released SemVer tag (e.g. "1.2.0"), or "0.0.0-unreleased" before first release */
  version: z.string().regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/),
  /** Full Git commit SHA (or "local-dev" when built outside Git) */
  commitSha: z.string().min(7).max(40),
  /** Short commit SHA for compact footer display */
  commitShortSha: z.string().min(7).max(12),
  /** Git branch name (GITHUB_REF_NAME or git rev-parse) */
  branch: z.string().min(1),
  /** GitHub Actions run number (null in local development) */
  runNumber: z.number().int().positive().nullable(),
  /** Unique composite build identifier (e.g. "1.2.0+build.42.a1b2c3d") */
  buildId: z.string().min(1),
  /** ISO-8601 UTC build timestamp */
  builtAt: z.string().datetime(),
});

export type BuildInfo = z.infer<typeof BuildInfoSchema>;
