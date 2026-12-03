'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CalendarClock, Send } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { JobSeekerTopNavLayout } from '@/src/layouts/JobSeekerTopNavLayout';
import { KpiCard } from '@/src/components/KpiCard';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { StatusBadge } from '@/src/components/StatusBadge';
import { api, getApiErrorMessage } from '@/src/services/api';
import { ApplicationItem } from '@/src/types';
import { formatDateShort, formatEmploymentType } from '@/src/utils/formatters';

export default function MyApplicationsPage() {
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [metrics, setMetrics] = useState({ submittedCount: 0, interviewCount: 0, offerCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/applications/me');
      setItems(res.data.data.items || []);
      if (res.data.data.metrics) setMetrics(res.data.data.metrics);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat riwayat lamaran.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const columns: TableColumn<ApplicationItem>[] = [
    {
      key: 'vacancy',
      header: 'Lowongan & Perusahaan',
      render: (row) => (
        <div>
          <Link
            href={`/vacancies/${row.vacancy_id}`}
            className="font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
          >
            {row.vacancy_title}
          </Link>
          <p className="text-xs text-[var(--color-text-muted)]">
            {row.company_name} • {row.location} • {formatEmploymentType(row.employment_type || '')}
          </p>
        </div>
      ),
    },
    {
      key: 'appliedAt',
      header: 'Tanggal Melamar',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-secondary)]">
          {formatDateShort(row.applied_at)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'note',
      header: 'Catatan Perusahaan',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-secondary)]">
          {row.merchant_note || '-'}
        </span>
      ),
    },
  ];

  return (
    <RoleGuard roles={['JOB_SEEKER']}>
      <JobSeekerTopNavLayout>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
          <div>
            <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
              Lamaran Saya
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Pantau perkembangan proses seleksi lamaran Anda secara real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiCard
              title="Lamaran Terkirim"
              value={metrics.submittedCount}
              icon={<Send className="h-5 w-5" />}
              accentColor="blue"
            />
            <KpiCard
              title="Panggilan Wawancara"
              value={metrics.interviewCount}
              icon={<CalendarClock className="h-5 w-5" />}
              accentColor="amber"
            />
            <KpiCard
              title="Tawaran Kerja"
              value={metrics.offerCount}
              icon={<Award className="h-5 w-5" />}
              accentColor="green"
            />
          </div>

          <DataTable
            columns={columns}
            data={items}
            rowKey={(r) => r.id}
            loading={loading}
            error={error}
            onRetry={loadData}
            emptyTitle="Belum ada lamaran dikirim"
            emptyDescription="Cari lowongan yang sesuai di halaman utama dan klik Lamar Cepat."
          />
        </div>
      </JobSeekerTopNavLayout>
    </RoleGuard>
  );
}
