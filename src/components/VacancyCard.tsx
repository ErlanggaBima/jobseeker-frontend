'use client';

import React from 'react';
import Link from 'next/link';
import { Bookmark, Building2, CheckCircle2, MapPin, Briefcase, Wallet } from 'lucide-react';
import { Vacancy } from '@/src/types';
import { formatEmploymentType, formatSalaryRange } from '@/src/utils/formatters';
import { getBackendOrigin } from '@/src/services/api';
import { Button } from './Button';

interface VacancyCardProps {
  vacancy: Vacancy;
  variant?: 'grid' | 'horizontal';
  onQuickApply?: (vacancy: Vacancy) => void;
  onToggleBookmark?: (vacancy: Vacancy) => void;
  applyingId?: number | null;
}

export function VacancyCard({
  vacancy,
  variant = 'grid',
  onQuickApply,
  onToggleBookmark,
  applyingId,
}: VacancyCardProps) {
  const logoSrc = vacancy.logo_path ? `${getBackendOrigin()}${vacancy.logo_path}` : null;

  return (
    <div
      className={`rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] transition hover:border-[var(--color-primary)]/40 ${
        variant === 'horizontal' ? 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4' : 'flex flex-col justify-between gap-4'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} alt={vacancy.company_name || 'Logo'} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-6 w-6" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/vacancies/${vacancy.id}`}
              className="text-base font-bold text-[var(--color-text-primary)] hover:text-[var(--color-primary)] line-clamp-1"
            >
              {vacancy.title}
            </Link>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
            <span className="truncate font-medium">{vacancy.company_name}</span>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-label="Perusahaan Terverifikasi" />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {vacancy.location}
            </span>
            <span className="inline-flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5" /> {formatEmploymentType(vacancy.employment_type)}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--color-text-primary)] font-semibold">
              <Wallet className="h-3.5 w-3.5 text-[var(--color-success)]" />
              {formatSalaryRange(vacancy.salary_min, vacancy.salary_max)}
            </span>
          </div>
        </div>
      </div>

      <div className={`flex items-center gap-2 ${variant === 'horizontal' ? 'shrink-0' : 'pt-2 border-t border-[var(--color-border)] justify-between'}`}>
        <div className="flex items-center gap-2">
          <Link href={`/vacancies/${vacancy.id}`}>
            <Button variant="secondary" size="sm">
              Detail
            </Button>
          </Link>
          {onQuickApply && (
            <Button
              size="sm"
              variant={vacancy.hasApplied ? 'secondary' : 'primary'}
              disabled={Boolean(vacancy.hasApplied)}
              loading={applyingId === vacancy.id}
              onClick={() => onQuickApply(vacancy)}
            >
              {vacancy.hasApplied ? 'Sudah Dilamar' : 'Lamar Cepat'}
            </Button>
          )}
        </div>
        {onToggleBookmark && (
          <button
            type="button"
            onClick={() => onToggleBookmark(vacancy)}
            aria-label={vacancy.isSaved ? 'Hapus bookmark' : 'Simpan lowongan'}
            className={`rounded-[var(--radius-sm)] p-2 border transition cursor-pointer ${
              vacancy.isSaved
                ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-primary)]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${vacancy.isSaved ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );
}
