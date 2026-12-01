'use client';

import {
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Drawer } from '@/components/ui/Drawer';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useLogoutMutation, useMe } from '@/hook/useAuth';
import { Link, usePathname, useRouter } from '@/i18n/navigation';

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations('admin');
  const tAuth = useTranslations('auth');
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useMe();
  const logout = useLogoutMutation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard, exact: true },
    { href: '/dashboard/products', label: t('products'), icon: Package },
    { href: '/dashboard/orders', label: t('orders'), icon: ShoppingCart },
    { href: '/dashboard/promotions', label: t('promotions'), icon: Tag },
    { href: '/dashboard/campaigns', label: t('campaigns'), icon: ImageIcon },
    { href: '/dashboard/users', label: t('users'), icon: Users },
    { href: '/dashboard/reviews', label: t('reviews'), icon: MessageSquare },
  ];

  const handleLogout = async () => {
    await logout.mutateAsync();
    toast.success(tAuth('logoutSuccess'));
    router.push('/admin/login');
  };

  const sidebarLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xs px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
              active
                ? 'bg-ink text-canvas'
                : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-hairline bg-surface p-5 lg:flex">
        <div>
          <div className="mb-8 flex items-center justify-between border-b border-hairline pb-5">
            <Link
              href="/dashboard"
              className="font-display text-base font-extrabold uppercase tracking-[-0.03em]"
            >
              BUNGOSHOP
            </Link>
            <span className="rounded-xs bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-accent-foreground">
              ADMIN
            </span>
          </div>
          {sidebarLinks()}
        </div>

        <div className="space-y-3 border-t border-hairline pt-4">
          {user && (
            <div className="px-2">
              <p className="truncate text-xs font-semibold text-ink">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xs px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-danger hover:bg-danger-soft"
          >
            <LogOut className="h-4 w-4" />
            <span>{tAuth('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-hairline bg-surface/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xs border border-hairline lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              {t('suiteTitle')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-xs border border-hairline bg-canvas px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink hover:border-ink"
            >
              <span>{t('viewStorefront')}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <LanguageSwitcher />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>

      {/* Mobile Sidebar Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        side="left"
        title={t('suiteTitle')}
      >
        {sidebarLinks(() => setMobileOpen(false))}
      </Drawer>
    </div>
  );
}
