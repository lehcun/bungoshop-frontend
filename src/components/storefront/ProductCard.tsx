'use client';

import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { useMyFavourites, useToggleFavourite } from '@/hook/useAccount';
import { useMe } from '@/hook/useAuth';
import { useUnifiedCart } from '@/hook/useUnifiedCart';
import { Link, useRouter } from '@/i18n/navigation';
import type { Product, ProductVariant } from '@/models/catalog';

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const tShop = useTranslations('shop');
  const tAccount = useTranslations('account');
  const router = useRouter();
  const { addItem } = useUnifiedCart();
  const { data: user } = useMe();
  const { data: favourites = [] } = useMyFavourites();
  const toggleFavourite = useToggleFavourite();

  const existingFav = favourites.find((f) => f.productId === product.id);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push('/login');
      return;
    }
    const res = await toggleFavourite.mutateAsync({
      productId: product.id,
      existingFavouriteId: existingFav?.id,
    });
    toast.success(
      res.removed ? tAccount('wishlistRemoved') : tAccount('wishlistAdded'),
    );
  };

  const primaryImage = product.images[0]?.url;
  const secondaryImage = product.images[1]?.url;

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100,
        )
      : 0;

  // Deduplicate sizes while keeping first matching variant for Quick-Add
  const sizeVariants: ProductVariant[] = [];
  const seenSizes = new Set<string>();
  for (const v of product.variants) {
    const label = v.size || 'OS';
    if (!seenSizes.has(label)) {
      seenSizes.add(label);
      sizeVariants.push(v);
    }
  }

  // Unique color swatch hexes
  const colorSwatches = Array.from(
    new Map(
      product.variants
        .filter((v) => v.colorHex)
        .map((v) => [v.colorHex as string, v.color || v.colorHex || '']),
    ).entries(),
  ).slice(0, 4);

  const handleQuickAdd = async (
    e: React.MouseEvent,
    variant: ProductVariant,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (variant.stock <= 0) return;

    await addItem({
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      brandName: product.brand?.name,
      imageUrl: variant.imageUrl ?? primaryImage,
      size: variant.size,
      color: variant.color,
      unitPrice: variant.price ?? product.price,
      maxStock: variant.stock,
      quantity: 1,
      openDrawer: true,
    });

    toast.success(
      tShop('addedToCart', {
        name: product.name,
        size: variant.size ?? 'OS',
      }),
    );
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xs border border-hairline bg-surface-subtle">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full"
        >
          {primaryImage && (
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover transition-all duration-500 ${
                secondaryImage
                  ? 'group-hover:opacity-0 group-hover:scale-[1.03]'
                  : 'group-hover:scale-[1.04]'
              }`}
            />
          )}
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-all duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Top-left Status & Discount Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.status === 'NEW' && <Badge variant="new">NEW</Badge>}
          {product.status === 'HOT' && <Badge variant="hot">HOT</Badge>}
          {product.status === 'BEST' && <Badge variant="best">BEST</Badge>}
          {discountPercent > 0 && (
            <Badge variant="hot">-{discountPercent}%</Badge>
          )}
        </div>

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label="Toggle wishlist"
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xs border border-hairline bg-surface/90 text-ink backdrop-blur-sm transition-colors hover:border-ink"
        >
          <Heart
            className={`h-3.5 w-3.5 ${
              existingFav ? 'fill-accent text-accent' : 'text-ink'
            }`}
          />
        </button>

        {/* Bottom Quick-Add Size Bar (Desktop Hover) */}
        {sizeVariants.length > 0 && (
          <div className="absolute inset-x-2 bottom-2 hidden translate-y-2 rounded-xs border border-hairline bg-surface/95 p-2 opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tShop('quickAdd')}
            </p>
            <div className="flex flex-wrap gap-1">
              {sizeVariants.slice(0, 6).map((variant) => {
                const out = variant.stock <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={out}
                    onClick={(e) => handleQuickAdd(e, variant)}
                    className={`h-7 min-w-8 rounded-xs border px-2 text-[11px] font-semibold transition-colors ${
                      out
                        ? 'cursor-not-allowed border-hairline text-muted/60 line-through'
                        : 'border-hairline bg-canvas text-ink hover:border-ink hover:bg-ink hover:text-canvas'
                    }`}
                  >
                    {variant.size || 'OS'}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product Meta */}
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {product.brand?.name ?? product.category?.name ?? 'BUNGOSHOP'}
          </span>
          {colorSwatches.length > 0 && (
            <div className="flex items-center gap-1">
              {colorSwatches.map(([hex, label]) => (
                <span
                  key={hex}
                  title={label}
                  className="h-2.5 w-2.5 rounded-pill border border-hairline"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="truncate text-sm font-medium text-ink transition-colors hover:text-accent"
        >
          {product.name}
        </Link>

        <Price
          amount={product.price}
          compareAtPrice={product.compareAtPrice}
          size="sm"
        />
      </div>
    </article>
  );
}
