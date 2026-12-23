import { Languages, Layers, Workflow, Zap } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

interface HomePillarsSectionProps {
  heading: string;
  pillars: Dictionary['hero']['pillars'];
}

export function HomePillarsSection({ heading, pillars }: HomePillarsSectionProps) {
  const items = [
    { key: 'diagrams', Icon: Workflow, ...pillars.diagrams },
    { key: 'flashcards', Icon: Layers, ...pillars.flashcards },
    { key: 'localFirst', Icon: Zap, ...pillars.localFirst },
    { key: 'bilingual', Icon: Languages, ...pillars.bilingual },
  ];

  return (
    <section aria-labelledby="pillars-heading" className="space-y-5">
      <h2 id="pillars-heading" className="text-xl font-semibold tracking-tight text-foreground">
        {heading}
      </h2>

      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ key, Icon, title, description }) => (
          <div key={key} className="space-y-3 bg-card p-5">
            <span className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold tracking-[-0.015em] text-foreground">{title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
