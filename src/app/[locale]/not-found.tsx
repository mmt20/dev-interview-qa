import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function LocaleNotFound() {
  return (
    <div className="mx-auto max-w-lg py-16">
      <Card className="p-8 text-center">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-brand">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The requested page could not be found. / الصفحة المطلوبة غير موجودة.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/en" className={buttonVariants({ variant: 'default' })}>
            English home
          </Link>
          <Link href="/ar" className={buttonVariants({ variant: 'outline' })}>
            الرئيسية بالعربية
          </Link>
        </div>
      </Card>
    </div>
  );
}
