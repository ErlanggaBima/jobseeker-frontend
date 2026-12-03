'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, Edit3, Trash2, Users } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { StatusBadge } from '@/src/components/StatusBadge';
import { Button } from '@/src/components/Button';
import { Modal } from '@/src/components/Modal';
import { Input, Select, Textarea } from '@/src/components/Input';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { useAuth } from '@/src/contexts/AuthContext';
import { api, getApiErrorMessage } from '@/src/services/api';
import { EmploymentType, Vacancy, VacancyStatus } from '@/src/types';
import { formatDateShort, formatEmploymentType, formatSalaryRange } from '@/src/utils/formatters';

type TabFilter = '' | VacancyStatus;

function MerchantVacanciesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const isVerified = user?.merchant_status === 'VERIFIED';

  const [tab, setTab] = useState<TabFilter>('');
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | null>(null);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('FULL_TIME');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [deadlineAt, setDeadlineAt] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadVacancies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/merchant/vacancies', {
        params: { status: tab || undefined, limit: 30 },
      });
      setVacancies(res.data.data.items || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar lowongan.'));
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadVacancies();
    }, 0);
    return () => clearTimeout(t);
  }, [loadVacancies]);

  const openCreateModal = useCallback(() => {
    if (!isVerified) return;
    setEditingVacancy(null);
    setTitle('');
    setLocation('');
    setEmploymentType('FULL_TIME');
    setSalaryMin('');
    setSalaryMax('');
    setDeadlineAt('');
    setDescription('');
    setRequirements('');
    setFormError(null);
    setFormOpen(true);
  }, [isVerified]);

  useEffect(() => {
    if (searchParams.get('create') === '1' && isVerified) {
      const t = setTimeout(() => {
        openCreateModal();
      }, 0);
      return () => clearTimeout(t);
    }
  }, [searchParams, isVerified, openCreateModal]);

  const openEditModal = (v: Vacancy) => {
    setEditingVacancy(v);
    setTitle(v.title);
    setLocation(v.location);
    setEmploymentType(v.employment_type);
    setSalaryMin(v.salary_min ? String(v.salary_min) : '');
    setSalaryMax(v.salary_max ? String(v.salary_max) : '');
    setDeadlineAt(v.deadline_at ? v.deadline_at.slice(0, 10) : '');
    setDescription(v.description);
    setRequirements(v.requirements);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        title,
        location,
        employmentType,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        deadlineAt: deadlineAt ? `${deadlineAt} 23:59:59` : null,
        description,
        requirements,
      };
      if (editingVacancy) {
        await api.put(`/merchant/vacancies/${editingVacancy.id}`, payload);
      } else {
        await api.post('/merchant/vacancies', payload);
      }
      setFormOpen(false);
      await loadVacancies();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan lowongan.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus lowongan ini?')) return;
    try {
      await api.delete(`/merchant/vacancies/${id}`);
      await loadVacancies();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const historyColumns: TableColumn<Vacancy>[] = [
    {
      key: 'title',
      header: 'Judul Lowongan',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            Dibuat {formatDateShort(row.created_at)}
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
      key: 'note',
      header: 'Catatan Super Admin',
      render: (row) => (
        <span className="text-xs text-[var(--color-text-secondary)]">
          {row.review_note || '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link href={`/merchant/vacancies/${row.id}/applicants`}>
            <Button variant="secondary" size="sm">
              Pelamar ({row.applicantCount || 0})
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <RoleGuard roles={['MERCHANT']}>
      <ConsoleSidebarLayout
        variant="merchant"
        onPrimaryAction={openCreateModal}
        primaryActionDisabled={!isVerified}
      >
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
                Lowongan Saya &amp; Histori Approval
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Kelola lowongan perusahaan, perbaiki catatan penolakan, dan pantau jumlah pelamar.
              </p>
            </div>
            <Button disabled={!isVerified} onClick={openCreateModal}>
              + Tambah Lowongan
            </Button>
          </div>

          {/* Underline Tabs */}
          <div className="flex flex-wrap gap-6 border-b border-[var(--color-border)]">
            {[
              { key: '', label: 'Semua' },
              { key: 'PUBLISHED', label: 'Approved' },
              { key: 'PENDING_APPROVAL', label: 'Pending Review' },
              { key: 'REJECTED', label: 'Ditolak' },
            ].map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setTab(item.key as TabFilter)}
                  className={`relative pb-3 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-primary)] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]">
              {error}
            </div>
          )}

          {/* 3-Column Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ))}
            </div>
          ) : vacancies.length === 0 ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                Belum ada lowongan pada tab ini
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vacancies.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                        {v.title}
                      </h3>
                      <StatusBadge status={v.status} />
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {v.location} • {formatEmploymentType(v.employment_type)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--color-success)]">
                      {formatSalaryRange(v.salary_min, v.salary_max)}
                    </p>

                    {v.status === 'REJECTED' && v.review_note && (
                      <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--color-danger)]/25 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
                        <p className="font-bold flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" /> Alasan Penolakan:
                        </p>
                        <p className="mt-1">{v.review_note}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                    {v.status === 'REJECTED' ? (
                      <Button size="sm" onClick={() => openEditModal(v)}>
                        <Edit3 className="h-3.5 w-3.5" /> Perbaiki &amp; Ajukan Ulang
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => openEditModal(v)}>
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Link href={`/merchant/vacancies/${v.id}/applicants`}>
                          <Button variant="secondary" size="sm">
                            <Users className="h-3.5 w-3.5" /> {v.applicantCount || 0}
                          </Button>
                        </Link>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(v.id)}
                      className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger)] cursor-pointer"
                      title="Hapus lowongan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Histori Pengajuan Table */}
          <div className="space-y-3 pt-2">
            <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
              Histori &amp; Status Pengajuan ke Super Admin
            </h2>
            <DataTable
              columns={historyColumns}
              data={vacancies}
              rowKey={(r) => r.id}
              loading={loading}
              emptyTitle="Belum ada histori pengajuan"
            />
          </div>
        </div>

        {/* Create / Edit Vacancy Modal */}
        <Modal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={
            editingVacancy
              ? editingVacancy.status === 'REJECTED'
                ? 'Perbaiki & Ajukan Ulang Lowongan'
                : 'Edit Lowongan'
              : 'Tambah Lowongan Baru'
          }
          subtitle="Lowongan akan berstatus Pending Review sampai disetujui oleh Super Admin."
          maxWidth="max-w-2xl"
        >
          <form onSubmit={handleSave} className="space-y-4">
            {formError && (
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
                {formError}
              </div>
            )}
            <Input
              label="Judul Lowongan"
              placeholder="Contoh: Senior Backend Engineer (Node.js)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Lokasi Kerja"
                placeholder="Jakarta Selatan / Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <Select
                label="Tipe Pekerjaan"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
              >
                <option value="FULL_TIME">Full-Time</option>
                <option value="PART_TIME">Part-Time</option>
                <option value="CONTRACT">Kontrak</option>
                <option value="INTERNSHIP">Magang</option>
                <option value="REMOTE">Remote</option>
              </Select>
              <Input
                label="Gaji Minimal (IDR)"
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
              <Input
                label="Gaji Maksimal (IDR)"
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </div>
            <Input
              label="Batas Lamaran (Opsional)"
              type="date"
              value={deadlineAt}
              onChange={(e) => setDeadlineAt(e.target.value)}
            />
            <Textarea
              label="Deskripsi Pekerjaan"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <Textarea
              label="Persyaratan Kandidat"
              rows={4}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
                Batal
              </Button>
              <Button type="submit" loading={saving}>
                {editingVacancy?.status === 'REJECTED' ? 'Ajukan Ulang untuk Review' : 'Simpan Lowongan'}
              </Button>
            </div>
          </form>
        </Modal>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}

export default function MerchantVacanciesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Memuat halaman lowongan...</div>}>
      <MerchantVacanciesContent />
    </Suspense>
  );
}
