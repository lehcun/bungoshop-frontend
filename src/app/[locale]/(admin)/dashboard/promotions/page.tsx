'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  useAdminPromotions,
  useCreatePromotion,
  useDeletePromotion,
  useUpdatePromotion,
} from '@/hook/useAdmin';
import { formatVnd } from '@/lib/utils';
import type { AdminPromotion } from '@/models/admin';

const EMPTY_FORM = {
  code: '',
  description: '',
  discountType: 'PERCENT' as 'PERCENT' | 'AMOUNT',
  discountPercent: '10',
  discountAmount: '',
  minOrderAmount: '',
  maxDiscountAmount: '',
  maxUses: '',
  active: true,
};

export default function AdminPromotionsPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const locale = useLocale() === 'en' ? 'en' : 'vi';

  const { data: promotions = [], isLoading } = useAdminPromotions();
  const createPromo = useCreatePromotion();
  const updatePromo = useUpdatePromotion();
  const deletePromo = useDeletePromotion();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPromotion | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: AdminPromotion) => {
    setEditing(p);
    setForm({
      code: p.code,
      description: p.description ?? '',
      discountType: p.discountType,
      discountPercent: p.discountPercent ? String(p.discountPercent) : '',
      discountAmount: p.discountAmount ? String(p.discountAmount) : '',
      minOrderAmount: p.minOrderAmount ? String(p.minOrderAmount) : '',
      maxDiscountAmount: p.maxDiscountAmount ? String(p.maxDiscountAmount) : '',
      maxUses: p.maxUses ? String(p.maxUses) : '',
      active: p.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || undefined,
      discountType: form.discountType,
      discountPercent:
        form.discountType === 'PERCENT' && form.discountPercent
          ? Number(form.discountPercent)
          : undefined,
      discountAmount:
        form.discountType === 'AMOUNT' && form.discountAmount
          ? Number(form.discountAmount)
          : undefined,
      minOrderAmount: form.minOrderAmount
        ? Number(form.minOrderAmount)
        : undefined,
      maxDiscountAmount: form.maxDiscountAmount
        ? Number(form.maxDiscountAmount)
        : undefined,
      maxUses: form.maxUses ? Number(form.maxUses) : undefined,
      active: form.active,
    };

    try {
      if (editing) {
        await updatePromo.mutateAsync({ id: editing.id, payload });
      } else {
        await createPromo.mutateAsync(payload);
      }
      toast.success(t('promotionSaved'));
      setModalOpen(false);
    } catch {
      toast.error('Could not save promotion');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePromo.mutateAsync(id);
      toast.success(t('promotionDeleted'));
    } catch {
      toast.error('Could not delete promotion');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
          {t('promotions')}
        </h1>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          {t('addPromotion')}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xs border border-hairline bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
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
              promotions.map((p) => (
                <tr key={p.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-ink">
                      {p.code}
                    </p>
                    {p.description && (
                      <p className="text-xs text-muted">{p.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {p.discountType === 'PERCENT'
                      ? `${Number(p.discountPercent ?? 0)}%`
                      : formatVnd(p.discountAmount ?? 0, locale)}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">
                    {p.minOrderAmount
                      ? formatVnd(p.minOrderAmount, locale)
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums">
                    {p.usedCount} / {p.maxUses ?? '∞'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.active ? 'success' : 'neutral'}>
                      {p.active ? t('active') : t('inactive')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-xs border border-hairline p-1.5 text-ink hover:border-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="rounded-xs border border-hairline p-1.5 text-danger hover:border-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('editPromotion') : t('addPromotion')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Promo Code"
            required
            value={form.code}
            onChange={(e) =>
              setForm((s) => ({ ...s, code: e.target.value.toUpperCase() }))
            }
            placeholder="BUNGO15"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) =>
              setForm((s) => ({ ...s, description: e.target.value }))
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Type
              </label>
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    discountType: e.target.value as 'PERCENT' | 'AMOUNT',
                  }))
                }
                className="h-11 rounded-xs border border-hairline bg-surface px-3 text-sm"
              >
                <option value="PERCENT">PERCENT (%)</option>
                <option value="AMOUNT">AMOUNT (VND)</option>
              </select>
            </div>
            {form.discountType === 'PERCENT' ? (
              <Input
                label="Percent (%)"
                type="number"
                required
                min={1}
                max={100}
                value={form.discountPercent}
                onChange={(e) =>
                  setForm((s) => ({ ...s, discountPercent: e.target.value }))
                }
              />
            ) : (
              <Input
                label="Amount (VND)"
                type="number"
                required
                min={1000}
                value={form.discountAmount}
                onChange={(e) =>
                  setForm((s) => ({ ...s, discountAmount: e.target.value }))
                }
              />
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Min Order"
              type="number"
              min={0}
              value={form.minOrderAmount}
              onChange={(e) =>
                setForm((s) => ({ ...s, minOrderAmount: e.target.value }))
              }
            />
            <Input
              label="Max Discount"
              type="number"
              min={0}
              value={form.maxDiscountAmount}
              onChange={(e) =>
                setForm((s) => ({ ...s, maxDiscountAmount: e.target.value }))
              }
            />
            <Input
              label="Max Uses"
              type="number"
              min={1}
              value={form.maxUses}
              onChange={(e) => setForm((s) => ({ ...s, maxUses: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) =>
                setForm((s) => ({ ...s, active: e.target.checked }))
              }
            />
            {t('active')}
          </label>
          <Button
            type="submit"
            variant="accent"
            size="md"
            fullWidth
            loading={createPromo.isPending || updatePromo.isPending}
          >
            {tCommon('save')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
