'use client';

import React from 'react';

interface KpiCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  accentColor?: 'blue' | 'purple' | 'green' | 'amber';
  highlightAmber?: boolean;
}

const iconBoxColors = {
  blue: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  purple: 'bg-purple-50 text-[var(--color-accent-purple)]',
  green: 'bg-[var(--color-success-bg)] text-[var(--color-success)]',
  amber: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
};

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  accentColor = 'blue',
  highlightAmber = false,
}: KpiCardProps) {
  return (
    <div
      className={`rounded-[var(--radius-md)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] border ${
        highlightAmber ? 'border-[var(--color-warning)] ring-1 ring-[var(--color-warning)]/20' : 'border-[var(--color-border)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            {title}
          </p>
          <p className="mt-2 text-[var(--text-kpi)] font-extrabold tabular-nums text-[var(--color-text-primary)] leading-none">
            {value}
          </p>
          {subtitle && (
            <p className="mt-2 text-xs text-[var(--color-text-secondary)]">{subtitle}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] ${iconBoxColors[accentColor]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
