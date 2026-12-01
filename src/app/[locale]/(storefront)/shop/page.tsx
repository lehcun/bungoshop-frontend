import { getTranslations, setRequestLocale } from 'next-intl/server';
import { EmptyState } from '@/components/ui/EmptyState';
import { Link } from '@/i18n/navigation';

export default async function ShopShellPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('shop');

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
      <h1 className="font-display text-3xl font-bold uppercase tracking-[-0.02em]">
        {t('title')}
      </h1>
      <p className="mt-2 text-sm text-ink-secondary">{t('subtitle')}</p>
      <div className="mt-8">
        <EmptyState
          title="Phase 3 — Storefront Catalog"
          description={t('subtitle')}
          action={
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-xs bg-ink px-5 text-xs font-semibold uppercase tracking-[0.1em] text-canvas"
            >
              Home
            </Link>
          }
        />
      </div>
    </main>
  );
}
