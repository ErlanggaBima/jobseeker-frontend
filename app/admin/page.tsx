'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Briefcase,
  Building2,
  Clock,
  RefreshCw,
  Server,
  Users,
} from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { KpiCard } from '@/src/components/KpiCard';
import { SimpleBarChart, SimpleDonutChart } from '@/src/components/Charts';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { StatusBadge } from '@/src/components/StatusBadge';
import { Button } from '@/src/components/Button';
import { api, getApiErrorMessage } from '@/src/services/api';
import { Pagination } from '@/src/types';
import { formatDateShort } from '@/src/utils/formatters';

interface ActivityRow {
  id: number;
  actor_name: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  created_at: string;
}

interface AdminDashboardResponse {
  kpis: {
    totalUsers: number;
    totalCompanies: number;
    publishedVacancies: number;
    pendingApproval: number;
    pendingVacancies: number;
    pendingMerchants: number;
  };
  vacancyTrend: Array<{ month: string; total: number }>;
  roleDistribution: Array<{ role: string; label: string; count: number }>;
  serviceHealth: {
    api: string;
    database: string;
    checkedAt: string;
  };
  recentActivities: {
    items: ActivityRow[];
    pagination: Pagination;
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [activityPage, setActivityPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard/admin', {
        params: { page: activityPage, limit: 8 },
      });
      setData(res.data.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengambil data Dashboard Super Admin.'));
    } finally {
      setLoading(false);
    }
  }, [activityPage]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => clearTimeout(t);
  }, [loadDashboard]);

  const activityColumns: TableColumn<ActivityRow>[] = [
    {
      key: 'actor',
      header: 'Aktor',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">
            {row.actor_name || 'Sistem'}
          </p>
          {row.actor_role && (
            <p className="text-[11px] text-[var(--color-text-muted)]">{row.actor_role}</p>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Aktivitas',
      render: (row) => (
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-[var(--color-text-primary)]">
          {row.action}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Entitas',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-secondary)]">
          {row.entity_type} {row.entity_id ? `#${row.entity_id}` : ''}
        </span>
      ),
    },
    {
      key: 'time',
      header: 'Waktu',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-muted)]">
          {formatDateShort(row.created_at)}
        </span>
      ),
    },
  ];

  const roleColors: Record<string, string> = {
    JOB_SEEKER: '#2563EB',
    MERCHANT: '#7C3AED',
    SUPER_ADMIN: '#08956B',
  };

  return (
    <RoleGuard roles={['SUPER_ADMIN']}>
      <ConsoleSidebarLayout variant="admin">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
                Dashboard Ringkasan Enterprise
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Monitoring pertumbuhan platform, validasi perusahaan, dan moderasi lowongan anti-scam.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={loadDashboard} loading={loading}>
              <RefreshCw className="h-4 w-4" /> Muat Ulang
            </Button>
          </div>

          {error ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/40 bg-[var(--color-danger-bg)] p-6 text-center">
              <AlertTriangle className="mx-auto h-9 w-9 text-[var(--color-danger)]" />
              <h2 className="mt-2 text-base font-bold text-[var(--color-danger)]">
                Gagal Memuat Data Dashboard
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{error}</p>
              <div className="mt-4">
                <Button variant="danger" size="sm" onClick={loadDashboard}>
                  <RefreshCw className="h-4 w-4" /> Muat Ulang
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                  title="Total User"
                  value={loading ? '...' : data?.kpis.totalUsers ?? 0}
                  subtitle="Pengguna aktif terdaftar"
                  icon={<Users className="h-5 w-5" />}
                  accentColor="blue"
                />
                <KpiCard
                  title="Total Perusahaan"
                  value={loading ? '...' : data?.kpis.totalCompanies ?? 0}
                  subtitle="Corporate Partner terdaftar"
                  icon={<Building2 className="h-5 w-5" />}
                  accentColor="purple"
                />
                <KpiCard
                  title="Lowongan Dipublikasikan"
                  value={loading ? '...' : data?.kpis.publishedVacancies ?? 0}
                  subtitle="Lolos moderasi anti-scam"
                  icon={<Briefcase className="h-5 w-5" />}
                  accentColor="green"
                />
                <KpiCard
                  title="Menunggu Approval"
                  value={loading ? '...' : data?.kpis.pendingApproval ?? 0}
                  subtitle={`${data?.kpis.pendingVacancies ?? 0} lowongan • ${data?.kpis.pendingMerchants ?? 0} merchant`}
                  icon={<Clock className="h-5 w-5" />}
                  accentColor="amber"
                  highlightAmber
                />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
                  <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
                    Tren Lowongan per Bulan
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    Jumlah lowongan masuk dalam 6 bulan terakhir
                  </p>
                  <div className="mt-5">
                    {loading ? (
                      <div className="h-44 animate-pulse rounded bg-slate-100" />
                    ) : (
                      <SimpleBarChart
                        items={(data?.vacancyTrend || []).map((t) => ({
                          label: t.month,
                          value: t.total,
                        }))}
                        color="#1E3A8A"
                      />
                    )}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
                  <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
                    Distribusi Role User
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    Komposisi akun aktif di platform CareerFlow
                  </p>
                  <div className="mt-5">
                    {loading ? (
                      <div className="h-44 animate-pulse rounded bg-slate-100" />
                    ) : (
                      <SimpleDonutChart
                        slices={(data?.roleDistribution || []).map((r) => ({
                          label: r.label,
                          value: r.count,
                          color: roleColors[r.role] || '#64748B',
                        }))}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Activities Table */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-[var(--color-primary)]" />
                  <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
                    Aktivitas Terbaru
                  </h2>
                </div>
                <DataTable
                  columns={activityColumns}
                  data={data?.recentActivities.items || []}
                  rowKey={(r) => r.id}
                  loading={loading}
                  page={data?.recentActivities.pagination.page || 1}
                  totalPages={data?.recentActivities.pagination.totalPages || 1}
                  onPageChange={(p) => setActivityPage(p)}
                />
              </div>

              {/* Service Health Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3.5 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                  <Server className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>Status Kesehatan Layanan:</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--color-text-muted)]">REST API v1:</span>
                    <StatusBadge status={data?.serviceHealth.api || 'OPERATIONAL'} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--color-text-muted)]">MySQL InnoDB:</span>
                    <StatusBadge status={data?.serviceHealth.database || 'OPERATIONAL'} />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}
