import { GitHubIcon } from '@/components/shared/GitHubIcon';
import { buttonVariants } from '@/components/ui/button';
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
      className={buttonVariants({ variant: 'outline', size: 'sm' })}
    >
      <GitHubIcon className="size-3.5" />
      <span>{label}</span>
    </a>
  );
}
