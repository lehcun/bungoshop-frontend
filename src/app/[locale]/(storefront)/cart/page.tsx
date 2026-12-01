import { getTranslations, setRequestLocale } from 'next-intl/server';
import { EmptyState } from '@/components/ui/EmptyState';
import { Link } from '@/i18n/navigation';

export default async function CartShellPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('cart');

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
      <h1 className="font-display text-3xl font-bold uppercase tracking-[-0.02em]">
        {t('title')}
      </h1>
      <div className="mt-8">
        <EmptyState
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            <Link
              href="/shop"
              className="inline-flex h-10 items-center rounded-xs bg-ink px-5 text-xs font-semibold uppercase tracking-[0.1em] text-canvas"
            >
              {t('exploreCta')}
            </Link>
          }
        />
      </div>
    </main>
  );
}
