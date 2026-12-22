import { Card } from '@/components/ui/card';

interface FollowUpsListProps {
  heading: string;
  items: string[];
  dir: 'ltr' | 'rtl';
  lang: string;
}

export function FollowUpsList({ heading, items, dir, lang }: FollowUpsListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <Card className="mt-8 p-5" role="region" aria-labelledby="follow-ups-heading">
      <h2
        id="follow-ups-heading"
        tabIndex={-1}
        className="text-base font-semibold tracking-[-0.02em] text-foreground"
      >
        {heading}
      </h2>
      <ul
        lang={lang}
        dir={dir}
        className="mt-3 list-disc space-y-1.5 ps-5 text-sm text-(--ink-secondary)"
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Card>
  );
}
