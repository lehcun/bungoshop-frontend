'use client';

import * as React from 'react';

export function OtpInput({
  value,
  onChange,
  length = 6,
}: {
  value: string;
  onChange: (val: string) => void;
  length?: number;
}) {
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  const updateAt = (index: number, char: string) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    if (clean.length > 1) {
      const next = clean.slice(0, length).split('');
      onChange(next.join(''));
      const focusIdx = Math.min(length - 1, next.length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    onChange(next.join(''));
    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2.5">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={digit}
          onChange={(e) => updateAt(idx, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !digit && idx > 0) {
              inputsRef.current[idx - 1]?.focus();
            }
          }}
          className="h-13 w-full rounded-xs border border-hairline bg-surface text-center font-display text-xl font-bold tabular-nums text-ink focus:border-ink focus:outline-none"
        />
      ))}
    </div>
  );
}
