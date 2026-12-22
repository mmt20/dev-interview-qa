import type { SearchIndexEntry } from '@/schemas/search-index.schema';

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

export function searchEntries(entries: SearchIndexEntry[], query: string): SearchIndexEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return entries.slice(0, 12);
  }
  const tokens = normalized.split(/\s+/).filter(Boolean);

  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, normalized, tokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map((item) => item.entry);
}
