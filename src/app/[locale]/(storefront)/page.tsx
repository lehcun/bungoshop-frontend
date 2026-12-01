import { setRequestLocale } from 'next-intl/server';
import { HomepageClient } from '@/components/storefront/home/HomepageClient';

export default async function StorefrontHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HomepageClient />;
}
