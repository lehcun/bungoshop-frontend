'use client';

import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Drawer } from '@/components/ui/Drawer';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useMyFavourites } from '@/hook/useAccount';
import { useLogoutMutation, useMe } from '@/hook/useAuth';
import { useBrands, useCategories } from '@/hook/useCatalog';
import { useUnifiedCart } from '@/hook/useUnifiedCart';
import { Link, useRouter } from '@/i18n/navigation';
import { useCartDrawerStore } from '@/store/useCartDrawerStore';
import { useSearchModalStore } from '@/store/useSearchModalStore';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function StorefrontHeader() {
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const tAuth = useTranslations('auth');
  const tAccount = useTranslations('account');
  const router = useRouter();
  const [megaOpen, setMegaOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const openCart = useCartDrawerStore((s) => s.open);
  const openSearch = useSearchModalStore((s) => s.open);
  const { totalItems } = useUnifiedCart();
  const { data: user } = useMe();
  const { data: favourites = [] } = useMyFavourites();
  const logoutMutation = useLogoutMutation();
  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    setUserMenuOpen(false);
    toast.success(tAuth('logoutSuccess'));
    router.push('/');
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-md"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-10">
          {/* Left: Mobile trigger + Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={tCommon('menu')}
              className="flex h-9 w-9 items-center justify-center rounded-xs border border-hairline text-ink transition-colors hover:bg-surface-subtle lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link
              href="/"
              className="font-display text-lg font-extrabold uppercase tracking-[-0.04em] text-ink sm:text-xl"
            >
              {tCommon('brand')}
            </Link>
          </div>

          {/* Center: Desktop Editorial Navigation */}
          <nav className="hidden items-center gap-8 text-xs font-semibold uppercase tracking-[0.14em] lg:flex">
            <Link
              href="/shop?status=NEW"
              className="transition-colors hover:text-accent"
            >
              {tNav('drops')}
            </Link>

            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 uppercase tracking-[0.14em] transition-colors hover:text-accent"
            >
              {tNav('shop')}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <Link
              href="/shop?sort=bestselling"
              className="transition-colors hover:text-accent"
            >
              {tNav('brands')}
            </Link>

            <Link
              href="/#lookbook"
              className="transition-colors hover:text-accent"
            >
              {tNav('lookbook')}
            </Link>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openSearch}
              aria-label={tCommon('searchPlaceholder')}
              className="inline-flex h-9 items-center gap-2 rounded-xs border border-hairline bg-surface px-2.5 text-xs text-ink-secondary transition-colors hover:border-ink hover:text-ink sm:px-3"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden text-[11px] font-medium md:inline">
                ⌘K
              </span>
            </button>

            <LanguageSwitcher className="hidden sm:inline-flex" />

            <Link
              href="/favourite"
              aria-label={tNav('wishlist')}
              className="relative flex h-9 w-9 items-center justify-center rounded-xs border border-transparent text-ink transition-colors hover:border-hairline hover:bg-surface"
            >
              <Heart className="h-4 w-4" />
              {favourites.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-accent px-1 text-[9px] font-bold text-accent-foreground">
                  {favourites.length}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-label={tNav('account')}
                  className="inline-flex h-9 items-center gap-2 rounded-xs border border-hairline bg-surface px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden max-w-[96px] truncate md:inline">
                    {user.name}
                  </span>
                </button>
                {userMenuOpen && (
                  <div
                    onMouseLeave={() => setUserMenuOpen(false)}
                    className="absolute right-0 top-11 z-50 w-48 rounded-xs border border-hairline bg-surface py-1.5 shadow-sm"
                  >
                    <Link
                      href="/user/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-medium text-ink hover:bg-surface-subtle"
                    >
                      {tAccount('profile')}
                    </Link>
                    <Link
                      href="/user/order"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-medium text-ink hover:bg-surface-subtle"
                    >
                      {tAccount('orders')}
                    </Link>
                    <Link
                      href="/user/address"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-medium text-ink hover:bg-surface-subtle"
                    >
                      {tAccount('addresses')}
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="block border-t border-hairline px-4 py-2 text-xs font-semibold text-accent hover:bg-surface-subtle"
                      >
                        {tNav('admin')}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 border-t border-hairline px-4 py-2 text-left text-xs font-medium text-danger hover:bg-surface-subtle"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {tAuth('logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                aria-label={tNav('account')}
                className="flex h-9 w-9 items-center justify-center rounded-xs border border-transparent text-ink transition-colors hover:border-hairline hover:bg-surface"
              >
                <User className="h-4 w-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={tNav('cart')}
              className="relative inline-flex h-9 items-center gap-2 rounded-xs bg-ink px-3 text-xs font-semibold uppercase tracking-[0.1em] text-canvas transition-colors hover:bg-ink-secondary"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tNav('cart')}</span>
              {totalItems > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-xs bg-accent px-1 text-[10px] font-bold tabular-nums text-accent-foreground">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="hidden border-t border-hairline bg-surface lg:block"
            >
              <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-10 py-8">
                <div className="col-span-4">
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    {tNav('allCategories')}
                  </p>
                  <ul className="space-y-2.5">
                    <li>
                      <Link
                        href="/shop"
                        onClick={() => setMegaOpen(false)}
                        className="text-sm font-semibold text-ink transition-colors hover:text-accent"
                      >
                        {tCommon('viewAll')}
                      </Link>
                    </li>
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/shop?category=${cat.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="text-sm text-ink-secondary transition-colors hover:text-ink"
                        >
                          {cat.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-4">
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    {tNav('featuredBrands')}
                  </p>
                  <ul className="space-y-2.5">
                    {brands.map((brand) => (
                      <li key={brand.id}>
                        <Link
                          href={`/shop?brand=${brand.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="text-sm text-ink-secondary transition-colors hover:text-ink"
                        >
                          {brand.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-4 flex flex-col justify-between rounded-xs border border-hairline bg-canvas p-6">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                      {tNav('editorialDrop')}
                    </p>
                    <p className="mt-2 font-display text-xl font-bold uppercase tracking-[-0.02em] text-ink">
                      DROP 01 / MONOCHROME ARCHIVE
                    </p>
                  </div>
                  <Link
                    href="/shop?status=HOT"
                    onClick={() => setMegaOpen(false)}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent"
                  >
                    {tNav('exploreArchive')}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title={tCommon('brand')}
        footer={
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">{tCommon('switchLanguage')}</span>
            <LanguageSwitcher />
          </div>
        }
      >
        <div className="space-y-6">
          <nav className="flex flex-col gap-3 border-b border-hairline pb-6 text-sm font-semibold uppercase tracking-[0.1em]">
            <Link
              href="/shop?status=NEW"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-accent"
            >
              {tNav('drops')}
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-accent"
            >
              {tNav('shop')}
            </Link>
            <Link
              href="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-accent"
            >
              {tNav('cart')}
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-accent"
            >
              {tNav('account')}
            </Link>
          </nav>

          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tNav('allCategories')}
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xs border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tNav('featuredBrands')}
            </p>
            <div className="flex flex-wrap gap-2">
              {brands.map((brand) => (
                <Link
                  key={brand.id}
                  href={`/shop?brand=${brand.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xs border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink"
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}
