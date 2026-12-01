'use client';

import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Price } from '@/components/ui/Price';
import {
  useCreateProduct,
  useDeleteProduct,
  useUpdateProduct,
} from '@/hook/useAdmin';
import { useBrands, useCategories, useProducts } from '@/hook/useCatalog';
import { uploadImageToCloudinary } from '@/lib/api/admin';
import type { Product, ProductStatus } from '@/models/catalog';

interface VariantFormRow {
  sku: string;
  color: string;
  colorHex: string;
  size: string;
  price: string;
  stock: string;
}

const EMPTY_VARIANT: VariantFormRow = {
  sku: '',
  color: 'Black',
  colorHex: '#0d0d0d',
  size: 'M',
  price: '',
  stock: '10',
};

export default function AdminProductsPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: productsRes, isLoading } = useProducts({
    q: search.trim() || undefined,
    page,
    limit: 12,
  });
  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [status, setStatus] = useState<'' | ProductStatus>('NEW');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [variants, setVariants] = useState<VariantFormRow[]>([
    { ...EMPTY_VARIANT },
  ]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setShortDescription('');
    setDescription('');
    setPrice('');
    setCompareAtPrice('');
    setStatus('NEW');
    setCategoryId(categories[0]?.id ?? '');
    setBrandId(brands[0]?.id ?? '');
    setIsFeatured(false);
    setImages([]);
    setManualImageUrl('');
    setVariants([{ ...EMPTY_VARIANT }]);
    setDrawerOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setName(product.name);
    setShortDescription(product.shortDescription ?? '');
    setDescription(product.description ?? '');
    setPrice(String(product.price));
    setCompareAtPrice(
      product.compareAtPrice ? String(product.compareAtPrice) : '',
    );
    setStatus(product.status ?? '');
    setCategoryId(product.category?.id ?? categories[0]?.id ?? '');
    setBrandId(product.brand?.id ?? '');
    setIsFeatured(Boolean(product.isFeatured));
    setImages(product.images.map((i) => i.url));
    setManualImageUrl('');
    setVariants(
      product.variants.length > 0
        ? product.variants.map((v) => ({
            sku: v.sku ?? '',
            color: v.color ?? '',
            colorHex: v.colorHex ?? '#0d0d0d',
            size: v.size ?? '',
            price: v.price ? String(v.price) : '',
            stock: String(v.stock),
          }))
        : [{ ...EMPTY_VARIANT }],
    );
    setDrawerOpen(true);
  };

  const handleCloudinaryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file, 'bungoshop/products');
      setImages((prev) => [...prev, url]);
      toast.success('Uploaded to Cloudinary');
    } catch {
      toast.error('Cloudinary upload failed — you can paste an image URL below');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      shortDescription: shortDescription.trim() || undefined,
      description: description.trim() || undefined,
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      status: status || undefined,
      isFeatured,
      categoryId,
      brandId: brandId || undefined,
      images: images.map((url, idx) => ({
        url,
        sortOrder: idx,
        isPrimary: idx === 0,
      })),
      variants: variants
        .filter((v) => v.size.trim() || v.color.trim())
        .map((v) => ({
          sku: v.sku.trim() || undefined,
          color: v.color.trim() || undefined,
          colorHex: v.colorHex || undefined,
          size: v.size.trim() || undefined,
          price: v.price ? Number(v.price) : undefined,
          stock: Math.max(0, Number(v.stock) || 0),
        })),
    };

    try {
      if (editing) {
        await updateProduct.mutateAsync({ id: editing.id, payload });
      } else {
        await createProduct.mutateAsync(payload);
      }
      toast.success(t('productSaved'));
      setDrawerOpen(false);
    } catch {
      toast.error('Could not save product');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct.mutateAsync(id);
      toast.success(t('productDeleted'));
    } catch {
      toast.error('Could not delete product');
    }
  };

  const products = productsRes?.data ?? [];
  const meta = productsRes?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
          {t('products')}
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={tCommon('searchPlaceholder')}
              className="h-9 w-60 rounded-xs border border-hairline bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </div>
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            {t('addProduct')}
          </Button>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-xs border border-hairline bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category / Brand</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">{t('stock')}</th>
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
              products.map((product) => {
                const totalStock = product.variants.reduce(
                  (s, v) => s + v.stock,
                  0,
                );
                return (
                  <tr key={product.id} className="hover:bg-canvas/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-xs bg-surface-subtle">
                          {product.images[0]?.url && (
                            <Image
                              src={product.images[0].url}
                              alt={product.name}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {product.name}
                          </p>
                          <p className="font-mono text-[11px] text-muted">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {product.category?.name ?? '—'} ·{' '}
                      {product.brand?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Price
                        amount={product.price}
                        compareAtPrice={product.compareAtPrice}
                        size="sm"
                      />
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <Badge
                        variant={
                          totalStock === 0
                            ? 'danger'
                            : totalStock <= 5
                              ? 'warning'
                              : 'success'
                        }
                      >
                        {totalStock} ({product.variants.length} var)
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {product.status ? (
                        <Badge
                          variant={
                            product.status === 'HOT'
                              ? 'hot'
                              : product.status === 'NEW'
                                ? 'new'
                                : 'best'
                          }
                        >
                          {product.status}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="rounded-xs border border-hairline p-1.5 text-ink hover:border-ink"
                          aria-label={tCommon('edit')}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          className="rounded-xs border border-hairline p-1.5 text-danger hover:border-danger"
                          aria-label={tCommon('delete')}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            {tCommon('previous')}
          </Button>
          <span className="px-3 text-xs font-semibold tabular-nums">
            {page} / {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            {tCommon('next')}
          </Button>
        </div>
      )}

      {/* Product Editor Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="right"
        title={editing ? t('editProduct') : t('addProduct')}
        className="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <Input
            label="Product Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Category
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-11 rounded-xs border border-hairline bg-surface px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Brand
              </label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="h-11 rounded-xs border border-hairline bg-surface px-3 text-sm"
              >
                <option value="">—</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Price (VND)"
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="Compare-At Price"
              type="number"
              min={0}
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as '' | ProductStatus)}
                className="h-11 rounded-xs border border-hairline bg-surface px-3 text-sm"
              >
                <option value="">None</option>
                <option value="NEW">NEW</option>
                <option value="HOT">HOT</option>
                <option value="BEST">BEST</option>
              </select>
            </div>
          </div>

          <Input
            label="Short Description"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
          />

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xs border border-hairline bg-surface p-3 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Featured on Homepage
          </label>

          {/* Dual Image Uploader (Cloudinary + Manual URL) */}
          <div className="space-y-3 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                {t('images')}
              </p>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-ink bg-ink px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-canvas hover:bg-ink-secondary">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? '...' : t('uploadCloudinary')}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={handleCloudinaryUpload}
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder={t('pasteImageUrl')}
                className="h-9 flex-1 rounded-xs border border-hairline bg-canvas px-3 text-xs focus:border-ink focus:outline-none"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddManualUrl}
              >
                {t('addUrl')}
              </Button>
            </div>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative h-20 w-16 overflow-hidden rounded-xs border border-hairline bg-surface-subtle"
                  >
                    <Image
                      src={url}
                      alt={`Product ${idx + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-xs bg-ink/80 text-canvas"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dynamic Variant Matrix */}
          <div className="space-y-3 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                {t('variants')}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setVariants((prev) => [...prev, { ...EMPTY_VARIANT }])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                {t('addVariant')}
              </Button>
            </div>

            <div className="space-y-2.5">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2 rounded-xs border border-hairline bg-canvas p-2.5"
                >
                  <input
                    type="color"
                    value={v.colorHex}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, colorHex: e.target.value } : row,
                        ),
                      )
                    }
                    className="col-span-1 h-8 w-full cursor-pointer rounded-xs border border-hairline bg-surface p-0.5"
                  />
                  <input
                    type="text"
                    placeholder="Color"
                    value={v.color}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, color: e.target.value } : row,
                        ),
                      )
                    }
                    className="col-span-2 h-8 rounded-xs border border-hairline bg-surface px-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Size"
                    value={v.size}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, size: e.target.value } : row,
                        ),
                      )
                    }
                    className="col-span-2 h-8 rounded-xs border border-hairline bg-surface px-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="SKU"
                    value={v.sku}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, sku: e.target.value } : row,
                        ),
                      )
                    }
                    className="col-span-3 h-8 rounded-xs border border-hairline bg-surface px-2 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={v.price}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, price: e.target.value } : row,
                        ),
                      )
                    }
                    className="col-span-2 h-8 rounded-xs border border-hairline bg-surface px-2 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={v.stock}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, stock: e.target.value } : row,
                        ),
                      )
                    }
                    className="col-span-1 h-8 rounded-xs border border-hairline bg-surface px-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="col-span-1 flex justify-center text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            loading={createProduct.isPending || updateProduct.isPending}
          >
            {tCommon('save')}
          </Button>
        </form>
      </Drawer>
    </div>
  );
}
