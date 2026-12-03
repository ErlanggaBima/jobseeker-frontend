'use client';

import React from 'react';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info';

const STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  PUBLISHED: { label: 'Dipublikasikan', tone: 'success' },
  APPROVED: { label: 'Approved', tone: 'success' },
  VERIFIED: { label: 'Terverifikasi', tone: 'info' },
  ACCEPTED: { label: 'Diterima', tone: 'success' },
  ACTIVE: { label: 'Aktif', tone: 'success' },
  OPERATIONAL: { label: 'Operasional', tone: 'success' },

  PENDING_APPROVAL: { label: 'Pending Review', tone: 'warning' },
  PENDING_VERIFICATION: { label: 'Menunggu Validasi', tone: 'warning' },
  PENDING: { label: 'Pending', tone: 'warning' },
  REVIEWED: { label: 'Direview', tone: 'info' },
  INTERVIEW: { label: 'Wawancara', tone: 'info' },

  REJECTED: { label: 'Ditolak', tone: 'danger' },
  CLOSED: { label: 'Ditutup', tone: 'danger' },
  INACTIVE: { label: 'Nonaktif', tone: 'danger' },
  DEGRADED: { label: 'Terganggu', tone: 'danger' },

  REVIEW_CEPAT: { label: 'Review Cepat', tone: 'info' },
  JOB_SEEKER: { label: 'Job Seeker', tone: 'info' },
  MERCHANT: { label: 'Merchant', tone: 'info' },
  SUPER_ADMIN: { label: 'Super Admin', tone: 'info' },
};

const TONE_STYLES: Record<BadgeTone, { bg: string; text: string; dot: string }> = {
  success: {
    bg: 'bg-[var(--color-success-bg)]',
    text: 'text-[var(--color-success)]',
    dot: 'bg-[var(--color-success)]',
  },
  warning: {
    bg: 'bg-[var(--color-warning-bg)]',
    text: 'text-[var(--color-warning)]',
    dot: 'bg-[var(--color-warning)]',
  },
  danger: {
    bg: 'bg-[var(--color-danger-bg)]',
    text: 'text-[var(--color-danger)]',
    dot: 'bg-[var(--color-danger)]',
  },
  info: {
    bg: 'bg-[var(--color-info-bg)]',
    text: 'text-[var(--color-info)]',
    dot: 'bg-[var(--color-info)]',
  },
};

export function StatusBadge({
  status,
  label,
  tone,
}: {
  status: string;
  label?: string;
  tone?: BadgeTone;
}) {
  const normalized = status?.toUpperCase?.() || '';
  const mapped = STATUS_MAP[normalized];
  const resolvedTone = tone || mapped?.tone || 'info';
  const resolvedLabel = label || mapped?.label || status;
  const styles = TONE_STYLES[resolvedTone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] px-2.5 py-1 text-xs font-semibold ${styles.bg} ${styles.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {resolvedLabel}
    </span>
  );
}
