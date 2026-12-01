'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[75dvh] flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-danger">
        UNEXPECTED ERROR
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.02em] sm:text-5xl">
        SOMETHING WENT WRONG
      </h1>
      <p className="mt-3 max-w-md text-sm text-ink-secondary">
        Please try again or return to the storefront.
      </p>
      <div className="mt-8">
        <Button variant="primary" size="md" onClick={reset}>
          Try Again
        </Button>
      </div>
    </main>
  );
}
