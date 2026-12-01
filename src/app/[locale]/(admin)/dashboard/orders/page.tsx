'use client';

import { Eye, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Price } from '@/components/ui/Price';
import { useAdminOrders, useUpdateOrderStatus } from '@/hook/useAdmin';
import { formatOrderDate, formatVnd } from '@/lib/utils';
import type { AdminOrder, AdminOrderStatus } from '@/models/admin';

const STATUS_TABS: Array<'ALL' | AdminOrderStatus> = [
  'ALL',
  'PENDING',
  'PAID',
  'SHIPPED',
  'COMPLETED',
  'CANCELED',
  'REFUNDED',
];

const NEXT_TRANSITIONS: Record<AdminOrderStatus, AdminOrderStatus[]> = {
  PENDING: ['PAID', 'CANCELED'],
  PAID: ['SHIPPED', 'REFUNDED'],
  SHIPPED: ['COMPLETED', 'REFUNDED'],
  COMPLETED: [],
  CANCELED: [],
  REFUNDED: [],
};

export default function AdminOrdersPage() {
  const t = useTranslations('admin');
  const tAccount = useTranslations('account');
  const tCommon = useTranslations('common');
  const locale = useLocale() === 'en' ? 'en' : 'vi';

  const [statusFilter, setStatusFilter] = useState<'ALL' | AdminOrderStatus>(
    'ALL',
  );
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const { data: ordersRes, isLoading } = useAdminOrders({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    search: search.trim() || undefined,
    limit: 30,
  });
  const updateStatus = useUpdateOrderStatus();

  const orders = ordersRes?.data ?? [];

  const handleTransition = async (
    orderId: string,
    nextStatus: AdminOrderStatus,
  ) => {
    try {
      const updated = await updateStatus.mutateAsync({
        id: orderId,
        status: nextStatus,
        canceledReason: cancelReason.trim() || undefined,
      });
      setSelectedOrder(updated);
      setCancelReason('');
      toast.success(t('orderStatusUpdated'));
    } catch {
      toast.error('Invalid status transition');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
          {t('orders')}
        </h1>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tAccount('orderSearchPlaceholder')}
            className="h-9 w-64 rounded-xs border border-hairline bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`h-8 rounded-xs border px-3 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
              statusFilter === tab
                ? 'border-ink bg-ink text-canvas'
                : 'border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink'
            }`}
          >
            {tab === 'ALL' ? tAccount('orderAll') : tAccount(`status${tab}`)}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-xs border border-hairline bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">Order Code</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  {tCommon('loading')}
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-ink">
                      {order.orderCode}
                    </p>
                    <p className="text-[11px] text-muted">
                      {formatOrderDate(order.createdAt, locale)}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-medium text-ink">
                      {order.user?.name ?? order.shippingSnapshot?.recipient ?? '—'}
                    </p>
                    <p className="text-muted">{order.user?.email ?? ''}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {order.paymentMethod ?? 'COD'}
                  </td>
                  <td className="px-4 py-3">
                    <Price amount={order.totalPrice} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        order.status === 'COMPLETED' || order.status === 'PAID'
                          ? 'success'
                          : order.status === 'CANCELED' ||
                              order.status === 'REFUNDED'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {tAccount(`status${order.status}`)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1 rounded-xs border border-hairline px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail & State Machine Drawer */}
      <Drawer
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        side="right"
        title={
          selectedOrder
            ? `${t('orderDetail')} · ${selectedOrder.orderCode}`
            : t('orderDetail')
        }
        className="max-w-lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-sm font-bold">
                  {selectedOrder.orderCode}
                </p>
                <p className="text-xs text-muted">
                  {formatOrderDate(selectedOrder.createdAt, locale)}
                </p>
              </div>
              <Badge variant="new">
                {tAccount(`status${selectedOrder.status}`)}
              </Badge>
            </div>

            {selectedOrder.shippingSnapshot && (
              <div className="rounded-xs border border-hairline bg-canvas p-4 text-xs">
                <p className="font-semibold text-ink">
                  {selectedOrder.shippingSnapshot.recipient} ·{' '}
                  {selectedOrder.shippingSnapshot.phone}
                </p>
                <p className="mt-1 text-ink-secondary">
                  {selectedOrder.shippingSnapshot.line1},{' '}
                  {selectedOrder.shippingSnapshot.city}
                </p>
                {selectedOrder.note && (
                  <p className="mt-2 italic text-muted">
                    Note: {selectedOrder.note}
                  </p>
                )}
              </div>
            )}

            <ul className="divide-y divide-hairline border-t border-b border-hairline text-sm">
              {selectedOrder.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium text-ink">{item.productName}</p>
                    <p className="text-xs text-muted">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatVnd(item.totalPrice, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatVnd(selectedOrder.subtotalPrice, locale)}
                </span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {formatVnd(selectedOrder.shippingFeePrice, locale)}
                </span>
              </div>
              {selectedOrder.discountPrice > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount ({selectedOrder.promotionCode})</span>
                  <span className="tabular-nums">
                    -{formatVnd(selectedOrder.discountPrice, locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-hairline pt-2 font-bold">
                <span>Total</span>
                <Price amount={selectedOrder.totalPrice} size="md" />
              </div>
            </div>

            {/* State Machine Transitions */}
            {NEXT_TRANSITIONS[selectedOrder.status].length > 0 && (
              <div className="space-y-3 border-t border-hairline pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                  {t('updateStatus')}
                </p>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder={t('cancelReasonPlaceholder')}
                  className="h-9 w-full rounded-xs border border-hairline bg-canvas px-3 text-xs focus:border-ink focus:outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  {NEXT_TRANSITIONS[selectedOrder.status].map((next) => (
                    <Button
                      key={next}
                      size="sm"
                      variant={
                        next === 'CANCELED' || next === 'REFUNDED'
                          ? 'danger'
                          : 'primary'
                      }
                      loading={updateStatus.isPending}
                      onClick={() => handleTransition(selectedOrder.id, next)}
                    >
                      → {tAccount(`status${next}`)}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
