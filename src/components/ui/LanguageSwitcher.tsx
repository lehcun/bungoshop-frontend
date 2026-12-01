'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('common');

  const switchTo = (nextLocale: 'vi' | 'en') => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      role="group"
      aria-label={t('switchLanguage')}
      className={cn(
        'inline-flex items-center rounded-xs border border-hairline bg-surface p-0.5 text-[11px] font-semibold uppercase tracking-[0.12em]',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => switchTo('vi')}
        className={cn(
          'rounded-xs px-2 py-1 transition-colors',
          locale === 'vi'
            ? 'bg-ink text-canvas'
            : 'text-muted hover:text-ink',
        )}
      >
        VI
      </button>
      <button
        type="button"
        onClick={() => switchTo('en')}
        className={cn(
          'rounded-xs px-2 py-1 transition-colors',
          locale === 'en'
            ? 'bg-ink text-canvas'
            : 'text-muted hover:text-ink',
        )}
      >
        EN
      </button>
    </div>
  );
}
