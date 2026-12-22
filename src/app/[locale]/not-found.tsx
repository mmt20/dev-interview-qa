import Link from 'next/link';

export default function LocaleNotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="font-mono text-sm font-semibold text-[var(--accent)]">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-[var(--ink)]">Page not found</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        The requested page could not be found. / الصفحة المطلوبة غير موجودة.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/en"
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
        >
          English home
        </Link>
        <Link
          href="/ar"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--ink)]"
        >
          الرئيسية بالعربية
        </Link>
      </div>
    </div>
  );
}
