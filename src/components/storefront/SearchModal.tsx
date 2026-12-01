'use client';

import { ArrowUpRight, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProductSuggestions } from '@/hook/useCatalog';
import { Link, useRouter } from '@/i18n/navigation';
import { useSearchModalStore } from '@/store/useSearchModalStore';

const POPULAR_TERMS = ['Nike', 'Adidas', 'Gucci', 'Uniqlo', 'Polo'];

export function SearchModal() {
  const { isOpen, close, toggle } = useSearchModalStore();
  const [query, setQuery] = useState('');
  const [debounced] = useDebounce(query, 250);
  const t = useTranslations('search');
  const router = useRouter();

  const { data: suggestions = [], isFetching } = useProductSuggestions(debounced);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    close();
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <Modal open={isOpen} onClose={close} title={t('title')} className="max-w-xl">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('placeholder')}
          className="h-12 w-full rounded-xs border border-hairline bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
        />
      </form>

      <div className="mt-5">
        {debounced.trim().length < 2 ? (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {t('popular')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {POPULAR_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-xs border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink"
                >
                  {term}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted">{t('hint')}</p>
          </div>
        ) : isFetching ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-14 w-11 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : suggestions.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-secondary">
            {t('noResults')}
          </p>
        ) : (
          <div className="divide-y divide-hairline">
            {suggestions.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                onClick={close}
                className="flex items-center gap-4 py-3 transition-colors hover:bg-canvas"
              >
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xs bg-surface-subtle">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  {item.brandName && (
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                      {item.brandName}
                    </p>
                  )}
                  <p className="truncate text-sm font-medium text-ink">
                    {item.name}
                  </p>
                  <Price
                    amount={item.price}
                    compareAtPrice={item.compareAtPrice}
                    size="sm"
                    className="mt-0.5"
                  />
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            ))}

            <button
              type="button"
              onClick={handleSubmit}
              className="flex w-full items-center justify-center gap-1.5 pt-4 text-xs font-semibold uppercase tracking-[0.12em] text-accent hover:underline"
            >
              {t('viewAllResults', { query: debounced.trim() })}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
