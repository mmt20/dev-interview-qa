import { ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Reference } from '@/schemas/question-meta.schema';

interface ReferencesListProps {
  heading: string;
  references: Reference[];
  typeLabels: Record<Reference['type'], string>;
}

export function ReferencesList({ heading, references, typeLabels }: ReferencesListProps) {
  if (references.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="references-heading" className="mt-10 border-t border-border pt-6">
      <h2
        id="references-heading"
        tabIndex={-1}
        className="text-base font-semibold tracking-[-0.02em] text-foreground"
      >
        {heading}
      </h2>
      <ul className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {references.map((ref) => (
          <li
            key={ref.url}
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm transition-colors hover:bg-secondary/60"
          >
            <a
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-brand hover:underline"
            >
              <span>{ref.title}</span>
              <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            </a>
            <Badge variant="outline" className="text-[0.62rem]">
              {typeLabels[ref.type]}
            </Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}
