'use client';

import { ArrowRight, Bookmark, Layers, Search } from 'lucide-react';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/config/locales';
import type { DifficultyLevel } from '@/types/content';
import { LEVEL_FILTER_OPTIONS } from '../hooks/useLevelFilter';
import { useSavedQuestionsFilter } from '../hooks/useSavedQuestionsFilter';
import { QuestionRowItem, type QuestionRowBase, type QuestionRowLabels } from './QuestionRowItem';

export interface SavedQuestionItem extends QuestionRowBase {
  track: string;
  trackTitle: string;
  category: string;
  categoryTitle: string;
  slug: string;
  readMinutes: number;
}

interface SavedTrackOption {
  slug: string;
  title: string;
  href: string;
}

export interface SavedQuestionsListLabels extends Omit<QuestionRowLabels, 'saveAction'> {
  allTracks: string;
  allLevels: string;
  showing: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  emptyTitle: string;
  emptyBody: string;
  emptyFiltered: string;
  resetFilters: string;
  practiceSaved: string;
}

interface SavedQuestionsListProps {
  items: SavedQuestionItem[];
  tracks: SavedTrackOption[];
  locale: Locale;
  labels: SavedQuestionsListLabels;
  learned?: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  onToggleLearned?: (questionId: string) => void;
  onToggleBookmark?: (questionId: string) => void;
}

const EMPTY_RECORD: Record<string, boolean> = {};

export function SavedQuestionsList({
  items,
  tracks,
  locale,
  labels,
  learned = EMPTY_RECORD,
  bookmarks = EMPTY_RECORD,
  onToggleLearned,
  onToggleBookmark,
}: SavedQuestionsListProps) {
  const {
    selectedTrack,
    selectTrack,
    selectedLevel,
    setSelectedLevel,
    searchQuery,
    setSearchQuery,
    savedItems,
    trackCounts,
    levelCounts,
    filtered,
    resetFilters,
  } = useSavedQuestionsFilter(items, bookmarks);

  if (savedItems.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-4 p-8 text-center sm:p-12">
        <div className="flex size-11 items-center justify-center rounded-full border border-border bg-secondary">
          <Bookmark className="size-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="max-w-md space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {labels.emptyTitle}
          </h2>
          <p className="text-sm text-muted-foreground">{labels.emptyBody}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {tracks.map((track) => (
            <Link
              key={track.slug}
              href={track.href}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <span>{track.title}</span>
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchAriaLabel}
            className="ps-9"
          />
        </div>

        <Link
          href={`/${locale}/flashcards?saved=1`}
          className={buttonVariants({ variant: 'default', size: 'sm' })}
        >
          <Layers className="size-3.5" aria-hidden="true" />
          <span>{labels.practiceSaved}</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={labels.allTracks}>
          <Button
            type="button"
            variant={selectedTrack === 'all' ? 'pill' : 'outline'}
            size="sm"
            aria-pressed={selectedTrack === 'all'}
            onClick={() => selectTrack('all')}
            className="rounded-full font-mono text-[0.7rem]"
          >
            <span>{labels.allTracks}</span>
            <span className={selectedTrack === 'all' ? 'opacity-80' : 'text-(--muted-subtle)'}>
              {savedItems.length}
            </span>
          </Button>
          {tracks.map((track) => {
            const count = trackCounts.get(track.slug) ?? 0;
            const active = selectedTrack === track.slug;
            return (
              <Button
                key={track.slug}
                type="button"
                variant={active ? 'pill' : 'outline'}
                size="sm"
                disabled={count === 0}
                aria-pressed={active}
                onClick={() => selectTrack(track.slug)}
                className="rounded-full font-mono text-[0.7rem]"
              >
                <span>{track.title}</span>
                <span className={active ? 'opacity-80' : 'text-(--muted-subtle)'}>{count}</span>
              </Button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={labels.allLevels}
        >
          {LEVEL_FILTER_OPTIONS.map((lvl: 'all' | DifficultyLevel) => {
            const active = selectedLevel === lvl;
            const count = levelCounts[lvl];
            const label = lvl === 'all' ? labels.allLevels : labels.levels[lvl];
            return (
              <Button
                key={lvl}
                type="button"
                variant={active ? 'secondary' : 'ghost'}
                size="xs"
                disabled={lvl !== 'all' && count === 0}
                aria-pressed={active}
                onClick={() => setSelectedLevel(lvl)}
                className="font-mono text-[0.68rem]"
              >
                <span>{label}</span>
                <span className="opacity-70">{count}</span>
              </Button>
            );
          })}
          <span className="ms-1 font-mono text-[0.7rem] text-muted-foreground">
            {labels.showing}{' '}
            <span dir="ltr">
              {filtered.length}/{savedItems.length}
            </span>
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 p-6 text-sm text-muted-foreground">
          <p>{labels.emptyFiltered}</p>
          <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
            {labels.resetFilters}
          </Button>
        </Card>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {filtered.map((q) => (
            <QuestionRowItem
              key={q.id}
              item={q}
              href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
              metaPrefix={`${q.trackTitle} / ${q.categoryTitle}`}
              isLearned={learned[q.id] === true}
              isSaved
              alwaysShowBookmark
              labels={labels}
              onToggleLearned={onToggleLearned}
              onToggleBookmark={onToggleBookmark}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
