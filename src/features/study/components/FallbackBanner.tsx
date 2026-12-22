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
    <aside role="status" className="mb-8 rounded-lg border border-(--accent)/40 bg-(--surface) p-4">
      <p className="text-sm font-semibold text-(--ink)">{title}</p>
      <p className="mt-1 text-sm text-(--ink-secondary)">{body}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={newArFileUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-md bg-(--btn-active-bg) px-3 py-1.5 text-xs font-medium text-(--btn-active-ink) transition-opacity hover:opacity-90"
        >
          {translateCta}
        </a>
        <a
          href={folderUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-md border border-(--border-strong) px-3 py-1.5 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
        >
          {folderCta}
        </a>
      </div>
    </aside>
  );
}
