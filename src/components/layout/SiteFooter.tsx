import Link from 'next/link';
import { GITHUB_CONFIG } from '@/config/github';
import type { Locale } from '@/config/locales';
import { SITE_CONFIG } from '@/config/site';
import { getBuildInfo } from '@/lib/build-info';
import { getDictionary } from '@/lib/i18n';

interface SiteFooterProps {
  locale: Locale;
}

export function SiteFooter({ locale }: SiteFooterProps) {
  const dict = getDictionary(locale);
  const buildInfo = getBuildInfo();
  const isLocal = buildInfo.commitSha === 'local-dev';

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-foreground">
            <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            {dict.brand}
          </span>
          <a
            href={SITE_CONFIG.licenses.code.url}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            {dict.footer.codeLicense}
          </a>
          <a
            href={SITE_CONFIG.licenses.content.url}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            {dict.footer.contentLicense}
          </a>
          <Link href="/api/version" className="transition-colors hover:text-foreground">
            {dict.about.versionEndpoint}
          </Link>
        </div>
        <div className="font-mono text-[0.7rem]" dir="ltr">
          <span>v{buildInfo.version}</span>
          {buildInfo.runNumber !== null ? (
            <span>
              {' '}
              · {dict.footer.buildLabel} #{buildInfo.runNumber}
            </span>
          ) : null}{' '}
          <span>(</span>
          {isLocal ? (
            <span>{buildInfo.commitShortSha}</span>
          ) : (
            <a
              href={GITHUB_CONFIG.commitUrl(buildInfo.commitSha)}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-(--border-strong) underline-offset-2 transition-colors hover:text-foreground"
            >
              {buildInfo.commitShortSha}
            </a>
          )}
          <span>)</span>
        </div>
      </div>
    </footer>
  );
}
