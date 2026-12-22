import { Lightbulb } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface SeniorInsightBoxProps {
  heading: string;
  insight: string;
  dir: 'ltr' | 'rtl';
  lang: string;
}

export function SeniorInsightBox({ heading, insight, dir, lang }: SeniorInsightBoxProps) {
  return (
    <Card
      className="mt-10 gap-0 rounded-lg border border-border bg-card p-5"
      role="region"
      aria-labelledby="senior-insight-heading"
    >
      <h2
        id="senior-insight-heading"
        tabIndex={-1}
        className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-muted-foreground"
      >
        <Lightbulb className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />
        <span>{heading}</span>
      </h2>
      <p lang={lang} dir={dir} className="mt-2.5 text-sm leading-relaxed text-(--ink-secondary)">
        {insight}
      </p>
    </Card>
  );
}
