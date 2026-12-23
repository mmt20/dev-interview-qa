interface PageIntroHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export function PageIntroHeader({ eyebrow, title, subtitle }: PageIntroHeaderProps) {
  return (
    <header className="mb-6 space-y-2 border-b border-border pb-5">
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
        <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>
      <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
    </header>
  );
}
