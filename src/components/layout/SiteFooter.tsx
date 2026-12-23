import Link from 'next/link';
import { BrandMark } from '@/components/shared/BrandMark';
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
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:px-8">
        <div className="space-y-3">
          <Link
            href={`/${locale}`}
            aria-label={dict.brand}
            className="inline-flex items-center transition-opacity hover:opacity-85"
          >
            <BrandMark size="sm" showBadge />
          </Link>
          <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
            {dict.footer.tagline}
          </p>
          <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            <span>
              {dict.contribute.eyebrow} · {SITE_CONFIG.licenses.code.name} /{' '}
              {SITE_CONFIG.licenses.content.name}
            </span>
          </p>
        </div>

        <nav aria-label={dict.footer.tracksHeading} className="space-y-3">
          <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-foreground">
            {dict.footer.tracksHeading}
          </h2>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <Link
                href={`/${locale}/frontend`}
                className="transition-colors hover:text-foreground"
              >
                {dict.nav.frontend}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/backend`} className="transition-colors hover:text-foreground">
                {dict.nav.backend}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/devops`} className="transition-colors hover:text-foreground">
                {dict.nav.devops}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={dict.footer.topicsHeading} className="space-y-3">
          <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-foreground">
            {dict.footer.topicsHeading}
          </h2>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <Link
                href={`/${locale}/flashcards`}
                className="font-medium text-foreground transition-colors hover:text-brand"
              >
                {dict.nav.flashcards}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/saved`} className="transition-colors hover:text-foreground">
                {dict.nav.saved}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/frontend/javascript`}
                className="transition-colors hover:text-foreground"
              >
                {dict.footer.topicJavaScript}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/frontend/react`}
                className="transition-colors hover:text-foreground"
              >
                {dict.footer.topicReact}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/backend/databases-storage`}
                className="transition-colors hover:text-foreground"
              >
                {dict.footer.topicDatabases}
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/devops/kubernetes-orchestration`}
                className="transition-colors hover:text-foreground"
              >
                {dict.footer.topicKubernetes}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={dict.footer.openSourceHeading} className="space-y-3">
          <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-foreground">
            {dict.footer.openSourceHeading}
          </h2>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <a
                href={GITHUB_CONFIG.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {dict.nav.githubRepo}
              </a>
            </li>
            <li>
              <a
                href={`${GITHUB_CONFIG.repoUrl}/issues/new/choose`}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {dict.footer.contributeLink}
              </a>
            </li>
            <li>
              <a
                href={`${GITHUB_CONFIG.repoUrl}/issues`}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {dict.footer.issuesLink}
              </a>
            </li>
            <li>
              <Link href="/api/version" className="transition-colors hover:text-foreground">
                {dict.about.versionEndpoint}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-(--border-subtle)">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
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
      </div>
    </footer>
  );
}
