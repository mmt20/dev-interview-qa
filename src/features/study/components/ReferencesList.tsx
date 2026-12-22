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
    <section aria-labelledby="references-heading" className="mt-10 border-t border-(--border) pt-6">
      <h2
        id="references-heading"
        className="text-base font-semibold tracking-[-0.02em] text-(--ink)"
      >
        {heading}
      </h2>
      <ul className="mt-3 space-y-2">
        {references.map((ref) => (
          <li key={ref.url} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <a
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="text-(--accent) hover:underline"
            >
              {ref.title}
            </a>
            <span className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] text-(--muted)">
              {typeLabels[ref.type]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
