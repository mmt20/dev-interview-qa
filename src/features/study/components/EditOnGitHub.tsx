import { GITHUB_CONFIG } from '@/config/github';

interface EditOnGitHubProps {
  label: string;
  contentRelativeDir: string;
  filename: string;
}

export function EditOnGitHub({ label, contentRelativeDir, filename }: EditOnGitHubProps) {
  const url = `${GITHUB_CONFIG.repoUrl}/edit/${GITHUB_CONFIG.branch}/${contentRelativeDir}/${filename}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center rounded-md border border-(--border-strong) px-3 py-1.5 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
    >
      {label}
    </a>
  );
}
