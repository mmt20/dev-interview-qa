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
      className="mt-10 border-s-2 border-s-(--brand) bg-card p-5"
      role="region"
      aria-labelledby="senior-insight-heading"
    >
      <h2
        id="senior-insight-heading"
        tabIndex={-1}
        className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.05em] text-brand"
      >
        <Lightbulb className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{heading}</span>
      </h2>
      <p lang={lang} dir={dir} className="mt-2.5 text-sm leading-relaxed text-(--ink-secondary)">
        {insight}
      </p>
    </Card>
  );
}
