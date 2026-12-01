import { getTranslations, setRequestLocale } from 'next-intl/server';

export default async function AdminDashboardShellPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
      <h1 className="font-display text-3xl font-bold uppercase tracking-[-0.02em]">
        {t('dashboard')}
      </h1>
    </main>
  );
}
