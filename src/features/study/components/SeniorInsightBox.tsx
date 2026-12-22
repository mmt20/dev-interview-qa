interface SeniorInsightBoxProps {
  heading: string;
  insight: string;
  dir: 'ltr' | 'rtl';
  lang: string;
}

export function SeniorInsightBox({ heading, insight, dir, lang }: SeniorInsightBoxProps) {
  return (
    <aside
      aria-labelledby="senior-insight-heading"
      className="mt-8 rounded-lg border border-(--border-strong) bg-(--surface) p-5"
    >
      <h2
        id="senior-insight-heading"
        className="font-mono text-xs font-medium uppercase tracking-[0.05em] text-(--accent)"
      >
        {heading}
      </h2>
      <p lang={lang} dir={dir} className="mt-2 text-sm leading-relaxed text-(--ink-secondary)">
        {insight}
      </p>
    </aside>
  );
}
