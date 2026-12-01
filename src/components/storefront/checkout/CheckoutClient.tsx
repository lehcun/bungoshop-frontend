'use client';

import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Check, Plus, Tag, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import { useCreateAddress, useMyAddresses } from '@/hook/useAccount';
import { useUnifiedCart } from '@/hook/useUnifiedCart';
import { Link, useRouter } from '@/i18n/navigation';
import {
  checkoutOrder,
  createMomoUrl,
  createVnpayUrl,
  validatePromotion,
} from '@/lib/api/account';
import { queryKeys } from '@/lib/query-keys';
import { formatVnd } from '@/lib/utils';
import type { PaymentMethod, PromotionEvaluation } from '@/models/account';

export function CheckoutClient() {
  const t = useTranslations('checkout');
  const tCart = useTranslations('cart');
  const tAccount = useTranslations('account');
  const locale = useLocale() === 'en' ? 'en' : 'vi';
  const router = useRouter();
  const queryClient = useQueryClient();

  const { items, subtotal, freeShippingThreshold } = useUnifiedCart();
  const { data: addresses = [], isLoading: addressesLoading } = useMyAddresses();
  const createAddressMutation = useCreateAddress();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [note, setNote] = useState('');

  // Promotion state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromotionEvaluation | null>(
    null,
  );
  const [promoLoading, setPromoLoading] = useState(false);

  // Quick-add address modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    recipient: '',
    phone: '',
    line1: '',
    city: '',
    label: 'Home',
    isDefault: true,
  });

  const [placingOrder, setPlacingOrder] = useState(false);

  const effectiveAddressId = useMemo(() => {
    if (selectedAddressId) return selectedAddressId;
    const def = addresses.find((a) => a.isDefault) ?? addresses[0];
    return def?.id ?? null;
  }, [addresses, selectedAddressId]);

  const shippingFee =
    subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 30_000;
  const discountAmount = appliedPromo?.discountAmount ?? 0;
  const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    try {
      const result = await validatePromotion({
        code: promoInput.trim(),
        subtotal,
        productIds: items.map((i) => i.productId),
      });
      setAppliedPromo(result);
      toast.success(t('promoApplied', { code: result.code }));
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Invalid promotion code')
        : 'Invalid promotion code';
      toast.error(String(msg));
    } finally {
      setPromoLoading(false);
    }
  };

  const handleQuickAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createAddressMutation.mutateAsync(newAddr);
      setSelectedAddressId(created.id);
      setAddModalOpen(false);
      setNewAddr({
        recipient: '',
        phone: '',
        line1: '',
        city: '',
        label: 'Home',
        isDefault: false,
      });
      toast.success(tAccount('addressSaved'));
    } catch {
      toast.error('Could not save address');
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error(t('emptyCartError'));
      return;
    }
    if (!effectiveAddressId) {
      toast.error(t('selectAddressError'));
      return;
    }

    const cartItemIds = items
      .map((i) => i.cartItemId)
      .filter((id): id is string => Boolean(id));

    if (cartItemIds.length === 0) {
      toast.error(t('emptyCartError'));
      return;
    }

    setPlacingOrder(true);
    try {
      const order = await checkoutOrder({
        paymentMethod,
        shippingAddressId: effectiveAddressId,
        cartItemIds,
        promotionCode: appliedPromo?.code,
        note: note.trim() || undefined,
      });

      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders.myList });

      if (paymentMethod === 'VNPay') {
        const url = await createVnpayUrl(order.id);
        window.location.href = url;
        return;
      }

      if (paymentMethod === 'MOMO') {
        const url = await createMomoUrl(order.id);
        window.location.href = url;
        return;
      }

      router.push(`/checkout/success?orderId=${encodeURIComponent(order.id)}`);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Checkout failed')
        : 'Checkout failed';
      toast.error(String(msg));
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <EmptyState
          title={tCart('emptyTitle')}
          description={t('emptyCartError')}
          action={
            <Link
              href="/shop"
              className="inline-flex h-11 items-center rounded-xs bg-ink px-6 text-xs font-semibold uppercase tracking-[0.12em] text-canvas"
            >
              {tCart('exploreCta')}
            </Link>
          }
        />
      </main>
    );
  }

  const paymentOptions: {
    value: PaymentMethod;
    title: string;
    desc: string;
    badge?: string;
    badgeClass?: string;
  }[] = [
    {
      value: 'COD',
      title: t('codTitle'),
      desc: t('codDesc'),
      badge: 'COD',
      badgeClass: 'border border-hairline bg-canvas text-ink',
    },
    {
      value: 'VNPay',
      title: t('vnpayTitle'),
      desc: t('vnpayDesc'),
      badge: 'VNPay',
      badgeClass: 'bg-vnpay text-white',
    },
    {
      value: 'MOMO',
      title: t('momoTitle'),
      desc: t('momoDesc'),
      badge: 'MoMo',
      badgeClass: 'bg-momo text-white',
    },
  ];

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <h1 className="border-b border-hairline pb-6 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-5xl">
        {t('title')}
      </h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Left Column: Address + Note + Payment */}
        <div className="space-y-8 lg:col-span-7">
          {/* 1. Shipping Address */}
          <section className="rounded-xs border border-hairline bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
                1. {t('shippingAddress')}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.1em] text-accent hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                {t('addNewAddress')}
              </button>
            </div>

            {addressesLoading ? (
              <p className="mt-4 text-sm text-muted">...</p>
            ) : addresses.length === 0 ? (
              <div className="mt-4 rounded-xs border border-dashed border-hairline p-6 text-center">
                <p className="text-sm text-ink-secondary">{t('noAddresses')}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setAddModalOpen(true)}
                >
                  {t('addNewAddress')}
                </Button>
              </div>
            ) : (
              <div className="mt-4 grid gap-3">
                {addresses.map((addr) => {
                  const active = addr.id === effectiveAddressId;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`flex items-start justify-between gap-4 rounded-xs border p-4 text-left transition-colors ${
                        active
                          ? 'border-ink bg-canvas'
                          : 'border-hairline bg-surface hover:border-ink/50'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-ink">
                            {addr.recipient}
                          </span>
                          <span className="text-xs text-ink-secondary">
                            {addr.phone}
                          </span>
                          {addr.label && (
                            <Badge variant="neutral">{addr.label}</Badge>
                          )}
                          {addr.isDefault && (
                            <Badge variant="new">{t('defaultBadge')}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-ink-secondary">
                          {addr.line1}, {addr.city}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border ${
                          active
                            ? 'border-ink bg-ink text-canvas'
                            : 'border-hairline'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Payment Method */}
          <section className="rounded-xs border border-hairline bg-surface p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
              2. {t('paymentMethod')}
            </h2>

            <div className="mt-4 grid gap-3">
              {paymentOptions.map((opt) => {
                const active = paymentMethod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPaymentMethod(opt.value)}
                    className={`flex items-center justify-between gap-4 rounded-xs border p-4 text-left transition-colors ${
                      active
                        ? 'border-ink bg-canvas'
                        : 'border-hairline bg-surface hover:border-ink/50'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {opt.badge && (
                        <span
                          className={`rounded-xs px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${opt.badgeClass}`}
                        >
                          {opt.badge}
                        </span>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {opt.title}
                        </p>
                        <p className="text-xs text-ink-secondary">{opt.desc}</p>
                      </div>
                    </div>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border ${
                        active
                          ? 'border-ink bg-ink text-canvas'
                          : 'border-hairline'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Order Note */}
          <section className="rounded-xs border border-hairline bg-surface p-6">
            <label
              htmlFor="order-note"
              className="block font-display text-sm font-bold uppercase tracking-[0.12em] text-ink"
            >
              3. {t('orderNote')}
            </label>
            <textarea
              id="order-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('orderNotePlaceholder')}
              className="mt-3 w-full rounded-xs border border-hairline bg-canvas p-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </section>
        </div>

        {/* Right Column: Sticky Order Summary & Promo Code */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-xs border border-hairline bg-surface p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-ink">
              {tCart('orderSummary')}
            </h2>

            <ul className="mt-4 max-h-72 divide-y divide-hairline overflow-y-auto border-b border-hairline pb-4">
              {items.map((item) => (
                <li key={item.key} className="flex items-center gap-3.5 py-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xs bg-surface-subtle">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted">
                      {[item.color, item.size].filter(Boolean).join(' / ')} ×{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <Price amount={item.lineTotal} size="sm" />
                </li>
              ))}
            </ul>

            {/* Promotion Code */}
            <div className="border-b border-hairline py-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                {t('promotionCode')}
              </p>
              {appliedPromo ? (
                <div className="flex items-center justify-between rounded-xs border border-success/30 bg-success-soft px-3 py-2 text-xs text-success">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Tag className="h-3.5 w-3.5" />
                    {appliedPromo.code} (-{formatVnd(appliedPromo.discountAmount, locale)})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput('');
                    }}
                    className="inline-flex items-center gap-1 font-semibold hover:underline"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t('removePromo')}
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder={t('promotionPlaceholder')}
                    className="h-10 flex-1 rounded-xs border border-hairline bg-canvas px-3 text-xs uppercase tracking-[0.08em] text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-muted focus:border-ink focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={promoLoading}
                    onClick={handleApplyPromo}
                  >
                    {t('apply')}
                  </Button>
                </div>
              )}
            </div>

            {/* Totals */}
            <dl className="space-y-2.5 border-b border-hairline py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-secondary">{tCart('subtotal')}</dt>
                <dd className="font-medium tabular-nums">
                  {formatVnd(subtotal, locale)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-secondary">{tCart('shipping')}</dt>
                <dd className="font-medium tabular-nums">
                  {shippingFee === 0
                    ? tCart('shippingFree')
                    : formatVnd(shippingFee, locale)}
                </dd>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>{t('discount')}</dt>
                  <dd className="font-semibold tabular-nums">
                    -{formatVnd(discountAmount, locale)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                {tCart('estimatedTotal')}
              </span>
              <Price amount={finalTotal} size="lg" />
            </div>

            <Button
              type="button"
              variant="accent"
              size="lg"
              fullWidth
              loading={placingOrder}
              onClick={handlePlaceOrder}
              className="mt-6"
            >
              {t('placeOrder')}
            </Button>
          </div>
        </aside>
      </div>

      {/* Quick-Add Address Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title={t('addNewAddress')}
      >
        <form onSubmit={handleQuickAddAddress} className="space-y-4">
          <Input
            label={tAccount('recipient')}
            required
            value={newAddr.recipient}
            onChange={(e) =>
              setNewAddr((s) => ({ ...s, recipient: e.target.value }))
            }
          />
          <Input
            label={tAccount('phone')}
            required
            value={newAddr.phone}
            onChange={(e) => setNewAddr((s) => ({ ...s, phone: e.target.value }))}
          />
          <Input
            label={tAccount('line1')}
            required
            value={newAddr.line1}
            onChange={(e) => setNewAddr((s) => ({ ...s, line1: e.target.value }))}
          />
          <Input
            label={tAccount('city')}
            required
            value={newAddr.city}
            onChange={(e) => setNewAddr((s) => ({ ...s, city: e.target.value }))}
          />
          <Input
            label={tAccount('label')}
            value={newAddr.label}
            onChange={(e) => setNewAddr((s) => ({ ...s, label: e.target.value }))}
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            loading={createAddressMutation.isPending}
          >
            {tAccount('addAddress')}
          </Button>
        </form>
      </Modal>
    </main>
  );
}
