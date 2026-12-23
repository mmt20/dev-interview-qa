'use client';

import { ArrowRight, Bookmark, CheckCircle2, Circle, Clock } from 'lucide-react';
import Link from 'next/link';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDisplayTags } from '@/lib/utils/helpers';
import type { DifficultyLevel } from '@/types/content';

export interface QuestionRowBase {
  id: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  tags: string[];
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  hasDiagram: boolean;
  showUntranslatedBadge: boolean;
  readMinutes?: number;
}

export interface QuestionRowLabels {
  learnedBadge: string;
  markLearnedAction: string;
  unmarkLearnedAction: string;
  saveAction?: string;
  unsaveAction: string;
  diagramBadge: string;
  untranslatedBadge: string;
  minRead: string;
  levels: Record<DifficultyLevel, string>;
}

interface QuestionRowItemProps {
  item: QuestionRowBase;
  href: string;
  orderIndex?: number;
  metaPrefix?: string;
  isLearned: boolean;
  isSaved: boolean;
  alwaysShowBookmark?: boolean;
  labels: QuestionRowLabels;
  onToggleLearned?: (questionId: string) => void;
  onToggleBookmark?: (questionId: string) => void;
}

export function QuestionRowItem({
  item,
  href,
  orderIndex,
  metaPrefix,
  isLearned,
  isSaved,
  alwaysShowBookmark = false,
  labels,
  onToggleLearned,
  onToggleBookmark,
}: QuestionRowItemProps) {
  const toggleLabel = isLearned
    ? `${labels.unmarkLearnedAction}: ${item.title}`
    : `${labels.markLearnedAction}: ${item.title}`;
  const bookmarkLabel = isSaved
    ? `${labels.unsaveAction}: ${item.title}`
    : `${labels.saveAction ?? labels.unsaveAction}: ${item.title}`;
  const displayTags = getDisplayTags(item.tags, item.level);
  const showMetaRow =
    Boolean(metaPrefix) ||
    Boolean(item.readMinutes) ||
    item.hasDiagram ||
    item.showUntranslatedBadge ||
    displayTags.length > 0;

  return (
    <li
      className={`question-list-item flex items-start gap-3 p-4 transition-colors hover:bg-secondary/60 sm:p-5 ${
        isLearned ? 'bg-secondary/20' : ''
      }`}
    >
      <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
        {orderIndex !== undefined ? (
          <span className="me-0.5 w-6 font-mono text-[0.7rem] text-muted-foreground">
            {String(orderIndex).padStart(2, '0')}
          </span>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-pressed={isLearned}
          aria-label={toggleLabel}
          title={isLearned ? labels.learnedBadge : labels.markLearnedAction}
          onClick={() => onToggleLearned?.(item.id)}
          className={
            isLearned
              ? 'text-brand hover:text-brand'
              : 'text-muted-foreground hover:text-foreground'
          }
        >
          {isLearned ? (
            <CheckCircle2 className="size-4" aria-hidden="true" />
          ) : (
            <Circle className="size-4" aria-hidden="true" />
          )}
        </Button>
        {alwaysShowBookmark || onToggleBookmark ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-pressed={isSaved}
            aria-label={bookmarkLabel}
            title={isSaved ? labels.unsaveAction : (labels.saveAction ?? labels.unsaveAction)}
            onClick={() => onToggleBookmark?.(item.id)}
            className={
              isSaved
                ? 'text-brand hover:text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }
          >
            <Bookmark className={`size-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      <Link href={href} className="group min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h2
            className={`min-w-0 flex-1 text-[0.98rem] font-semibold tracking-tight transition-colors group-hover:text-brand ${
              isLearned ? 'text-muted-foreground' : 'text-foreground'
            }`}
          >
            <bdi lang={item.contentLocale}>{item.title}</bdi>
          </h2>
          <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
            <LevelBadge level={item.level} label={labels.levels[item.level]} />
            <ArrowRight
              className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-brand group-hover:opacity-100 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </div>
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
          <bdi lang={item.contentLocale}>{item.summary}</bdi>
        </p>
        {showMetaRow ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {metaPrefix ? (
              <span className="font-mono text-[0.68rem] text-muted-foreground">{metaPrefix}</span>
            ) : null}
            {item.readMinutes ? (
              <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] text-muted-foreground">
                <Clock className="size-3" aria-hidden="true" />
                <span>
                  {item.readMinutes} {labels.minRead}
                </span>
              </span>
            ) : null}
            {item.hasDiagram ? (
              <Badge variant="brand" className="text-[0.64rem]">
                {labels.diagramBadge}
              </Badge>
            ) : null}
            {item.showUntranslatedBadge ? (
              <Badge variant="outline" className="text-[0.64rem]">
                {labels.untranslatedBadge}
              </Badge>
            ) : null}
            {displayTags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {displayTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[0.62rem]">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </Link>
    </li>
  );
}
