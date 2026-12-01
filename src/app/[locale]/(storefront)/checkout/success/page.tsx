'use client';

import { CheckCircle2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { useOrderDetail } from '@/hook/useAccount';
import { Link } from '@/i18n/navigation';
import { formatVnd } from '@/lib/utils';

function CheckoutSuccessContent() {
  const t = useTranslations('checkout');
  const locale = useLocale() === 'en' ? 'en' : 'vi';
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { data: order } = useOrderDetail(orderId);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-xs border border-hairline bg-surface p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-pill bg-success-soft text-success">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink">
          {t('successTitle')}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">{t('successSubtitle')}</p>

        {order && (
          <div className="mt-8 space-y-4 rounded-xs border border-hairline bg-canvas p-5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {t('orderCode')}
                </p>
                <p className="font-mono text-base font-bold text-ink">
                  {order.orderCode}
                </p>
              </div>
              <Badge variant="success">{order.status}</Badge>
            </div>

            {order.shippingSnapshot && (
              <div className="text-xs text-ink-secondary">
                <p className="font-semibold text-ink">
                  {order.shippingSnapshot.recipient} ·{' '}
                  {order.shippingSnapshot.phone}
                </p>
                <p>
                  {order.shippingSnapshot.line1}, {order.shippingSnapshot.city}
                </p>
              </div>
            )}

            <ul className="divide-y divide-hairline border-t border-hairline pt-2 text-sm">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-ink">
                    {item.productName}{' '}
                    <span className="text-xs text-muted">× {item.quantity}</span>
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatVnd(item.totalPrice, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-hairline pt-3">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                Total
              </span>
              <Price amount={order.totalPrice} size="md" />
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/user/order"
            className="inline-flex h-11 items-center rounded-xs bg-ink px-6 text-xs font-semibold uppercase tracking-[0.12em] text-canvas hover:bg-ink-secondary"
          >
            {t('viewOrders')}
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-11 items-center rounded-xs border border-hairline bg-surface px-6 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:border-ink"
          >
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
