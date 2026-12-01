'use client';

import { Heart, LogOut, MapPin, Package, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { useLogoutMutation, useMe } from '@/hook/useAuth';
import { Link, usePathname, useRouter } from '@/i18n/navigation';

export default function UserAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations('account');
  const tAuth = useTranslations('auth');
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useMe();
  const logout = useLogoutMutation();

  const navItems = [
    { href: '/user/profile', label: t('profile'), icon: User },
    { href: '/user/order', label: t('orders'), icon: Package },
    { href: '/user/address', label: t('addresses'), icon: MapPin },
    { href: '/favourite', label: t('favourite'), icon: Heart },
  ];

  const handleLogout = async () => {
    await logout.mutateAsync();
    toast.success(tAuth('logoutSuccess'));
    router.push('/');
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="mb-8 border-b border-hairline pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {t('title')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink">
          {user?.name ?? t('title')}
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="sticky top-24 space-y-1 rounded-xs border border-hairline bg-surface p-3">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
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

            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex w-full items-center gap-3 border-t border-hairline px-3.5 pt-3.5 pb-2 text-left text-xs font-semibold uppercase tracking-[0.1em] text-danger hover:opacity-80"
            >
              <LogOut className="h-4 w-4" />
              <span>{tAuth('logout')}</span>
            </button>
          </nav>
        </aside>

        <section className="lg:col-span-9">{children}</section>
      </div>
    </main>
  );
}
