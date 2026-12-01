import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatVnd(value: number, locale: 'vi' | 'en' = 'vi'): string {
  const safe = Math.round(Number.isFinite(value) ? value : 0);
  if (locale === 'en') {
    return `₫${new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(safe)}`;
  }
  return `${new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 0,
  }).format(safe)} ₫`;
}

export function formatCurrency(value: number): string {
  return formatVnd(value, 'vi');
}

export function formatOrderDate(
  isoDateString: string,
  locale: 'vi' | 'en' = 'vi',
): string {
  const date = new Date(isoDateString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
