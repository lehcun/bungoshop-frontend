'use client';

import { useLocale } from 'next-intl';
import { cn, formatVnd } from '@/lib/utils';

export interface PriceProps {
  amount: number;
  compareAtPrice?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
};

export function Price({
  amount,
  compareAtPrice,
  size = 'md',
  className,
}: PriceProps) {
  const locale = useLocale() === 'en' ? 'en' : 'vi';
  const hasDiscount =
    typeof compareAtPrice === 'number' && compareAtPrice > amount;

  return (
    <div className={cn('inline-flex items-baseline gap-2 tabular-nums', className)}>
      <span
        className={cn(
          'font-semibold',
          sizeMap[size],
          hasDiscount ? 'text-accent' : 'text-ink',
        )}
      >
        {formatVnd(amount, locale)}
      </span>
      {hasDiscount && (
        <span className="text-xs text-muted line-through">
          {formatVnd(compareAtPrice, locale)}
        </span>
      )}
    </div>
  );
}
