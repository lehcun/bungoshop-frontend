'use client';

import { ArrowUpRight, RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Badge } from '@/components/ui/Badge';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import {
  useBrands,
  useCampaigns,
  useCategories,
  useProducts,
} from '@/hook/useCatalog';
import { Link } from '@/i18n/navigation';
import type { ProductStatus } from '@/models/catalog';

const FALLBACK_BRANDS = [
  { slug: 'nike', name: 'NIKE' },
  { slug: 'adidas', name: 'ADIDAS' },
  { slug: 'puma', name: 'PUMA' },
  { slug: 'gucci', name: 'GUCCI' },
  { slug: 'uniqlo', name: 'UNIQLO' },
];

export function HomepageClient() {
  const tHome = useTranslations('home');
  const tCommon = useTranslations('common');
  const [activeTab, setActiveTab] = useState<'ALL' | ProductStatus>('ALL');

  const { data: campaigns = [] } = useCampaigns();
  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();
  const { data: productsRes, isLoading: productsLoading } = useProducts({
    status: activeTab === 'ALL' ? undefined : activeTab,
    limit: 8,
    sort: 'newest',
  });

  const heroCampaign = campaigns.find((c) => c.type === 'HERO');
  const lookbookCampaign = campaigns.find((c) => c.type === 'LOOKBOOK');
  const marqueeBrands =
    brands.length > 0
      ? brands.map((b) => ({ slug: b.slug, name: b.name.toUpperCase() }))
      : FALLBACK_BRANDS;

  const products = productsRes?.data ?? [];

  const tabs: { key: 'ALL' | ProductStatus; label: string }[] = [
    { key: 'ALL', label: tHome('tabAll') },
    { key: 'NEW', label: tHome('tabNew') },
    { key: 'HOT', label: tHome('tabHot') },
    { key: 'BEST', label: tHome('tabBest') },
  ];

  const valueProps = [
    {
      icon: Truck,
      title: tHome('valueShippingTitle'),
      desc: tHome('valueShippingDesc'),
    },
    {
      icon: RotateCcw,
      title: tHome('valueReturnTitle'),
      desc: tHome('valueReturnDesc'),
    },
    {
      icon: ShieldCheck,
      title: tHome('valueAuthTitle'),
      desc: tHome('valueAuthDesc'),
    },
    {
      icon: Wallet,
      title: tHome('valuePayTitle'),
      desc: tHome('valuePayDesc'),
    },
  ];

  return (
    <main>
      {/* 1. Full-Bleed Asymmetric Editorial Hero */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-10 lg:py-20">
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <Badge variant="hot">{tHome('foundationBadge')}</Badge>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {tHome('eyebrow')}
              </span>
            </div>

            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] text-ink sm:text-6xl lg:text-[72px]">
              {heroCampaign?.title ?? tHome('heroTitle')}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary">
              {heroCampaign?.subtitle ?? tHome('heroSubtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={heroCampaign?.ctaHref ?? '/shop?status=NEW'}
                className="inline-flex h-12 items-center gap-2 rounded-xs bg-ink px-7 text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent"
              >
                {heroCampaign?.ctaLabel ?? tHome('ctaPrimary')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-xs border border-ink px-7 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-canvas"
              >
                {tHome('ctaSecondary')}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xs border border-hairline bg-surface-subtle">
              {heroCampaign?.imageUrl ? (
                <Image
                  src={heroCampaign.imageUrl}
                  alt={heroCampaign.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-center font-display text-2xl font-bold uppercase text-muted">
                  BUNGOSHOP ARCHIVE
                </div>
              )}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xs border border-hairline bg-surface/90 px-4 py-3 backdrop-blur-sm">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                  SEASONAL DROP 01
                </span>
                <span className="h-2 w-2 rounded-pill bg-accent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Infinite Brand Marquee */}
      <section className="overflow-hidden border-b border-hairline bg-surface py-5">
        <div className="animate-editorial-marquee flex w-max items-center gap-12 whitespace-nowrap">
          {[...marqueeBrands, ...marqueeBrands, ...marqueeBrands, ...marqueeBrands].map(
            (b, i) => (
              <Link
                key={`${b.slug}-${i}`}
                href={`/shop?brand=${b.slug}`}
                className="inline-flex items-center gap-12 font-display text-lg font-bold uppercase tracking-[0.16em] text-ink-secondary transition-colors hover:text-accent"
              >
                <span>{b.name}</span>
                <span className="text-hairline">/</span>
              </Link>
            ),
          )}
        </div>
      </section>

      {/* 3. Bento Category Grid */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {tHome('categoriesEyebrow')}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-ink sm:text-4xl">
                {tHome('categoriesTitle')}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:text-accent"
            >
              {tCommon('viewAll')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group relative aspect-[3/4] overflow-hidden rounded-xs border border-hairline bg-surface-subtle"
              >
                {(cat.imageUrl || cat.iconUrl) && (
                  <Image
                    src={(cat.imageUrl || cat.iconUrl) as string}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-canvas">
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase tracking-[-0.01em]">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-canvas/80">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Featured Drops Tabs */}
      <section className="border-t border-hairline bg-canvas">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {tHome('dropsEyebrow')}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-ink sm:text-4xl">
                {tHome('dropsTitle')}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`h-9 rounded-xs border px-4 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                    activeTab === tab.key
                      ? 'border-ink bg-ink text-canvas'
                      : 'border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Lookbook Editorial Split Banner */}
      {lookbookCampaign && (
        <section
          id="lookbook"
          className="border-t border-hairline bg-surface"
        >
          <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-10 lg:py-20">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xs border border-hairline bg-surface-subtle lg:col-span-7">
              <Image
                src={lookbookCampaign.imageUrl}
                alt={lookbookCampaign.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                {tHome('lookbookEyebrow')}
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-[-0.02em] text-ink sm:text-5xl">
                {lookbookCampaign.title}
              </h2>
              {lookbookCampaign.subtitle && (
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  {lookbookCampaign.subtitle}
                </p>
              )}
              <Link
                href={lookbookCampaign.ctaHref ?? '/shop'}
                className="mt-7 inline-flex h-12 items-center gap-2 rounded-xs bg-ink px-7 text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent"
              >
                {lookbookCampaign.ctaLabel ?? tHome('ctaSecondary')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 6. Value Props Hairline Strip */}
      <section className="border-t border-hairline bg-canvas">
        <div className="mx-auto grid max-w-[1440px] divide-y divide-hairline sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {valueProps.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="px-6 py-8 lg:px-8">
              <Icon className="h-5 w-5 text-ink" />
              <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-ink">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
