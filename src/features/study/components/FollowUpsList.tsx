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
    <section
      aria-labelledby="follow-ups-heading"
      className="mt-8 rounded-lg border border-(--border) bg-(--surface) p-5"
    >
      <h2
        id="follow-ups-heading"
        className="text-base font-semibold tracking-[-0.02em] text-(--ink)"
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
    </section>
  );
}
