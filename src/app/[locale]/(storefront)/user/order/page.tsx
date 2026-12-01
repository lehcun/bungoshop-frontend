'use client';

import { Package, RotateCcw, Search, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import {
  useCancelOrder,
  useCreateReview,
  useMyOrders,
  useReOrder,
} from '@/hook/useAccount';
import { Link } from '@/i18n/navigation';
import { formatOrderDate } from '@/lib/utils';
import type { OrderItem, OrderStatus } from '@/models/account';
import { useCartDrawerStore } from '@/store/useCartDrawerStore';

const STATUS_TABS: Array<'all' | OrderStatus> = [
  'all',
  'PENDING',
  'PAID',
  'SHIPPED',
  'COMPLETED',
  'CANCELED',
];

const TIMELINE_STEPS: OrderStatus[] = [
  'PENDING',
  'PAID',
  'SHIPPED',
  'COMPLETED',
];

function statusBadgeVariant(status: OrderStatus) {
  switch (status) {
    case 'COMPLETED':
    case 'PAID':
      return 'success' as const;
    case 'SHIPPED':
      return 'new' as const;
    case 'CANCELED':
    case 'REFUNDED':
      return 'danger' as const;
    default:
      return 'warning' as const;
  }
}

export default function UserOrdersPage() {
  const t = useTranslations('account');
  const tCommon = useTranslations('common');
  const locale = useLocale() === 'en' ? 'en' : 'vi';
  const openCart = useCartDrawerStore((s) => s.open);

  const [status, setStatus] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');

  const { data: orders = [], isLoading } = useMyOrders({
    status,
    search: search.trim() || undefined,
  });
  const cancelOrder = useCancelOrder();
  const reOrder = useReOrder();
  const createReview = useCreateReview();

  // Review modal state
  const [reviewItem, setReviewItem] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [imageUrlsText, setImageUrlsText] = useState('');

  const handleCancel = async (orderId: string) => {
    try {
      await cancelOrder.mutateAsync({ orderId });
      toast.success(t('orderCanceled'));
    } catch {
      toast.error('Could not cancel order');
    }
  };

  const handleReOrder = async (orderId: string) => {
    try {
      const res = await reOrder.mutateAsync(orderId);
      toast.success(t('reOrderAdded', { count: res.addedCount }));
      openCart();
    } catch {
      toast.error('Could not re-order');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem) return;

    const images = imageUrlsText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.startsWith('http'));

    try {
      await createReview.mutateAsync({
        productId: reviewItem.productId,
        variantId: reviewItem.variantId ?? undefined,
        rating,
        comment: comment.trim() || undefined,
        images: images.length > 0 ? images : undefined,
      });
      toast.success(t('reviewSubmitted'));
      setReviewItem(null);
      setRating(5);
      setComment('');
      setImageUrlsText('');
    } catch {
      toast.error('Could not submit review');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="font-display text-lg font-bold uppercase tracking-[0.06em] text-ink">
          {t('orders')}
        </h2>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('orderSearchPlaceholder')}
            className="h-9 w-full rounded-xs border border-hairline bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatus(tab)}
            className={`h-8 rounded-xs border px-3 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
              status === tab
                ? 'border-ink bg-ink text-canvas'
                : 'border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink'
            }`}
          >
            {tab === 'all' ? t('orderAll') : t(`status${tab}`)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-muted">{tCommon('loading')}</p>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title={t('noOrdersTitle')}
          description={t('noOrdersDesc')}
          action={
            <Link
              href="/shop"
              className="inline-flex h-10 items-center rounded-xs bg-ink px-5 text-xs font-semibold uppercase tracking-[0.1em] text-canvas"
            >
              Shop
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const activeStepIdx = TIMELINE_STEPS.indexOf(order.status);
            return (
              <article
                key={order.id}
                className="rounded-xs border border-hairline bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-ink">
                      {order.orderCode}
                    </p>
                    <p className="text-xs text-muted">
                      {formatOrderDate(order.createdAt, locale)} ·{' '}
                      {order.paymentMethod ?? 'COD'}
                    </p>
                  </div>
                  <Badge variant={statusBadgeVariant(order.status)}>
                    {t(`status${order.status}`)}
                  </Badge>
                </div>

                {/* Visual 4-Step Order Timeline */}
                {activeStepIdx >= 0 && (
                  <div className="my-4 grid grid-cols-4 gap-2">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const reached = idx <= activeStepIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1 w-full rounded-pill ${
                              reached ? 'bg-ink' : 'bg-surface-subtle'
                            }`}
                          />
                          <p
                            className={`text-[10px] font-semibold uppercase tracking-[0.1em] ${
                              reached ? 'text-ink' : 'text-muted'
                            }`}
                          >
                            {t(`status${step}`)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Order Items */}
                <ul className="divide-y divide-hairline border-t border-hairline">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xs bg-surface-subtle">
                          {item.imageUrl && (
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {item.productName}
                          </p>
                          <p className="text-xs text-muted">
                            {item.variantLabel} × {item.quantity}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Price amount={item.totalPrice} size="sm" />
                        {order.status === 'COMPLETED' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReviewItem(item)}
                          >
                            <Star className="h-3.5 w-3.5" />
                            {t('writeReview')}
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Order Footer Actions */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-[0.1em] text-muted">
                      Total:
                    </span>
                    <Price amount={order.totalPrice} size="md" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === 'PENDING' && (
                      <Button
                        variant="danger"
                        size="sm"
                        loading={cancelOrder.isPending}
                        onClick={() => handleCancel(order.id)}
                      >
                        {t('cancelOrder')}
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      loading={reOrder.isPending}
                      onClick={() => handleReOrder(order.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t('buyAgain')}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Write Review Modal */}
      <Modal
        open={Boolean(reviewItem)}
        onClose={() => setReviewItem(null)}
        title={t('reviewTitle')}
      >
        {reviewItem && (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <p className="text-sm font-semibold text-ink">
              {reviewItem.productName}
            </p>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                {t('reviewRating')}
              </p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating
                          ? 'fill-accent text-accent'
                          : 'text-hairline'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
              >
                {t('reviewComment')}
              </label>
              <textarea
                id="review-comment"
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('reviewCommentPlaceholder')}
                className="w-full rounded-xs border border-hairline bg-canvas p-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="review-images"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
              >
                {t('reviewImages')}
              </label>
              <textarea
                id="review-images"
                rows={2}
                value={imageUrlsText}
                onChange={(e) => setImageUrlsText(e.target.value)}
                placeholder="https://res.cloudinary.com/..."
                className="w-full rounded-xs border border-hairline bg-canvas p-3 text-xs text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            </div>

            <Button
              type="submit"
              variant="accent"
              size="md"
              fullWidth
              loading={createReview.isPending}
            >
              {t('submitReview')}
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
