'use client';

import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  useCreateAddress,
  useDeleteAddress,
  useMyAddresses,
  useUpdateAddress,
} from '@/hook/useAccount';
import type { Address } from '@/models/account';

const EMPTY_FORM = {
  recipient: '',
  phone: '',
  line1: '',
  city: '',
  label: 'Home',
  isDefault: false,
};

export default function UserAddressPage() {
  const t = useTranslations('account');
  const tCheckout = useTranslations('checkout');
  const tCommon = useTranslations('common');

  const { data: addresses = [], isLoading } = useMyAddresses();
  const createAddr = useCreateAddress();
  const updateAddr = useUpdateAddress();
  const deleteAddr = useDeleteAddress();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, isDefault: addresses.length === 0 });
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    setForm({
      recipient: addr.recipient,
      phone: addr.phone,
      line1: addr.line1,
      city: addr.city,
      label: addr.label ?? 'Home',
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateAddr.mutateAsync({ id: editing.id, data: form });
      } else {
        await createAddr.mutateAsync(form);
      }
      toast.success(t('addressSaved'));
      setModalOpen(false);
    } catch {
      toast.error('Failed to save address');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAddr.mutateAsync(id);
      toast.success(t('addressDeleted'));
    } catch {
      toast.error('Failed to delete address');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold uppercase tracking-[0.06em] text-ink">
          {t('addresses')}
        </h2>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          {t('addAddress')}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted">{tCommon('loading')}</p>
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title={tCheckout('noAddresses')}
          action={
            <Button variant="primary" size="sm" onClick={openCreate}>
              {t('addAddress')}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-xs border border-hairline bg-surface p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {addr.recipient}
                  </span>
                  {addr.label && <Badge variant="neutral">{addr.label}</Badge>}
                  {addr.isDefault && (
                    <Badge variant="new">{tCheckout('defaultBadge')}</Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{addr.phone}</p>
                <p className="mt-2 text-sm text-ink-secondary">
                  {addr.line1}, {addr.city}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-4 border-t border-hairline pt-3 text-xs font-semibold uppercase tracking-[0.08em]">
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="inline-flex items-center gap-1 text-ink hover:text-accent"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {tCommon('edit')}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="inline-flex items-center gap-1 text-muted hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {tCommon('delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('editAddress') : t('addAddress')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label={t('recipient')}
            required
            value={form.recipient}
            onChange={(e) => setForm((s) => ({ ...s, recipient: e.target.value }))}
          />
          <Input
            label={t('phone')}
            required
            value={form.phone}
            onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
          />
          <Input
            label={t('line1')}
            required
            value={form.line1}
            onChange={(e) => setForm((s) => ({ ...s, line1: e.target.value }))}
          />
          <Input
            label={t('city')}
            required
            value={form.city}
            onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
          />
          <Input
            label={t('label')}
            value={form.label}
            onChange={(e) => setForm((s) => ({ ...s, label: e.target.value }))}
          />
          <label className="flex items-center gap-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) =>
                setForm((s) => ({ ...s, isDefault: e.target.checked }))
              }
            />
            {t('setAsDefault')}
          </label>
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            loading={createAddr.isPending || updateAddr.isPending}
          >
            {tCommon('save')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
