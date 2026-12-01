'use client';

import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ProductCard } from '@/components/storefront/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { useMyFavourites } from '@/hook/useAccount';
import { Link } from '@/i18n/navigation';

export default function FavouritePage() {
  const t = useTranslations('account');
  const tCart = useTranslations('cart');
  const { data: favourites = [], isLoading } = useMyFavourites();

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="border-b border-hairline pb-6">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-5xl">
          {t('wishlistTitle')}
        </h1>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : favourites.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-5 w-5" />}
            title={t('wishlistEmptyTitle')}
            description={t('wishlistEmptyDesc')}
            action={
              <Link
                href="/shop"
                className="inline-flex h-11 items-center rounded-xs bg-ink px-6 text-xs font-semibold uppercase tracking-[0.12em] text-canvas"
              >
                {tCart('exploreCta')}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {favourites.map((fav) => (
              <ProductCard key={fav.id} product={fav.product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
