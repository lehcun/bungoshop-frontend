'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { useBrands, useCategories, useProducts } from '@/hook/useCatalog';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { ProductQueryParams, ProductStatus } from '@/models/catalog';

const SIZES = ['S', 'M', 'L', 'XL', '39', '40', '41', '42', '43'];
const STATUSES: ProductStatus[] = ['NEW', 'HOT', 'BEST'];

const PRICE_PRESETS = [
  { key: 'under500', min: undefined, max: 500_000, labelKey: 'priceUnder500' },
  { key: '500to2m', min: 500_000, max: 2_000_000, labelKey: 'price500To2M' },
  { key: '2mto5m', min: 2_000_000, max: 5_000_000, labelKey: 'price2MTo5M' },
  { key: 'over5m', min: 5_000_000, max: undefined, labelKey: 'priceOver5M' },
] as const;

export function ShopClient() {
  const tShop = useTranslations('shop');
  const tCommon = useTranslations('common');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();

  const queryParams = useMemo<ProductQueryParams>(() => {
    const minP = searchParams.get('minPrice');
    const maxP = searchParams.get('maxPrice');
    const pageP = searchParams.get('page');
    const sortP = searchParams.get('sort') as ProductQueryParams['sort'] | null;
    const statusP = searchParams.get('status') as ProductStatus | null;

    return {
      q: searchParams.get('q') || undefined,
      category: searchParams.get('category') || undefined,
      brand: searchParams.get('brand') || undefined,
      size: searchParams.get('size') || undefined,
      status: statusP || undefined,
      minPrice: minP ? Number(minP) : undefined,
      maxPrice: maxP ? Number(maxP) : undefined,
      sort: sortP || 'newest',
      page: pageP ? Math.max(1, Number(pageP)) : 1,
      limit: 12,
    };
  }, [searchParams]);

  const { data: productsRes, isLoading } = useProducts(queryParams);
  const products = productsRes?.data ?? [];
  const meta = productsRes?.meta;

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    if (!('page' in updates)) {
      next.delete('page');
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearAll = () => {
    router.replace(pathname, { scroll: false });
  };

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (queryParams.q) {
    activeChips.push({
      label: `"${queryParams.q}"`,
      onRemove: () => updateParams({ q: undefined }),
    });
  }
  if (queryParams.category) {
    activeChips.push({
      label: queryParams.category,
      onRemove: () => updateParams({ category: undefined }),
    });
  }
  if (queryParams.brand) {
    activeChips.push({
      label: queryParams.brand,
      onRemove: () => updateParams({ brand: undefined }),
    });
  }
  if (queryParams.size) {
    activeChips.push({
      label: `Size ${queryParams.size}`,
      onRemove: () => updateParams({ size: undefined }),
    });
  }
  if (queryParams.status) {
    activeChips.push({
      label: queryParams.status,
      onRemove: () => updateParams({ status: undefined }),
    });
  }
  if (queryParams.minPrice !== undefined || queryParams.maxPrice !== undefined) {
    activeChips.push({
      label: tShop('priceRange'),
      onRemove: () => updateParams({ minPrice: undefined, maxPrice: undefined }),
    });
  }

  const filterSidebarContent = (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {tShop('category')}
        </p>
        <div className="flex flex-col gap-1.5">
          {categories.map((cat) => {
            const active = queryParams.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  updateParams({ category: active ? undefined : cat.slug })
                }
                className={`flex items-center justify-between rounded-xs px-2.5 py-1.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-ink font-semibold text-canvas'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-hairline pt-6">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {tShop('brand')}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {brands.map((brand) => {
            const active = queryParams.brand === brand.slug;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() =>
                  updateParams({ brand: active ? undefined : brand.slug })
                }
                className={`rounded-xs border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink'
                }`}
              >
                {brand.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Status */}
      <div className="border-t border-hairline pt-6">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {tShop('status')}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => {
            const active = queryParams.status === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => updateParams({ status: active ? undefined : st })}
                className={`rounded-xs border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                  active
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div className="border-t border-hairline pt-6">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {tShop('size')}
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZES.map((sz) => {
            const active = queryParams.size === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => updateParams({ size: active ? undefined : sz })}
                className={`h-9 rounded-xs border text-xs font-semibold transition-colors ${
                  active
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-hairline bg-surface text-ink hover:border-ink'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-hairline pt-6">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {tShop('priceRange')}
        </p>
        <div className="flex flex-col gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active =
              queryParams.minPrice === preset.min &&
              queryParams.maxPrice === preset.max;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() =>
                  updateParams(
                    active
                      ? { minPrice: undefined, maxPrice: undefined }
                      : {
                          minPrice:
                            preset.min !== undefined
                              ? String(preset.min)
                              : undefined,
                          maxPrice:
                            preset.max !== undefined
                              ? String(preset.max)
                              : undefined,
                        },
                  )
                }
                className={`rounded-xs px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'bg-ink text-canvas'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                {tShop(preset.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {activeChips.length > 0 && (
        <Button variant="outline" size="sm" fullWidth onClick={clearAll}>
          {tShop('clearFilters')}
        </Button>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-5xl">
            {tShop('title')}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">{tShop('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xs border border-hairline bg-surface px-4 text-xs font-semibold uppercase tracking-[0.1em] text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {tShop('filters')}
          </button>

          <select
            aria-label={tShop('sort')}
            value={queryParams.sort ?? 'newest'}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-10 rounded-xs border border-hairline bg-surface px-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink focus:border-ink focus:outline-none"
          >
            <option value="newest">{tShop('sortNewest')}</option>
            <option value="bestselling">{tShop('sortBestselling')}</option>
            <option value="price_asc">{tShop('sortPriceAsc')}</option>
            <option value="price_desc">{tShop('sortPriceDesc')}</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips + Count */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 rounded-xs border border-ink bg-ink px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-canvas"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-semibold uppercase tracking-[0.08em] text-accent hover:underline"
            >
              {tShop('clearFilters')}
            </button>
          )}
        </div>

        {meta && (
          <p className="text-xs tabular-nums text-muted">
            {tShop('showingResults', {
              count: products.length,
              total: meta.total,
            })}
          </p>
        )}
      </div>

      {/* Main Content Split */}
      <div className="mt-2 grid gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-xs border border-hairline bg-surface p-6">
            {filterSidebarContent}
          </div>
        </aside>

        <section className="lg:col-span-9">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title={tShop('noProductsTitle')}
              description={tShop('noProductsDesc')}
              action={
                <Button variant="primary" size="sm" onClick={clearAll}>
                  {tShop('clearFilters')}
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2 border-t border-hairline pt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page <= 1}
                    onClick={() => updateParams({ page: String(meta.page - 1) })}
                  >
                    {tCommon('previous')}
                  </Button>
                  <span className="px-4 text-xs font-semibold tabular-nums text-ink">
                    {meta.page} / {meta.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => updateParams({ page: String(meta.page + 1) })}
                  >
                    {tCommon('next')}
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        side="left"
        title={tShop('filters')}
      >
        {filterSidebarContent}
      </Drawer>
    </main>
  );
}
