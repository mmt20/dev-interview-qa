import { buttonVariants } from '@/components/ui/button';
import { GITHUB_CONFIG } from '@/config/github';

interface FallbackBannerProps {
  title: string;
  body: string;
  translateCta: string;
  folderCta: string;
  contentRelativeDir: string;
}

export function FallbackBanner({
  title,
  body,
  translateCta,
  folderCta,
  contentRelativeDir,
}: FallbackBannerProps) {
  const newArFileUrl = GITHUB_CONFIG.newFileUrl(contentRelativeDir, 'ar.mdx');
  const folderUrl = GITHUB_CONFIG.folderUrl(contentRelativeDir);

  return (
    <div
      role="status"
      className="mb-8 rounded-lg border border-(--brand)/35 border-s-2 border-s-(--brand) bg-card p-4"
    >
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm text-(--ink-secondary)">{body}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={newArFileUrl}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: 'default', size: 'sm' })}
        >
          {translateCta}
        </a>
        <a
          href={folderUrl}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          {folderCta}
        </a>
      </div>
    </div>
  );
}
