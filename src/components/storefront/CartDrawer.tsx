'use client';

import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Price } from '@/components/ui/Price';
import { useUnifiedCart } from '@/hook/useUnifiedCart';
import { Link } from '@/i18n/navigation';
import { formatVnd } from '@/lib/utils';
import { useCartDrawerStore } from '@/store/useCartDrawerStore';

export function CartDrawer() {
  const { isOpen, close } = useCartDrawerStore();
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

  const progress = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100),
  );

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      side="right"
      title={`${t('title')} (${totalItems})`}
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="uppercase tracking-[0.1em] text-ink-secondary">
                {t('subtotal')}
              </span>
              <Price amount={subtotal} size="md" />
            </div>

            {!isAuthenticated && (
              <p className="text-[11px] text-muted">{t('guestNotice')}</p>
            )}

            <div className="grid gap-2">
              <Link
                href="/checkout"
                onClick={close}
                className="inline-flex h-11 w-full items-center justify-center rounded-xs bg-accent text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                {t('checkout')}
              </Link>
              <Link
                href="/cart"
                onClick={close}
                className="inline-flex h-10 w-full items-center justify-center rounded-xs border border-hairline bg-surface text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink"
              >
                {t('viewFullCart')}
              </Link>
            </div>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          className="border-none bg-transparent py-12"
          action={
            <Link
              href="/shop"
              onClick={close}
              className="inline-flex h-10 items-center rounded-xs bg-ink px-5 text-xs font-semibold uppercase tracking-[0.1em] text-canvas"
            >
              {t('exploreCta')}
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {/* Free Shipping Progress Bar */}
          <div className="rounded-xs border border-hairline bg-canvas p-3.5">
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

          {/* Line Items */}
          <ul className="divide-y divide-hairline">
            {items.map((item) => (
              <li key={item.key} className="flex gap-4 py-4">
                <Link
                  href={`/product/${item.slug}`}
                  onClick={close}
                  className="relative h-24 w-18 shrink-0 overflow-hidden rounded-xs bg-surface-subtle"
                >
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={close}
                        className="truncate text-sm font-medium text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item)}
                        aria-label={t('remove')}
                        className="text-muted transition-colors hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {[item.color, item.size].filter(Boolean).join(' / ')}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-xs border border-hairline">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                        className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.maxStock}
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                        className="flex h-7 w-7 items-center justify-center text-ink-secondary hover:bg-surface-subtle hover:text-ink disabled:opacity-35"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <Price amount={item.lineTotal} size="sm" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
