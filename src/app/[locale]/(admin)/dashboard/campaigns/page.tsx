'use client';

import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  useAdminCampaigns,
  useCreateCampaign,
  useDeleteCampaign,
  useUpdateCampaign,
} from '@/hook/useAdmin';
import { uploadImageToCloudinary } from '@/lib/api/admin';
import type { AdminCampaign } from '@/models/admin';

const EMPTY_CAMPAIGN = {
  title: '',
  subtitle: '',
  type: 'HERO' as 'HERO' | 'LOOKBOOK',
  imageUrl: '',
  ctaLabel: 'Explore Drop',
  ctaHref: '/shop',
  sortOrder: '0',
  isActive: true,
};

export default function AdminCampaignsPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');

  const { data: campaigns = [], isLoading } = useAdminCampaigns();
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const deleteCampaign = useDeleteCampaign();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCampaign | null>(null);
  const [form, setForm] = useState(EMPTY_CAMPAIGN);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_CAMPAIGN);
    setModalOpen(true);
  };

  const openEdit = (c: AdminCampaign) => {
    setEditing(c);
    setForm({
      title: c.title,
      subtitle: c.subtitle ?? '',
      type: c.type,
      imageUrl: c.imageUrl,
      ctaLabel: c.ctaLabel ?? '',
      ctaHref: c.ctaHref ?? '',
      sortOrder: String(c.sortOrder),
      isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file, 'bungoshop/campaigns');
      setForm((s) => ({ ...s, imageUrl: url }));
      toast.success('Uploaded to Cloudinary');
    } catch {
      toast.error('Cloudinary upload failed — paste URL below');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || undefined,
      type: form.type,
      imageUrl: form.imageUrl.trim(),
      ctaLabel: form.ctaLabel.trim() || undefined,
      ctaHref: form.ctaHref.trim() || undefined,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    };

    try {
      if (editing) {
        await updateCampaign.mutateAsync({ id: editing.id, payload });
      } else {
        await createCampaign.mutateAsync(payload);
      }
      toast.success(t('campaignSaved'));
      setModalOpen(false);
    } catch {
      toast.error('Could not save campaign');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCampaign.mutateAsync(id);
      toast.success(t('campaignDeleted'));
    } catch {
      toast.error('Could not delete campaign');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
          {t('campaigns')}
        </h1>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          {t('addCampaign')}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted">{tCommon('loading')}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {campaigns.map((c) => (
            <article
              key={c.id}
              className="overflow-hidden rounded-xs border border-hairline bg-surface"
            >
              <div className="relative aspect-[16/9] w-full bg-surface-subtle">
                {c.imageUrl && (
                  <Image
                    src={c.imageUrl}
                    alt={c.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge variant={c.type === 'HERO' ? 'hot' : 'new'}>
                    {c.type}
                  </Badge>
                  <Badge variant={c.isActive ? 'success' : 'neutral'}>
                    {c.isActive ? t('active') : t('inactive')}
                  </Badge>
                </div>
              </div>

              <div className="p-5">
                <h2 className="font-display text-lg font-bold uppercase text-ink">
                  {c.title}
                </h2>
                {c.subtitle && (
                  <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                    {c.subtitle}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
                  <span className="font-mono text-[11px] text-muted">
                    Order #{c.sortOrder} · {c.ctaHref ?? '/shop'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="rounded-xs border border-hairline p-1.5 text-ink hover:border-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="rounded-xs border border-hairline p-1.5 text-danger hover:border-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('editCampaign') : t('addCampaign')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
          />
          <Input
            label="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm((s) => ({ ...s, subtitle: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    type: e.target.value as 'HERO' | 'LOOKBOOK',
                  }))
                }
                className="h-11 rounded-xs border border-hairline bg-surface px-3 text-sm"
              >
                <option value="HERO">HERO</option>
                <option value="LOOKBOOK">LOOKBOOK</option>
              </select>
            </div>
            <Input
              label="Sort Order"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) =>
                setForm((s) => ({ ...s, sortOrder: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Banner Image
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-ink bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-canvas">
                <Upload className="h-3 w-3" />
                {uploading ? '...' : t('uploadCloudinary')}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
              </label>
            </div>
            <Input
              required
              value={form.imageUrl}
              onChange={(e) =>
                setForm((s) => ({ ...s, imageUrl: e.target.value }))
              }
              placeholder="https://res.cloudinary.com/..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="CTA Label"
              value={form.ctaLabel}
              onChange={(e) =>
                setForm((s) => ({ ...s, ctaLabel: e.target.value }))
              }
            />
            <Input
              label="CTA Link"
              value={form.ctaHref}
              onChange={(e) => setForm((s) => ({ ...s, ctaHref: e.target.value }))}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm((s) => ({ ...s, isActive: e.target.checked }))
              }
            />
            {t('active')}
          </label>

          <Button
            type="submit"
            variant="accent"
            size="md"
            fullWidth
            loading={createCampaign.isPending || updateCampaign.isPending}
          >
            {tCommon('save')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
