import Link from 'next/link';

export default function LocaleNotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent)]">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        The requested page could not be found. / الصفحة المطلوبة غير موجودة.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link
          href="/en"
          className="rounded-md bg-[var(--btn-active-bg)] px-4 py-2 text-xs font-medium text-[var(--btn-active-ink)] transition-opacity hover:opacity-90"
        >
          English home
        </Link>
        <Link
          href="/ar"
          className="rounded-md border border-[var(--border-strong)] bg-transparent px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          الرئيسية بالعربية
        </Link>
      </div>
    </div>
  );
}
