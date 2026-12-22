import Link from 'next/link';
import { GITHUB_CONFIG } from '@/config/github';
import { SITE_CONFIG } from '@/config/site';
import type { Locale } from '@/config/locales';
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
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-[var(--muted)]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href={SITE_CONFIG.licenses.code.url}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)]"
          >
            {dict.footer.codeLicense}
          </a>
          <a
            href={SITE_CONFIG.licenses.content.url}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)]"
          >
            {dict.footer.contentLicense}
          </a>
          <Link href="/api/version" className="hover:text-[var(--ink)]">
            {dict.about.versionEndpoint}
          </Link>
        </div>
        <div className="font-mono text-xs" dir="ltr">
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
              className="underline decoration-[var(--border)] underline-offset-2 hover:text-[var(--ink)]"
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
