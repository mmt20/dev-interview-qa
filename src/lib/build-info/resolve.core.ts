const SEMVER_TAG_PATTERN = /^v?(\d+\.\d+\.\d+)$/;
const CHANGELOG_VERSION_PATTERN = /^## \[v?(\d+\.\d+\.\d+)\](?:\s|$)/m;

export function extractLatestChangelogVersion(markdown: string): string | null {
  const match = CHANGELOG_VERSION_PATTERN.exec(markdown);
  return match?.[1] ?? null;
}

export function resolveReleaseVersion(options: {
  gitTag?: string | null;
  changelogContent?: string | null;
}): string {
  const trimmedTag = options.gitTag?.trim();
  if (trimmedTag) {
    const match = SEMVER_TAG_PATTERN.exec(trimmedTag);
    if (match?.[1]) {
      return match[1];
    }
  }

  if (options.changelogContent) {
    const fromChangelog = extractLatestChangelogVersion(options.changelogContent);
    if (fromChangelog) {
      return fromChangelog;
    }
  }

  return '0.0.0-unreleased';
}

export function formatBuildId(options: {
  version: string;
  commitShortSha: string;
  runNumber: number | null;
  isRender?: boolean;
  isVercel?: boolean;
}): string {
  const { version, commitShortSha, runNumber, isRender, isVercel } = options;
  if (runNumber !== null) {
    return `${version}+build.${runNumber}.${commitShortSha}`;
  }
  if (isRender) {
    return `${version}+render.${commitShortSha}`;
  }
  if (isVercel) {
    return `${version}+vercel.${commitShortSha}`;
  }
  return `${version}+local.${commitShortSha}`;
}
