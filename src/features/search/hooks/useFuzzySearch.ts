import type { SearchIndexEntry } from '@/schemas/search-index.schema';
import type { DifficultyLevel } from '@/types/content';

export interface SearchFilterOptions {
  track: 'all' | 'frontend' | 'backend' | 'devops';
  level: 'all' | DifficultyLevel;
  diagramsOnly: boolean;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

function scoreEntry(entry: SearchIndexEntry, normalizedQuery: string, tokens: string[]): number {
  const title = entry.title.toLowerCase();
  const summary = entry.summary.toLowerCase();
  const meta = `${entry.track} ${entry.category} ${entry.tags.join(' ')}`.toLowerCase();

  let score = 0;
  if (title === normalizedQuery) score += 100;
  else if (title.startsWith(normalizedQuery)) score += 60;
  else if (title.includes(normalizedQuery)) score += 35;

  for (const token of tokens) {
    if (title.includes(token)) score += 16;
    else if (meta.includes(token)) score += 10;
    else if (summary.includes(token)) score += 4;
    else return 0;
  }

  return score;
}

export function searchEntries(
  entries: SearchIndexEntry[],
  query: string,
  filters: SearchFilterOptions = { track: 'all', level: 'all', diagramsOnly: false },
): SearchIndexEntry[] {
  const pool = entries.filter((entry) => {
    if (filters.track !== 'all' && entry.track !== filters.track) return false;
    if (filters.level !== 'all' && entry.level !== filters.level) return false;
    if (filters.diagramsOnly && !entry.hasDiagram) return false;
    return true;
  });

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return pool.slice(0, 16);
  }
  const tokens = normalized.split(/\s+/).filter(Boolean);

  return pool
    .map((entry) => ({ entry, score: scoreEntry(entry, normalized, tokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 24)
    .map((item) => item.entry);
}

export function splitHighlightMatches(text: string, query: string): HighlightSegment[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);
  if (tokens.length === 0) return [{ text, match: false }];

  const escaped = tokens
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const tokenSet = new Set(tokens);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: tokenSet.has(part.toLowerCase()),
    }));
}
