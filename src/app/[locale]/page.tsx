import { ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Badge } from '@/components/ui/Badge';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { Price } from '@/components/ui/Price';
import { Link } from '@/i18n/navigation';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tHome = await getTranslations('home');
  const tNav = await getTranslations('nav');

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-10">
          <Link
            href="/"
            className="font-display text-lg font-extrabold uppercase tracking-[-0.03em]"
          >
            BUNGOSHOP
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-semibold uppercase tracking-[0.12em] md:flex">
            <Link href="/shop" className="transition-colors hover:text-accent">
              {tNav('shop')}
            </Link>
            <Link href="/cart" className="transition-colors hover:text-accent">
              {tNav('cart')}
            </Link>
            <Link
              href="/dashboard"
              className="transition-colors hover:text-accent"
            >
              {tNav('admin')}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid gap-12 border-b border-hairline pb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="hot">{tHome('foundationBadge')}</Badge>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {tHome('eyebrow')}
              </span>
            </div>

            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              {tHome('heroTitle')}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary">
              {tHome('heroSubtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-xs bg-ink px-6 text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent"
              >
                {tHome('ctaPrimary')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/cart"
                className="inline-flex h-12 items-center gap-2 rounded-xs border border-ink px-6 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-canvas"
              >
                {tHome('ctaSecondary')}
              </Link>
            </div>
          </div>

          <div className="rounded-xs border border-hairline bg-surface p-6 lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              DESIGN SYSTEM PREVIEW
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="new">NEW</Badge>
              <Badge variant="hot">HOT</Badge>
              <Badge variant="best">BEST</Badge>
              <Badge variant="success">IN STOCK</Badge>
            </div>
            <div className="mt-5 border-t border-hairline pt-4">
              <p className="text-xs uppercase tracking-[0.1em] text-muted">
                Nike Air Max 270
              </p>
              <Price amount={3290000} compareAtPrice={3890000} size="lg" className="mt-1" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
