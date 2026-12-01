'use client';

import { Eye, EyeOff, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAdminReviews, useToggleReviewVisibility } from '@/hook/useAdmin';
import { formatOrderDate } from '@/lib/utils';

export default function AdminReviewsPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const locale = useLocale() === 'en' ? 'en' : 'vi';

  const { data: reviews = [], isLoading } = useAdminReviews();
  const toggleVisibility = useToggleReviewVisibility();

  const handleToggle = async (id: string, currentlyHidden: boolean) => {
    try {
      await toggleVisibility.mutateAsync({ id, isHidden: !currentlyHidden });
      toast.success(t('reviewVisibilityUpdated'));
    } catch {
      toast.error('Could not update review visibility');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-ink sm:text-3xl">
        {t('reviews')}
      </h1>

      <div className="overflow-x-auto rounded-xs border border-hairline bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Rating & Comment</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  {tCommon('loading')}
                </td>
              </tr>
            ) : (
              reviews.map((r) => (
                <tr key={r.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3 text-xs font-semibold text-ink">
                    {r.product.name}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-medium text-ink">{r.user.name}</p>
                    <p className="text-muted">
                      {formatOrderDate(r.createdAt, locale)}
                    </p>
                  </td>
                  <td className="max-w-md px-4 py-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= r.rating
                              ? 'fill-ink text-ink'
                              : 'text-hairline'
                          }`}
                        />
                      ))}
                      {r.isVerifiedPurchase && (
                        <Badge variant="success" className="ml-2">
                          Verified
                        </Badge>
                      )}
                    </div>
                    {r.comment && (
                      <p className="mt-1.5 text-xs text-ink-secondary">
                        {r.comment}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={r.isHidden ? 'danger' : 'success'}>
                      {r.isHidden ? t('hidden') : t('visible')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={toggleVisibility.isPending}
                      onClick={() => handleToggle(r.id, r.isHidden)}
                    >
                      {r.isHidden ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          {t('showReview')}
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          {t('hideReview')}
                        </>
                      )}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
