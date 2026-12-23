import { Layers } from 'lucide-react';
import Link from 'next/link';
import { GitHubIcon } from '@/components/shared/GitHubIcon';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GITHUB_CONFIG } from '@/config/github';
import type { Locale } from '@/config/locales';

interface HomeContributeSectionProps {
  locale: Locale;
  labels: {
    eyebrow: string;
    heading: string;
    description: string;
    ctaGitHub: string;
    ctaFlashcards: string;
  };
}

export function HomeContributeSection({ locale, labels }: HomeContributeSectionProps) {
  return (
    <section aria-labelledby="contribute-heading">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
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
            <p className="max-w-2xl text-sm text-muted-foreground">{labels.description}</p>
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
            <Link
              href={`/${locale}/flashcards`}
              className={buttonVariants({ variant: 'outline', size: 'default' })}
            >
              <Layers className="size-4" aria-hidden="true" />
              <span>{labels.ctaFlashcards}</span>
            </Link>
          </div>
        </div>
      </Card>
    </section>
  );
}
