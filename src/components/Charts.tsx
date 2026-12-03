'use client';

import React from 'react';

export interface BarItem {
  label: string;
  value: number;
}

export function SimpleBarChart({
  items,
  color = '#2563EB',
  emptyText = 'Belum ada data statistik.',
}: {
  items: BarItem[];
  color?: string;
  emptyText?: string;
}) {
  if (!items || items.length === 0) {
    return <p className="py-10 text-center text-xs text-[var(--color-text-muted)]">{emptyText}</p>;
  }

  const maxVal = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--color-text-primary)] truncate pr-3">
                {item.label}
              </span>
              <span className="font-bold tabular-nums text-[var(--color-text-secondary)]">
                {item.value}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(pct, item.value > 0 ? 6 : 0)}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function SimpleDonutChart({ slices }: { slices: DonutSlice[] }) {
  const total = slices.reduce((acc, s) => acc + s.value, 0);
  if (total === 0) {
    return (
      <p className="py-10 text-center text-xs text-[var(--color-text-muted)]">
        Belum ada data pengguna.
      </p>
    );
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const computedSlices = slices.reduce<
    Array<DonutSlice & { dashArray: string; offset: number }>
  >((acc, slice) => {
    const prevUsed = acc.reduce((sum, item) => sum + (item.value / total) * circumference, 0);
    const dashLength = (slice.value / total) * circumference;
    acc.push({
      ...slice,
      dashArray: `${dashLength} ${circumference - dashLength}`,
      offset: -prevUsed,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          {computedSlices.map((slice, idx) => (
            <circle
              key={idx}
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke={slice.color}
              strokeWidth="18"
              strokeDasharray={slice.dashArray}
              strokeDashoffset={slice.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-extrabold tabular-nums text-[var(--color-text-primary)]">
            {total}
          </span>
          <span className="text-[10px] font-semibold uppercase text-[var(--color-text-muted)]">
            Total User
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 w-full">
        {slices.map((slice, idx) => {
          const pct = Math.round((slice.value / total) * 100);
          return (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="font-medium text-[var(--color-text-secondary)]">
                  {slice.label}
                </span>
              </div>
              <span className="font-bold tabular-nums text-[var(--color-text-primary)]">
                {slice.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
