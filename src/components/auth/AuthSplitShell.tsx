'use client';

import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { Link } from '@/i18n/navigation';

export function AuthSplitShell({
  title,
  subtitle,
  eyebrow = 'BUNGOSHOP 2.0 / MEMBER ACCESS',
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  const tCommon = useTranslations('common');
  const tAuth = useTranslations('auth');

  return (
    <div className="grid min-h-dvh lg:grid-cols-12">
      {/* Left Editorial Dark Panel */}
      <div className="relative hidden flex-col justify-between bg-ink p-12 text-canvas lg:col-span-5 lg:flex">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="font-display text-xl font-extrabold uppercase tracking-[-0.04em]"
          >
            {tCommon('brand')}
          </Link>
          <span className="h-2.5 w-2.5 rounded-pill bg-accent" />
        </div>

        <div className="my-auto py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.96] tracking-[-0.03em] xl:text-5xl">
            EDITORIAL STREETWEAR ARCHIVE.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-canvas/70">
            Curated silhouettes from Nike, Adidas, Puma, Gucci & Uniqlo — engineered for the modern street.
          </p>
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-canvas/50">
          © 2026 BUNGOSHOP / ARCHIVE 01
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col bg-canvas lg:col-span-7">
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4 sm:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {tAuth('backToStore')}
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12 sm:px-10">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {subtitle}
            </p>
          )}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
