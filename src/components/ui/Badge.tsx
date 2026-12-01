import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'new' | 'hot' | 'best' | 'neutral' | 'success' | 'warning' | 'danger';
}

const badgeClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  new: 'bg-ink text-canvas border-ink',
  hot: 'bg-accent text-accent-foreground border-accent',
  best: 'bg-surface text-ink border-hairline',
  neutral: 'bg-surface-subtle text-ink-secondary border-hairline',
  success: 'bg-success-soft text-success border-success/20',
  warning: 'bg-warning-soft text-warning border-warning/20',
  danger: 'bg-danger-soft text-danger border-danger/20',
};

export function Badge({
  className,
  variant = 'neutral',
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-xs border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]',
        badgeClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
