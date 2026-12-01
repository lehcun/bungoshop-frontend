'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';

const SHOE_ROWS = [
  { eu: '38', us: '6', cm: '24.0' },
  { eu: '39', us: '6.5', cm: '24.5' },
  { eu: '40', us: '7.5', cm: '25.5' },
  { eu: '41', us: '8', cm: '26.0' },
  { eu: '42', us: '9', cm: '27.0' },
  { eu: '43', us: '9.5', cm: '27.5' },
  { eu: '44', us: '10.5', cm: '28.5' },
];

const APPAREL_ROWS = [
  { size: 'S', chest: '96–102 cm', length: '68 cm' },
  { size: 'M', chest: '102–108 cm', length: '71 cm' },
  { size: 'L', chest: '108–114 cm', length: '74 cm' },
  { size: 'XL', chest: '114–120 cm', length: '77 cm' },
];

export function SizeGuideModal({
  open,
  onClose,
  defaultTab = 'shoes',
}: {
  open: boolean;
  onClose: () => void;
  defaultTab?: 'shoes' | 'apparel';
}) {
  const t = useTranslations('product');
  const [tab, setTab] = useState<'shoes' | 'apparel'>(defaultTab);

  return (
    <Modal open={open} onClose={onClose} title={t('sizeGuide')}>
      <div className="mb-5 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('shoes')}
          className={`h-9 flex-1 rounded-xs border text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
            tab === 'shoes'
              ? 'border-ink bg-ink text-canvas'
              : 'border-hairline bg-canvas text-ink-secondary hover:text-ink'
          }`}
        >
          {t('sizeGuideShoes')}
        </button>
        <button
          type="button"
          onClick={() => setTab('apparel')}
          className={`h-9 flex-1 rounded-xs border text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
            tab === 'apparel'
              ? 'border-ink bg-ink text-canvas'
              : 'border-hairline bg-canvas text-ink-secondary hover:text-ink'
          }`}
        >
          {t('sizeGuideApparel')}
        </button>
      </div>

      {tab === 'shoes' ? (
        <table className="w-full border-collapse text-left text-sm tabular-nums">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-3 py-2.5">EU</th>
              <th className="px-3 py-2.5">US</th>
              <th className="px-3 py-2.5">CM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {SHOE_ROWS.map((row) => (
              <tr key={row.eu}>
                <td className="px-3 py-2.5 font-semibold">{row.eu}</td>
                <td className="px-3 py-2.5 text-ink-secondary">{row.us}</td>
                <td className="px-3 py-2.5 text-ink-secondary">{row.cm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <table className="w-full border-collapse text-left text-sm tabular-nums">
          <thead>
            <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-3 py-2.5">Size</th>
              <th className="px-3 py-2.5">Chest</th>
              <th className="px-3 py-2.5">Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {APPAREL_ROWS.map((row) => (
              <tr key={row.size}>
                <td className="px-3 py-2.5 font-semibold">{row.size}</td>
                <td className="px-3 py-2.5 text-ink-secondary">{row.chest}</td>
                <td className="px-3 py-2.5 text-ink-secondary">{row.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Modal>
  );
}
