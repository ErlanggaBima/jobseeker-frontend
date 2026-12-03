'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Download } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { StatusBadge } from '@/src/components/StatusBadge';
import { Button } from '@/src/components/Button';
import { Modal } from '@/src/components/Modal';
import { Select, Textarea } from '@/src/components/Input';
import { api, getApiErrorMessage } from '@/src/services/api';
import { ApplicationItem, ApplicationStatus } from '@/src/types';
import { formatDateShort } from '@/src/utils/formatters';

export default function MerchantApplicantsPage() {
  const { id } = useParams<{ id: string }>();
  const [vacancyTitle, setVacancyTitle] = useState('');
  const [applicants, setApplicants] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>('REVIEWED');
  const [merchantNote, setMerchantNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/merchant/vacancies/${id}/applications`);
      setVacancyTitle(res.data.data.vacancy?.title || '');
      setApplicants(res.data.data.applicants || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar pelamar.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => {
      void loadApplicants();
    }, 0);
    return () => clearTimeout(t);
  }, [id, loadApplicants]);

  const handleDownloadCv = async (seekerId?: number) => {
    if (!seekerId) return;
    try {
      const res = await api.get(`/files/cv/${seekerId}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuka CV pelamar.'));
    }
  };

  const openUpdateModal = (app: ApplicationItem) => {
    setSelectedApp(app);
    setNextStatus(app.status);
    setMerchantNote(app.merchant_note || '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setUpdating(true);
    try {
      await api.patch(`/merchant/applications/${selectedApp.id}/status`, {
        status: nextStatus,
        merchantNote,
      });
      setSelectedApp(null);
      await loadApplicants();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const columns: TableColumn<ApplicationItem>[] = [
    {
      key: 'candidate',
      header: 'Kandidat',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.seeker_name}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {row.seeker_email} {row.headline ? `• ${row.headline}` : ''}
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
      key: 'cv',
      header: 'CV PDF',
      render: (row) =>
        row.cv_file_path ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleDownloadCv(row.job_seeker_id)}
          >
            <Download className="h-3.5 w-3.5" /> Unduh CV
          </Button>
        ) : (
          <span className="text-xs text-[var(--color-text-muted)]">Belum unggah CV</span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Aksi',
      render: (row) => (
        <Button size="sm" onClick={() => openUpdateModal(row)}>
          Proses Kandidat
        </Button>
      ),
    },
  ];

  return (
    <RoleGuard roles={['MERCHANT']}>
      <ConsoleSidebarLayout variant="merchant">
        <div className="space-y-6">
          <Link
            href="/merchant/vacancies"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Lowongan Saya
          </Link>

          <div>
            <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
              Pelamar: {vacancyTitle || 'Memuat...'}
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Tinjau CV kandidat, cover letter, dan perbarui tahapan rekrutmen.
            </p>
          </div>

          <DataTable
            columns={columns}
            data={applicants}
            rowKey={(r) => r.id}
            loading={loading}
            error={error}
            onRetry={loadApplicants}
            emptyTitle="Belum ada pelamar masuk"
            emptyDescription="Kandidat yang melamar ke lowongan ini akan muncul di sini."
          />
        </div>

        <Modal
          open={Boolean(selectedApp)}
          onClose={() => setSelectedApp(null)}
          title={`Update Lamaran: ${selectedApp?.seeker_name || ''}`}
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            {selectedApp?.cover_letter && (
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs">
                <p className="font-bold text-[var(--color-text-primary)]">Cover Letter:</p>
                <p className="mt-1 whitespace-pre-line text-[var(--color-text-secondary)]">
                  {selectedApp.cover_letter}
                </p>
              </div>
            )}
            <Select
              label="Status Lamaran"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as ApplicationStatus)}
            >
              <option value="PENDING">Pending</option>
              <option value="REVIEWED">Direview (Reviewed)</option>
              <option value="INTERVIEW">Panggilan Wawancara (Interview)</option>
              <option value="ACCEPTED">Diterima (Accepted)</option>
              <option value="REJECTED">Ditolak (Rejected)</option>
            </Select>
            <Textarea
              label="Catatan Rekruter untuk Kandidat"
              rows={3}
              placeholder="Contoh: Jadwal wawancara teknis pada hari Kamis pukul 10:00 WIB."
              value={merchantNote}
              onChange={(e) => setMerchantNote(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedApp(null)}>
                Batal
              </Button>
              <Button type="submit" loading={updating}>
                Simpan Status
              </Button>
            </div>
          </form>
        </Modal>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}
