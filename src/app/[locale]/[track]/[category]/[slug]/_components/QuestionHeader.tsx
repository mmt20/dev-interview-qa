import { Clock } from 'lucide-react';
import type { ComponentType } from 'react';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { EditOnGitHub, QuestionActionsMenu, type QuestionActionsLabels } from '@/features/study';
import type { DifficultyLevel } from '@/types/content';

interface QuestionHeaderProps {
  title: string;
  trackTitle: string;
  categoryTitle: string;
  canonicalUrl: string;
  markdownPath: string;
  contentRelativeDir: string;
  editFile: 'en.mdx' | 'ar.mdx';
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  level: DifficultyLevel;
  levelLabel: string;
  readMinutes: number;
  minReadLabel: string;
  displayTags: string[];
  LeadArticle: ComponentType | null;
  actionLabels: QuestionActionsLabels;
  editOnGitHubLabel: string;
}

export function QuestionHeader({
  title,
  trackTitle,
  categoryTitle,
  canonicalUrl,
  markdownPath,
  contentRelativeDir,
  editFile,
  contentLocale,
  contentDir,
  level,
  levelLabel,
  readMinutes,
  minReadLabel,
  displayTags,
  LeadArticle,
  actionLabels,
  editOnGitHubLabel,
}: QuestionHeaderProps) {
  return (
    <header className="mb-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="min-w-0 text-3xl leading-[1.12] font-semibold tracking-tighter text-foreground sm:text-4xl">
          {title}
        </h1>

        <div className="ms-auto flex shrink-0 flex-wrap items-center justify-end gap-2 pt-0.5">
          <QuestionActionsMenu
            title={title}
            trackTitle={trackTitle}
            categoryTitle={categoryTitle}
            canonicalUrl={canonicalUrl}
            markdownPath={markdownPath}
            labels={actionLabels}
          />
          <EditOnGitHub
            label={editOnGitHubLabel}
            contentRelativeDir={contentRelativeDir}
            filename={editFile}
          />
        </div>
      </div>

      {LeadArticle ? (
        <div
          lang={contentLocale}
          dir={contentDir}
          className="mdx-prose max-w-2xl [&>p]:m-0 [&>p]:text-base [&>p]:leading-relaxed [&>p]:text-muted-foreground"
        >
          <LeadArticle />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <LevelBadge level={level} label={levelLabel} />
        <Badge variant="outline" className="text-[0.64rem]">
          <Clock className="size-3" aria-hidden="true" />
          <span>
            {readMinutes} {minReadLabel}
          </span>
        </Badge>
        {displayTags.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-[0.64rem]">
            {tag}
          </Badge>
        ))}
      </div>
    </header>
  );
}
