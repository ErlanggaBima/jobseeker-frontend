'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, Search, XCircle } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { StatusBadge } from '@/src/components/StatusBadge';
import { Button } from '@/src/components/Button';
import { Modal } from '@/src/components/Modal';
import { Textarea } from '@/src/components/Input';
import { api, getApiErrorMessage } from '@/src/services/api';
import { Pagination, Vacancy, VacancyStatus } from '@/src/types';
import { formatDateShort, formatEmploymentType, formatSalaryRange } from '@/src/utils/formatters';

export default function AdminVacanciesPage() {
  const [statusFilter, setStatusFilter] = useState<'' | VacancyStatus>('PENDING_APPROVAL');
  const [search, setSearch] = useState('');
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reviewTarget, setReviewTarget] = useState<Vacancy | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const loadVacancies = useCallback(
    async (pageNum = 1) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/admin/vacancies', {
          params: {
            status: statusFilter || undefined,
            search: search || undefined,
            page: pageNum,
            limit: 10,
          },
        });
        setVacancies(res.data.data.items || []);
        setPagination(res.data.data.pagination);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Gagal memuat daftar moderasi lowongan.'));
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void loadVacancies(1);
    }, 0);
    return () => clearTimeout(t);
  }, [loadVacancies]);

  const openReviewModal = (v: Vacancy) => {
    setReviewTarget(v);
    setReviewNote(v.review_note || '');
    setReviewError(null);
  };

  const submitReview = async (status: 'PUBLISHED' | 'REJECTED') => {
    if (!reviewTarget) return;
    setReviewing(true);
    setReviewError(null);
    try {
      await api.patch(`/admin/vacancies/${reviewTarget.id}/review`, {
        status,
        reviewNote,
      });
      setReviewTarget(null);
      await loadVacancies(pagination.page);
    } catch (err) {
      setReviewError(getApiErrorMessage(err));
    } finally {
      setReviewing(false);
    }
  };

  const columns: TableColumn<Vacancy>[] = [
    {
      key: 'vacancy',
      header: 'Lowongan & Perusahaan',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {row.company_name} • {row.location} • {formatEmploymentType(row.employment_type)}
          </p>
        </div>
      ),
    },
    {
      key: 'salary',
      header: 'Rentang Gaji',
      render: (row) => (
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          {formatSalaryRange(row.salary_min, row.salary_max)}
        </span>
      ),
    },
    {
      key: 'created',
      header: 'Tanggal Masuk',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-muted)]">
          {formatDateShort(row.created_at)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Moderasi',
      render: (row) => (
        <Button size="sm" variant="secondary" onClick={() => openReviewModal(row)}>
          <Eye className="h-3.5 w-3.5" /> Tinjau
        </Button>
      ),
    },
  ];

  return (
    <RoleGuard roles={['SUPER_ADMIN']}>
      <ConsoleSidebarLayout variant="admin">
        <div className="space-y-6">
          <div>
            <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
              Manajemen &amp; Moderasi Lowongan
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Periksa kelayakan setiap lowongan baru sebelum ditayangkan ke Job Board publik.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'PENDING_APPROVAL', label: 'Menunggu Review' },
                { key: '', label: 'Semua Status' },
                { key: 'PUBLISHED', label: 'Dipublikasikan' },
                { key: 'REJECTED', label: 'Ditolak' },
              ].map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setStatusFilter(t.key as '' | VacancyStatus)}
                  className={`rounded-[var(--radius-pill)] px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    statusFilter === t.key
                      ? 'bg-[var(--color-admin-sidebar)] text-white'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 sm:w-72">
              <Search className="h-4 w-4 text-[var(--color-text-muted)]" />
              <input
                type="text"
                placeholder="Cari judul atau perusahaan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm focus:outline-none"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={vacancies}
            rowKey={(r) => r.id}
            loading={loading}
            error={error}
            onRetry={() => loadVacancies(pagination.page)}
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(p) => loadVacancies(p)}
            emptyTitle="Tidak ada lowongan ditemukan"
            emptyDescription="Semua lowongan pada filter ini sudah diproses."
          />
        </div>

        <Modal
          open={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          title={reviewTarget?.title || 'Tinjau Lowongan'}
          subtitle={`${reviewTarget?.company_name || ''} • ${reviewTarget?.location || ''}`}
          maxWidth="max-w-2xl"
        >
          {reviewTarget && (
            <div className="space-y-4">
              {reviewError && (
                <div className="rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
                  {reviewError}
                </div>
              )}

              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3 text-xs">
                <div>
                  <p className="font-bold text-[var(--color-text-primary)]">Deskripsi Pekerjaan:</p>
                  <p className="mt-1 whitespace-pre-line text-[var(--color-text-secondary)]">
                    {reviewTarget.description}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-[var(--color-text-primary)]">Persyaratan:</p>
                  <p className="mt-1 whitespace-pre-line text-[var(--color-text-secondary)]">
                    {reviewTarget.requirements}
                  </p>
                </div>
              </div>

              <Textarea
                label="Catatan Moderasi Super Admin (Wajib diisi jika menolak)"
                rows={3}
                placeholder="Contoh: Lowongan memenuhi standar anti-scam / Mohon lengkapi deskripsi..."
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="danger"
                  loading={reviewing}
                  onClick={() => submitReview('REJECTED')}
                >
                  <XCircle className="h-4 w-4" /> Tolak Lowongan
                </Button>
                <Button
                  type="button"
                  loading={reviewing}
                  onClick={() => submitReview('PUBLISHED')}
                >
                  <CheckCircle2 className="h-4 w-4" /> Setujui &amp; Publikasikan
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}
