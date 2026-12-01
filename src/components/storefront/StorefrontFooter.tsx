'use client';

import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { Link } from '@/i18n/navigation';

export function StorefrontFooter() {
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const tFooter = useTranslations('footer');

  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="font-display text-xl font-extrabold uppercase tracking-[-0.04em] text-ink"
            >
              {tCommon('brand')}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              {tFooter('manifesto')}
            </p>
            <div className="mt-5">
              <LanguageSwitcher />
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tFooter('shopColumn')}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/shop?status=NEW" className="hover:text-ink">
                  {tNav('drops')}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=shoes" className="hover:text-ink">
                  Shoes
                </Link>
              </li>
              <li>
                <Link href="/shop?category=clothes" className="hover:text-ink">
                  Clothes
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bags" className="hover:text-ink">
                  Bags
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tFooter('supportColumn')}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/cart" className="hover:text-ink">
                  {tNav('cart')}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-ink">
                  {tNav('account')}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-ink">
                  {tNav('admin')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {tFooter('paymentColumn')}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-xs bg-vnpay px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                VNPay
              </span>
              <span className="rounded-xs bg-momo px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                MoMo
              </span>
              <span className="rounded-xs border border-hairline bg-canvas px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink">
                COD
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>{tFooter('copyright')}</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em]">
            BUNGOSHOP 2.0 / EDITORIAL STREETWEAR
          </p>
        </div>
      </div>
    </footer>
  );
}
