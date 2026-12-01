import { getTranslations, setRequestLocale } from 'next-intl/server';

export default async function AdminLoginShellPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <main className="mx-auto max-w-md px-4 py-20">
      <h1 className="font-display text-2xl font-bold uppercase tracking-[-0.02em]">
        {t('adminLogin')}
      </h1>
    </main>
  );
}
