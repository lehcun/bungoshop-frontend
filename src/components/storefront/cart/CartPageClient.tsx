'use client';

import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { EmptyState } from '@/components/ui/EmptyState';
import { Price } from '@/components/ui/Price';
import { useUnifiedCart } from '@/hook/useUnifiedCart';
import { Link } from '@/i18n/navigation';
import { formatVnd } from '@/lib/utils';

export function CartPageClient() {
  const t = useTranslations('cart');
  const locale = useLocale() === 'en' ? 'en' : 'vi';

  const {
    items,
    totalItems,
    subtotal,
    freeShippingThreshold,
    remainingForFreeShipping,
    isAuthenticated,
    updateQuantity,
    removeItem,
  } = useUnifiedCart();

  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 30_000;
  const estimatedTotal = subtotal + shippingFee;
  const progress = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="flex items-end justify-between border-b border-hairline pb-6">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-5xl">
          {t('title')}
        </h1>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          {t('itemsCount', { count: totalItems })}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title={t('emptyTitle')}
            description={t('emptyDescription')}
            action={
              <Link
                href="/shop"
                className="inline-flex h-11 items-center rounded-xs bg-ink px-6 text-xs font-semibold uppercase tracking-[0.12em] text-canvas hover:bg-accent"
              >
                {t('exploreCta')}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Items Column */}
          <div className="lg:col-span-8">
            <div className="mb-6 rounded-xs border border-hairline bg-surface p-4">
              <p className="text-xs font-medium text-ink">
                {remainingForFreeShipping === 0
                  ? t('freeShippingUnlocked')
                  : t('freeShippingProgress', {
                      amount: formatVnd(remainingForFreeShipping, locale),
                    })}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-surface-subtle">
                <div
                  className="h-full bg-ink transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="divide-y divide-hairline border-t border-b border-hairline">
              {items.map((item) => (
                <li key={item.key} className="flex gap-5 py-6">
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xs border border-hairline bg-surface-subtle sm:w-28"
                  >
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        {item.brandName && (
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                            {item.brandName}
                          </p>
                        )}
                        <Link
                          href={`/product/${item.slug}`}
                          className="mt-0.5 block text-base font-semibold text-ink hover:text-accent"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-muted">
                          {[item.color, item.size].filter(Boolean).join(' / ')}
                        </p>
                      </div>
                      <Price amount={item.lineTotal} size="md" />
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-xs border border-hairline bg-surface">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => updateQuantity(item, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center text-ink-secondary hover:bg-surface-subtle hover:text-ink disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Summary Column */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-xs border border-hairline bg-surface p-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
                {t('orderSummary')}
              </h2>

              <dl className="mt-5 space-y-3 border-b border-hairline pb-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-secondary">{t('subtotal')}</dt>
                  <dd className="font-medium tabular-nums">
                    {formatVnd(subtotal, locale)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-secondary">{t('shipping')}</dt>
                  <dd className="font-medium tabular-nums">
                    {shippingFee === 0
                      ? t('shippingFree')
                      : formatVnd(shippingFee, locale)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  {t('estimatedTotal')}
                </span>
                <Price amount={estimatedTotal} size="lg" />
              </div>

              {!isAuthenticated && (
                <p className="mt-4 text-xs text-muted">{t('guestNotice')}</p>
              )}

              <Link
                href="/checkout"
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xs bg-accent text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                {t('checkout')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
