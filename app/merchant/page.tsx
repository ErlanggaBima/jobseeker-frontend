'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Briefcase,
  Clock,
  Info,
  Users,
} from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { KpiCard } from '@/src/components/KpiCard';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { StatusBadge } from '@/src/components/StatusBadge';
import { SimpleBarChart } from '@/src/components/Charts';
import { Button } from '@/src/components/Button';
import { useAuth } from '@/src/contexts/AuthContext';
import { api, getApiErrorMessage } from '@/src/services/api';
import { Vacancy } from '@/src/types';
import { formatEmploymentType } from '@/src/utils/formatters';

interface MerchantDashboardResponse {
  kpis: {
    activeVacancies: number;
    totalApplicants: number;
    pendingReview: number;
  };
  topVacanciesByApplicants: Array<{ id: number; title: string; applicantCount: number }>;
  recentVacancies: Vacancy[];
}

export default function MerchantDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<MerchantDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isVerified = user?.merchant_status === 'VERIFIED';

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard/merchant');
      setData(res.data.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat dashboard Merchant.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => clearTimeout(t);
  }, [loadDashboard]);

  const columns: TableColumn<Vacancy>[] = [
    {
      key: 'title',
      header: 'Lowongan',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {row.location} • {formatEmploymentType(row.employment_type)}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status Moderasi',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'applicants',
      header: 'Pelamar',
      render: (row) => (
        <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
          {row.applicantCount || 0} pelamar
          {row.pendingApplicantCount ? (
            <span className="ml-1.5 text-xs text-[var(--color-warning)]">
              ({row.pendingApplicantCount} baru)
            </span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Aksi',
      render: (row) => (
        <Link href={`/merchant/vacancies/${row.id}/applicants`}>
          <Button variant="secondary" size="sm">
            Lihat Pelamar
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <RoleGuard roles={['MERCHANT']}>
      <ConsoleSidebarLayout
        variant="merchant"
        primaryActionDisabled={!isVerified}
        primaryActionTitle={
          !isVerified
            ? 'Menunggu validasi Super Admin sebelum dapat membuat lowongan'
            : undefined
        }
      >
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
                Dashboard Merchant
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Ringkasan lowongan kerja, pelamar masuk, dan status validasi perusahaan Anda.
              </p>
            </div>
            <Link href="/merchant/profile">
              <Button variant="secondary" size="sm">
                Lengkapi Profil Perusahaan
              </Button>
            </Link>
          </div>

          {!isVerified && (
            <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-warning)]/40 bg-[var(--color-warning-bg)] p-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--color-warning)] mt-0.5" />
              <div className="text-sm">
                <p className="font-bold text-[var(--color-warning)]">
                  Akun Perusahaan Menunggu Validasi Super Admin
                </p>
                <p className="mt-0.5 text-[var(--color-text-secondary)]">
                  Anda dapat melengkapi profil perusahaan terlebih dahulu. Tombol{' '}
                  <strong>+ Tambah Lowongan</strong> akan aktif setelah Super Admin memvalidasi akun Anda.
                </p>
              </div>
            </div>
          )}

          {error ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-6 text-center">
              <p className="text-sm font-semibold text-[var(--color-danger)]">{error}</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={loadDashboard}>
                Muat Ulang
              </Button>
            </div>
          ) : (
            <>
              {/* 3 KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <KpiCard
                  title="Lowongan Aktif"
                  value={loading ? '...' : data?.kpis.activeVacancies ?? 0}
                  subtitle="Sudah tayang di Job Board"
                  icon={<Briefcase className="h-5 w-5" />}
                  accentColor="blue"
                />
                <KpiCard
                  title="Total Pelamar"
                  value={loading ? '...' : data?.kpis.totalApplicants ?? 0}
                  subtitle="Kandidat masuk ke perusahaan"
                  icon={<Users className="h-5 w-5" />}
                  accentColor="green"
                />
                <KpiCard
                  title="Pending Review"
                  value={loading ? '...' : data?.kpis.pendingReview ?? 0}
                  subtitle="Menunggu moderasi Super Admin"
                  icon={<Clock className="h-5 w-5" />}
                  accentColor="amber"
                />
              </div>

              {/* Bar Chart Top 5 */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
                  <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
                    Jumlah Pelamar per Lowongan (Top 5)
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    Posisi dengan minat kandidat tertinggi
                  </p>
                  <div className="mt-5">
                    {loading ? (
                      <div className="h-40 animate-pulse rounded bg-slate-100" />
                    ) : (
                      <SimpleBarChart
                        items={(data?.topVacanciesByApplicants || []).map((v) => ({
                          label: v.title,
                          value: v.applicantCount,
                        }))}
                        emptyText="Belum ada pelamar pada lowongan Anda."
                      />
                    )}
                  </div>
                </div>

                {/* Recent Vacancies Table */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
                      Lowongan Terbaru &amp; Status Pelamar
                    </h2>
                    <Link
                      href="/merchant/vacancies"
                      className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      Kelola Semua →
                    </Link>
                  </div>
                  <DataTable
                    columns={columns}
                    data={data?.recentVacancies || []}
                    rowKey={(r) => r.id}
                    loading={loading}
                    emptyTitle="Belum ada lowongan dibuat"
                    emptyDescription="Buat lowongan pertama Anda setelah akun perusahaan terverifikasi."
                  />
                </div>
              </div>

              {/* Tips Banner */}
              <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-info)]/25 bg-[var(--color-info-bg)] p-4">
                <Info className="h-5 w-5 shrink-0 text-[var(--color-info)] mt-0.5" />
                <div className="text-xs text-[var(--color-text-secondary)]">
                  <p className="font-bold text-[var(--color-primary)]">
                    Tips Lolos Moderasi Anti-Scam CareerFlow
                  </p>
                  <p className="mt-1">
                    Cantumkan deskripsi tugas yang jelas, rentang gaji yang transparan, dan hindari meminta biaya pendaftaran dalam bentuk apa pun kepada pelamar.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}
