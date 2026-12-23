import { ArrowUpRight, BookOpen, FilePlus2, Languages, Scale, Workflow } from 'lucide-react';
import { GitHubIcon } from '@/components/shared/GitHubIcon';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GITHUB_CONFIG } from '@/config/github';
import { SITE_CONFIG } from '@/config/site';
import type { Dictionary } from '@/lib/i18n';

interface HomeContributeSectionProps {
  untranslatedCount: number;
  labels: Dictionary['contribute'];
}

export function HomeContributeSection({ untranslatedCount, labels }: HomeContributeSectionProps) {
  const translationBadge =
    untranslatedCount > 0
      ? `${untranslatedCount} ${labels.paths.translateArabic.badgeSuffix}`
      : labels.paths.translateArabic.allTranslatedBadge;

  const paths = [
    {
      key: 'addQuestion',
      href: GITHUB_CONFIG.issueTemplateUrl('new-question.yml'),
      Icon: FilePlus2,
      title: labels.paths.addQuestion.title,
      description: labels.paths.addQuestion.description,
      action: labels.paths.addQuestion.action,
      badge: null as string | null,
    },
    {
      key: 'translateArabic',
      href: GITHUB_CONFIG.issueTemplateUrl('translation.yml'),
      Icon: Languages,
      title: labels.paths.translateArabic.title,
      description: labels.paths.translateArabic.description,
      action: labels.paths.translateArabic.action,
      badge: translationBadge,
    },
    {
      key: 'addDiagram',
      href: GITHUB_CONFIG.issueTemplateUrl('diagram.yml'),
      Icon: Workflow,
      title: labels.paths.addDiagram.title,
      description: labels.paths.addDiagram.description,
      action: labels.paths.addDiagram.action,
      badge: null as string | null,
    },
  ];

  return (
    <section aria-labelledby="contribute-heading">
      <Card className="gap-0 overflow-hidden p-0">
        <div className="flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-wider text-muted-foreground">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
              <span>{labels.eyebrow}</span>
            </p>
            <h2
              id="contribute-heading"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              {labels.heading}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {labels.description}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={GITHUB_CONFIG.repoUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'pill', size: 'default' })}
            >
              <GitHubIcon className="size-4" />
              <span>{labels.ctaGitHub}</span>
            </a>
            <a
              href={GITHUB_CONFIG.fileUrl('CONTRIBUTING.md')}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'default' })}
            >
              <BookOpen className="size-4" aria-hidden="true" />
              <span>{labels.ctaGuide}</span>
            </a>
          </div>
        </div>

        <div className="grid gap-px border-y border-border bg-border md:grid-cols-3">
          {paths.map(({ key, href, Icon, title, description, action, badge }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="group flex h-full flex-col justify-between gap-4 bg-card p-6 transition-colors hover:bg-secondary/40 focus-visible:z-10"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  {badge ? (
                    <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-brand">
                      {badge}
                    </span>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold tracking-tight text-foreground">{title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground transition-colors group-hover:text-brand">
                <span>{action}</span>
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-secondary/40 px-6 py-3.5 text-xs text-muted-foreground sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Scale className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{labels.licenseSummary}</span>
            <a
              href={SITE_CONFIG.licenses.code.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[0.68rem] text-foreground transition-colors hover:border-(--border-strong) hover:text-brand"
            >
              {labels.codeLicenseLabel}
            </a>
            <a
              href={SITE_CONFIG.licenses.content.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[0.68rem] text-foreground transition-colors hover:border-(--border-strong) hover:text-brand"
            >
              {labels.contentLicenseLabel}
            </a>
          </div>

          <a
            href={GITHUB_CONFIG.issuesUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-brand"
          >
            <span>{labels.ctaIssues}</span>
            <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </a>
        </div>
      </Card>
    </section>
  );
}
