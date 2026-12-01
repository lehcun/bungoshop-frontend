'use client';

import { XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Link } from '@/i18n/navigation';

function CheckoutErrorContent() {
  const t = useTranslations('checkout');
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const message = searchParams.get('message');

  return (
    <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-xs border border-hairline bg-surface p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-pill bg-danger-soft text-danger">
          <XCircle className="h-7 w-7" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-ink">
          {t('errorTitle')}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          {message || t('errorSubtitle')}
        </p>

        {code && (
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-muted">
            {t('errorCodeLabel')}: {code}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/checkout"
            className="inline-flex h-11 items-center rounded-xs bg-accent px-6 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground hover:bg-accent-hover"
          >
            {t('retryCheckout')}
          </Link>
          <Link
            href="/cart"
            className="inline-flex h-11 items-center rounded-xs border border-hairline bg-surface px-6 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:border-ink"
          >
            {t('backToCart')}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutErrorPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutErrorContent />
    </Suspense>
  );
}
