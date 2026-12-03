'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  MapPin,
  Wallet,
} from 'lucide-react';
import { JobSeekerTopNavLayout } from '@/src/layouts/JobSeekerTopNavLayout';
import { Button } from '@/src/components/Button';
import { StatusBadge } from '@/src/components/StatusBadge';
import { Modal } from '@/src/components/Modal';
import { Textarea } from '@/src/components/Input';
import { useAuth } from '@/src/contexts/AuthContext';
import { api, getApiErrorMessage, getBackendOrigin } from '@/src/services/api';
import { Vacancy } from '@/src/types';
import { formatDateShort, formatEmploymentType, formatSalaryRange } from '@/src/utils/formatters';

export default function VacancyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [vacancy, setVacancy] = useState<Vacancy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/vacancies/${id}`);
      setVacancy(res.data.data.vacancy);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Lowongan tidak ditemukan.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => {
      void fetchDetail();
    }, 0);
    return () => clearTimeout(t);
  }, [id, fetchDetail]);

  const handleBookmark = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!vacancy) return;
    if (vacancy.isSaved) {
      await api.delete(`/vacancies/${vacancy.id}/bookmark`);
    } else {
      await api.post(`/vacancies/${vacancy.id}/bookmark`);
    }
    fetchDetail();
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacancy) return;
    setSubmitting(true);
    setApplyError(null);
    try {
      await api.post(`/vacancies/${vacancy.id}/applications`, { coverLetter });
      setModalOpen(false);
      await fetchDetail();
    } catch (err) {
      setApplyError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <JobSeekerTopNavLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Lowongan
        </Link>

        {loading ? (
          <div className="h-64 animate-pulse rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8" />
        ) : error || !vacancy ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-6 text-center">
            <p className="text-sm font-semibold text-[var(--color-danger)]">{error}</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={fetchDetail}>
              Coba Lagi
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      {vacancy.logo_path ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`${getBackendOrigin()}${vacancy.logo_path}`}
                          alt={vacancy.company_name || 'Logo'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Building2 className="h-7 w-7" />
                      )}
                    </div>
                    <div>
                      <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
                        {vacancy.title}
                      </h1>
                      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
                        <span>{vacancy.company_name}</span>
                        <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" />
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={vacancy.status} />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-[var(--radius-md)] bg-[var(--color-bg)] p-4 border border-[var(--color-border)] text-xs">
                  <div>
                    <p className="text-[var(--color-text-muted)]">Lokasi</p>
                    <p className="mt-1 font-semibold flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" /> {vacancy.location}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--color-text-muted)]">Tipe Kerja</p>
                    <p className="mt-1 font-semibold flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-[var(--color-primary)]" />{' '}
                      {formatEmploymentType(vacancy.employment_type)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--color-text-muted)]">Estimasi Gaji</p>
                    <p className="mt-1 font-semibold flex items-center gap-1 text-[var(--color-success)]">
                      <Wallet className="h-3.5 w-3.5" />{' '}
                      {formatSalaryRange(vacancy.salary_min, vacancy.salary_max)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--color-text-muted)]">Batas Lamaran</p>
                    <p className="mt-1 font-semibold flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-warning)]" />{' '}
                      {formatDateShort(vacancy.deadline_at)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                      Deskripsi Pekerjaan
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm text-[var(--color-text-secondary)] leading-relaxed">
                      {vacancy.description}
                    </p>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                      Persyaratan Kandidat
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm text-[var(--color-text-secondary)] leading-relaxed">
                      {vacancy.requirements}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-5">
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] space-y-3">
                {vacancy.hasApplied ? (
                  <div className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4 text-center">
                    <p className="text-sm font-bold text-[var(--color-success)]">
                      Anda Sudah Melamar
                    </p>
                    {vacancy.myApplicationStatus && (
                      <div className="mt-2">
                        <StatusBadge status={vacancy.myApplicationStatus} />
                      </div>
                    )}
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => {
                      if (!user) return router.push('/login');
                      setModalOpen(true);
                    }}
                    disabled={Boolean(user && user.role !== 'JOB_SEEKER')}
                  >
                    Lamar Lowongan Ini
                  </Button>
                )}

                {user?.role === 'JOB_SEEKER' && (
                  <Button variant="secondary" className="w-full" onClick={handleBookmark}>
                    <Bookmark className={`h-4 w-4 ${vacancy.isSaved ? 'fill-current text-[var(--color-primary)]' : ''}`} />
                    {vacancy.isSaved ? 'Tersimpan di Bookmark' : 'Simpan Lowongan'}
                  </Button>
                )}
              </div>

              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] space-y-3">
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                  Tentang Perusahaan
                </h3>
                <p className="text-sm font-semibold text-[var(--color-primary)]">
                  {vacancy.company_name}
                </p>
                {vacancy.industry && (
                  <p className="text-xs text-[var(--color-text-muted)]">Industri: {vacancy.industry}</p>
                )}
                {vacancy.company_description && (
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    {vacancy.company_description}
                  </p>
                )}
                {vacancy.website_url && (
                  <a
                    href={vacancy.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> Kunjungi Website
                  </a>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Lamar: ${vacancy?.title || ''}`}
        subtitle={vacancy?.company_name}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
          {applyError && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
              {applyError}
            </div>
          )}
          <Textarea
            label="Cover Letter / Pesan untuk Rekruter"
            rows={5}
            placeholder="Jelaskan pengalaman dan kesiapan Anda..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={submitting}>
              Kirim Lamaran
            </Button>
          </div>
        </form>
      </Modal>
    </JobSeekerTopNavLayout>
  );
}
