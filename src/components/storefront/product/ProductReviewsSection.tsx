'use client';

import { CheckCircle2, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProductReviews } from '@/hook/useCatalog';
import { formatOrderDate } from '@/lib/utils';

export function ProductReviewsSection({ productId }: { productId: string }) {
  const t = useTranslations('product');
  const locale = useLocale() === 'en' ? 'en' : 'vi';
  const { data, isLoading } = useProductReviews(productId);

  if (isLoading) {
    return (
      <section className="border-t border-hairline py-14">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </section>
    );
  }

  const summary = data?.summary;
  const reviews = data?.items ?? [];

  return (
    <section className="border-t border-hairline py-14">
      <h2 className="font-display text-2xl font-bold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
        {t('reviews')}
      </h2>

      {!summary || summary.total === 0 ? (
        <p className="mt-4 text-sm text-ink-secondary">{t('noReviews')}</p>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Rating Summary & Histogram */}
          <div className="rounded-xs border border-hairline bg-surface p-6 lg:col-span-4">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl font-extrabold tabular-nums text-ink">
                {summary.average.toFixed(1)}
              </span>
              <div className="flex items-center gap-0.5 text-ink">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      n <= Math.round(summary.average)
                        ? 'fill-ink text-ink'
                        : 'text-hairline'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="mt-1 text-xs uppercase tracking-[0.12em] text-muted">
              {summary.total} {t('reviews')}
            </p>

            <div className="mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.breakdown[star] ?? 0;
                const pct =
                  summary.total > 0 ? Math.round((count / summary.total) * 100) : 0;
                return (
                  <div
                    key={star}
                    className="flex items-center gap-3 text-xs tabular-nums"
                  >
                    <span className="w-6 font-semibold text-ink">{star}★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-subtle">
                      <div
                        className="h-full bg-ink"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-muted">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Review Cards */}
          <div className="divide-y divide-hairline lg:col-span-8">
            {reviews.map((review) => {
              const photoUrls = Array.isArray(review.images)
                ? review.images.filter((u): u is string => typeof u === 'string')
                : [];
              return (
                <article key={review.id} className="py-5 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-ink">
                        {review.user.name}
                      </span>
                      {review.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-xs bg-success-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-success">
                          <CheckCircle2 className="h-3 w-3" />
                          {t('verifiedPurchase')}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted">
                      {formatOrderDate(review.createdAt, locale)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= review.rating
                              ? 'fill-ink text-ink'
                              : 'text-hairline'
                          }`}
                        />
                      ))}
                    </div>
                    {review.variant && (
                      <span className="text-xs text-muted">
                        {[review.variant.color, review.variant.size]
                          .filter(Boolean)
                          .join(' / ')}
                      </span>
                    )}
                  </div>

                  {review.comment && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                      {review.comment}
                    </p>
                  )}

                  {photoUrls.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {photoUrls.map((url, idx) => (
                        <div
                          key={`${review.id}-img-${idx}`}
                          className="relative h-20 w-20 overflow-hidden rounded-xs border border-hairline bg-surface-subtle"
                        >
                          <Image
                            src={url}
                            alt="Customer review photo"
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
