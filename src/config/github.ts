const DEFAULT_REPO_SLUG = 'mmt20/dev-interview-qa';
const rawSlug = process.env.NEXT_PUBLIC_GITHUB_REPO ?? DEFAULT_REPO_SLUG;
const [parsedOwner = 'mmt20', parsedRepo = 'dev-interview-qa'] = rawSlug.split('/');

export const GITHUB_CONFIG = {
  owner: parsedOwner,
  repo: parsedRepo,
  branch: process.env.NEXT_PUBLIC_GITHUB_BRANCH ?? 'main',
  get repoUrl(): string {
    return `https://github.com/${this.owner}/${this.repo}`;
  },
  get issuesUrl(): string {
    return `${this.repoUrl}/issues`;
  },
  commitUrl(sha: string): string {
    return `${this.repoUrl}/commit/${sha}`;
  },
  folderUrl(relativePath: string): string {
    return `${this.repoUrl}/tree/${this.branch}/${relativePath}`;
  },
  fileUrl(relativePath: string): string {
    return `${this.repoUrl}/blob/${this.branch}/${relativePath}`;
  },
  issueTemplateUrl(template: string): string {
    return `${this.repoUrl}/issues/new?template=${encodeURIComponent(template)}`;
  },
  newFileUrl(folderPath: string, filename: string): string {
    return `${this.repoUrl}/new/${this.branch}/${folderPath}?filename=${encodeURIComponent(filename)}`;
  },
} as const;
