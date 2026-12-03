'use client';

import React from 'react';

export function PasswordStrengthBar({ password }: { password: string }) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  const labels = ['Sangat Lemah', 'Lemah', 'Cukup Kuat', 'Kuat', 'Sangat Kuat'];
  const colors = [
    'bg-slate-200',
    'bg-[var(--color-danger)]',
    'bg-[var(--color-warning)]',
    'bg-[var(--color-primary)]',
    'bg-[var(--color-success)]',
  ];

  const activeColor = colors[score];

  return (
    <div className="mt-1">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={`h-1.5 rounded-full transition-colors ${
              score >= seg ? activeColor : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
        Kekuatan password:{' '}
        <span className="font-semibold text-[var(--color-text-secondary)]">
          {password ? labels[score] : 'Belum diisi'}
        </span>
      </p>
    </div>
  );
}
