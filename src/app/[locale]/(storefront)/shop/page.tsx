import { setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';
import { ShopClient } from '@/components/storefront/shop/ShopClient';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </main>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
