import { Link } from '@/i18n/navigation';

export default function LocaleNotFound() {
  return (
    <main className="flex min-h-[75dvh] flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        ERROR 404
      </p>
      <h1 className="mt-3 font-display text-5xl font-extrabold uppercase tracking-[-0.03em] sm:text-7xl">
        ARCHIVE NOT FOUND
      </h1>
      <p className="mt-4 max-w-md text-sm text-ink-secondary">
        The piece or page you are looking for has moved or no longer exists.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center rounded-xs bg-ink px-7 text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-accent"
      >
        Return to Archive
      </Link>
    </main>
  );
}
