import { EmploymentType } from '@/src/types';

export function formatSalaryRange(min: number | null | undefined, max: number | null | undefined): string {
  if (!min && !max) return 'Gaji Kompetitif';
  const fmt = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  if (min) return `Mulai ${fmt(min)}`;
  return `Hingga ${fmt(max!)}`;
}

export function formatEmploymentType(type: EmploymentType | string): string {
  const map: Record<string, string> = {
    FULL_TIME: 'Full-Time',
    PART_TIME: 'Part-Time',
    CONTRACT: 'Kontrak',
    INTERNSHIP: 'Magang',
    REMOTE: 'Remote',
  };
  return map[type] || type;
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}
