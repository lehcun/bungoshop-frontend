'use client';

import { ChevronDown, Minus, Plus, Ruler, Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ProductCard } from '@/components/storefront/ProductCard';
import { ProductReviewsSection } from '@/components/storefront/product/ProductReviewsSection';
import { SizeGuideModal } from '@/components/storefront/product/SizeGuideModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Price } from '@/components/ui/Price';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProductDetail } from '@/hook/useCatalog';
import { useUnifiedCart } from '@/hook/useUnifiedCart';
import { Link, useRouter } from '@/i18n/navigation';
import { useRecentlyViewedStore } from '@/store/useRecentlyViewedStore';

export function ProductDetailClient({ slug }: { slug: string }) {
  const t = useTranslations('product');
  const tShop = useTranslations('shop');
  const router = useRouter();
  const { data: product, isLoading, isError } = useProductDetail(slug);
  const { addItem } = useUnifiedCart();
  const addRecentSlug = useRecentlyViewedStore((s) => s.addSlug);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'desc' | 'ship' | 'care'>('desc');

  useEffect(() => {
    if (slug) addRecentSlug(slug);
  }, [slug, addRecentSlug]);

  const colors = useMemo(() => {
    if (!product) return [];
    const map = new Map<string, string | null>();
    for (const v of product.variants) {
      if (v.color && !map.has(v.color)) {
        map.set(v.color, v.colorHex ?? null);
      }
    }
    return Array.from(map.entries()).map(([color, hex]) => ({ color, hex }));
  }, [product]);

  const effectiveColor = selectedColor ?? colors[0]?.color ?? null;

  const variantsForColor = useMemo(() => {
    if (!product) return [];
    if (!effectiveColor) return product.variants;
    return product.variants.filter((v) => v.color === effectiveColor);
  }, [product, effectiveColor]);

  const selectedVariant = useMemo(() => {
    if (!product) return null;
    if (selectedVariantId) {
      const match = product.variants.find((v) => v.id === selectedVariantId);
      if (match) return match;
    }
    return (
      variantsForColor.find((v) => v.stock > 0) ?? variantsForColor[0] ?? null
    );
  }, [product, selectedVariantId, variantsForColor]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[3/4] lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !product) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <EmptyState
          title="Product not found"
          action={
            <Link
              href="/shop"
              className="inline-flex h-10 items-center rounded-xs bg-ink px-5 text-xs font-semibold uppercase tracking-[0.1em] text-canvas"
            >
              {tShop('title')}
            </Link>
          }
        />
      </main>
    );
  }

  const gallery = product.images.length
    ? product.images
    : selectedVariant?.imageUrl
      ? [{ id: 'variant', url: selectedVariant.imageUrl, altText: product.name, sortOrder: 0, isPrimary: true }]
      : [];
  const mainImage = gallery[activeImageIdx]?.url ?? gallery[0]?.url;
  const activePrice = selectedVariant?.price ?? product.price;
  const stock = selectedVariant?.stock ?? 0;
  const ratingAvg = Number(product.ratingAvg ?? 0);

  const handleAdd = async (goToCheckout = false) => {
    if (!selectedVariant) {
      toast.error(t('selectVariantPrompt'));
      return;
    }
    if (selectedVariant.stock <= 0) return;

    await addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      brandName: product.brand?.name,
      imageUrl: selectedVariant.imageUrl ?? mainImage,
      size: selectedVariant.size,
      color: selectedVariant.color,
      unitPrice: activePrice,
      maxStock: selectedVariant.stock,
      quantity,
      openDrawer: !goToCheckout,
    });

    if (goToCheckout) {
      router.push('/checkout');
    } else {
      toast.success(
        tShop('addedToCart', {
          name: product.name,
          size: selectedVariant.size ?? 'OS',
        }),
      );
    }
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-24 pt-8 sm:px-6 lg:px-10 lg:pb-16 lg:pt-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
        <Link href="/shop" className="hover:text-ink">
          {tShop('title')}
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-ink"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      {/* Main 60 / 40 Editorial Split */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xs border border-hairline bg-surface-subtle">
            {mainImage && (
              <Image
                src={mainImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            )}
            <div className="absolute left-4 top-4 flex gap-2">
              {product.status === 'NEW' && <Badge variant="new">NEW</Badge>}
              {product.status === 'HOT' && <Badge variant="hot">HOT</Badge>}
              {product.status === 'BEST' && <Badge variant="best">BEST</Badge>}
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {gallery.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative aspect-[3/4] overflow-hidden rounded-xs border bg-surface-subtle transition-colors ${
                    idx === activeImageIdx
                      ? 'border-ink'
                      : 'border-hairline opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.altText || product.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Buy Box */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <div>
              {product.brand && (
                <Link
                  href={`/shop?brand=${product.brand.slug}`}
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-muted hover:text-accent"
                >
                  {product.brand.name}
                </Link>
              )}
              <h1 className="mt-1.5 font-sans text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
                {product.name}
              </h1>

              {ratingAvg > 0 && (
                <div className="mt-2 flex items-center gap-2 text-xs text-ink-secondary">
                  <Star className="h-3.5 w-3.5 fill-ink text-ink" />
                  <span className="font-semibold tabular-nums">
                    {ratingAvg.toFixed(1)}
                  </span>
                  <span>({product.ratingCount ?? 0})</span>
                </div>
              )}

              <Price
                amount={activePrice}
                compareAtPrice={product.compareAtPrice}
                size="lg"
                className="mt-4"
              />

              {product.shortDescription && (
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {product.shortDescription}
                </p>
              )}
            </div>

            {/* Color Selector */}
            {colors.length > 0 && (
              <div className="border-t border-hairline pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                  {t('selectColor')}:{' '}
                  <span className="font-normal text-ink-secondary">
                    {effectiveColor}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {colors.map(({ color, hex }) => {
                    const active = color === effectiveColor;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setSelectedColor(color);
                          setSelectedVariantId(null);
                          setQuantity(1);
                        }}
                        className={`inline-flex h-9 items-center gap-2 rounded-xs border px-3 text-xs font-medium transition-colors ${
                          active
                            ? 'border-ink bg-ink text-canvas'
                            : 'border-hairline bg-surface text-ink hover:border-ink'
                        }`}
                      >
                        {hex && (
                          <span
                            className="h-3 w-3 rounded-pill border border-hairline"
                            style={{ backgroundColor: hex }}
                          />
                        )}
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector + Size Guide */}
            {variantsForColor.length > 0 && (
              <div className="border-t border-hairline pt-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                    {t('selectSize')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    {t('sizeGuide')}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {variantsForColor.map((variant) => {
                    const active = selectedVariant?.id === variant.id;
                    const out = variant.stock <= 0;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={out}
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setQuantity(1);
                        }}
                        className={`h-11 rounded-xs border text-xs font-semibold transition-colors ${
                          out
                            ? 'cursor-not-allowed border-hairline bg-surface-subtle text-muted line-through'
                            : active
                              ? 'border-ink bg-ink text-canvas'
                              : 'border-hairline bg-surface text-ink hover:border-ink'
                        }`}
                      >
                        {variant.size || 'OS'}
                      </button>
                    );
                  })}
                </div>

                {/* Stock Status */}
                <div className="mt-3">
                  {stock <= 0 ? (
                    <Badge variant="danger">{t('outOfStock')}</Badge>
                  ) : stock <= 5 ? (
                    <Badge variant="warning">{t('lowStock', { count: stock })}</Badge>
                  ) : (
                    <Badge variant="success">{t('inStock', { count: stock })}</Badge>
                  )}
                </div>
              </div>
            )}

            {/* Quantity & CTAs */}
            <div className="space-y-3 border-t border-hairline pt-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-xs border border-hairline bg-surface">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-full w-10 items-center justify-center text-ink-secondary hover:bg-surface-subtle hover:text-ink disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= stock}
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    className="flex h-full w-10 items-center justify-center text-ink-secondary hover:bg-surface-subtle hover:text-ink disabled:opacity-35"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={stock <= 0}
                  onClick={() => handleAdd(false)}
                >
                  {t('addToCart')}
                </Button>
              </div>

              <Button
                variant="accent"
                size="lg"
                fullWidth
                disabled={stock <= 0}
                onClick={() => handleAdd(true)}
              >
                {t('buyNow')}
              </Button>
            </div>

            {/* Editorial Accordions */}
            <div className="divide-y divide-hairline border-t border-b border-hairline">
              {[
                {
                  key: 'desc' as const,
                  title: t('description'),
                  body: product.description || product.shortDescription || '',
                },
                {
                  key: 'ship' as const,
                  title: t('shippingReturns'),
                  body: t('shippingReturnsBody'),
                },
                {
                  key: 'care' as const,
                  title: t('careGuide'),
                  body: t('careGuideBody'),
                },
              ].map((section) => {
                const isOpen = openAccordion === section.key;
                return (
                  <div key={section.key}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion(isOpen ? 'desc' : section.key)
                      }
                      className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm leading-relaxed text-ink-secondary">
                        {section.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-14">
        <ProductReviewsSection productId={product.id} />
      </div>

      {/* Related Products */}
      {product.relatedProducts?.length > 0 && (
        <section className="border-t border-hairline py-14">
          <h2 className="mb-8 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
            {t('related')}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {product.relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-hairline bg-surface/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div>
          <p className="max-w-[160px] truncate text-xs font-medium text-ink-secondary">
            {product.name}
          </p>
          <Price amount={activePrice} size="md" />
        </div>
        <Button
          variant="accent"
          size="md"
          disabled={stock <= 0}
          onClick={() => handleAdd(false)}
        >
          {t('addToCart')}
        </Button>
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        defaultTab={product.category?.slug === 'shoes' ? 'shoes' : 'apparel'}
      />
    </main>
  );
}
