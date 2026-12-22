import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { BuildInfoSchema, type BuildInfo } from '@/schemas/build-info.schema';

const BUILD_INFO_PATH = path.join(process.cwd(), '.build', 'build-info.json');

const LOCAL_DEV_FALLBACK: BuildInfo = {
  schemaVersion: 1,
  version: '0.0.0-unreleased',
  commitSha: 'local-dev',
  commitShortSha: 'local-dev',
  branch: 'local',
  runNumber: null,
  buildId: '0.0.0-unreleased+build.local',
  builtAt: new Date(0).toISOString(),
};

let cachedBuildInfo: BuildInfo | null = null;

export function getBuildInfo(): BuildInfo {
  if (cachedBuildInfo && process.env.NODE_ENV === 'production') {
    return cachedBuildInfo;
  }

  try {
    const raw = fs.readFileSync(BUILD_INFO_PATH, 'utf8');
    const parsed = BuildInfoSchema.parse(JSON.parse(raw));
    cachedBuildInfo = parsed;
    return parsed;
  } catch {
    return LOCAL_DEV_FALLBACK;
  }
}
