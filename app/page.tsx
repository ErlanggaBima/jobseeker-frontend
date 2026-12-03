'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { JobSeekerTopNavLayout } from '@/src/layouts/JobSeekerTopNavLayout';
import { KpiCard } from '@/src/components/KpiCard';
import { VacancyCard } from '@/src/components/VacancyCard';
import { Button } from '@/src/components/Button';
import { Modal } from '@/src/components/Modal';
import { Textarea } from '@/src/components/Input';
import { useAuth } from '@/src/contexts/AuthContext';
import { api, getApiErrorMessage } from '@/src/services/api';
import { Vacancy } from '@/src/types';

type FeedTab = 'all' | 'recommended' | 'highest_salary' | 'saved';

const POPULAR_CHIPS = [
  { label: 'Backend', keyword: 'Backend', type: '' },
  { label: 'Frontend', keyword: 'Frontend', type: '' },
  { label: 'Remote', keyword: '', type: 'REMOTE' },
  { label: 'Jakarta', keyword: '', location: 'Jakarta', type: '' },
  { label: 'Full-Time', keyword: '', type: 'FULL_TIME' },
];

export default function JobSeekerPortalPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [activeTab, setActiveTab] = useState<FeedTab>('all');

  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [latestVacancies, setLatestVacancies] = useState<Vacancy[]>([]);
  const [metrics, setMetrics] = useState({ submittedCount: 0, interviewCount: 0, offerCount: 0 });

  const [loadingFeed, setLoadingFeed] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [applyModalVacancy, setApplyModalVacancy] = useState<Vacancy | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    if (user?.role !== 'JOB_SEEKER') return;
    try {
      const res = await api.get('/applications/me');
      if (res.data?.data?.metrics) {
        setMetrics(res.data.data.metrics);
      }
    } catch {
      // Non-fatal
    }
  }, [user]);

  const fetchVacancies = useCallback(async () => {
    setLoadingFeed(true);
    setFeedError(null);
    try {
      if (activeTab === 'saved') {
        if (!user || user.role !== 'JOB_SEEKER') {
          setVacancies([]);
          setLoadingFeed(false);
          return;
        }
        const savedRes = await api.get('/vacancies/saved');
        setVacancies(savedRes.data.data.items || []);
      } else {
        const res = await api.get('/vacancies', {
          params: {
            keyword: keyword || undefined,
            location: location || undefined,
            employmentType: employmentType || undefined,
            tab: activeTab,
            limit: 9,
          },
        });
        setVacancies(res.data.data.items || []);
      }

      const latestRes = await api.get('/vacancies', { params: { tab: 'all', limit: 5 } });
      setLatestVacancies(latestRes.data.data.items || []);
    } catch (err) {
      setFeedError(getApiErrorMessage(err, 'Gagal memuat daftar lowongan.'));
    } finally {
      setLoadingFeed(false);
    }
  }, [activeTab, employmentType, keyword, location, user]);

  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => {
      void fetchVacancies();
      void fetchMetrics();
    }, 0);
    return () => clearTimeout(timer);
  }, [authLoading, fetchVacancies, fetchMetrics]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'saved') setActiveTab('all');
    fetchVacancies();
  };

  const handleChipClick = (chip: (typeof POPULAR_CHIPS)[number]) => {
    setKeyword(chip.keyword || '');
    setLocation(chip.location || '');
    setEmploymentType(chip.type || '');
    setActiveTab('all');
  };

  const handleToggleBookmark = async (vacancy: Vacancy) => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'JOB_SEEKER') return;

    try {
      if (vacancy.isSaved) {
        await api.delete(`/vacancies/${vacancy.id}/bookmark`);
      } else {
        await api.post(`/vacancies/${vacancy.id}/bookmark`);
      }
      await fetchVacancies();
    } catch (err) {
      setToast(getApiErrorMessage(err));
    }
  };

  const handleOpenQuickApply = (vacancy: Vacancy) => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'JOB_SEEKER') {
      setToast('Hanya akun Job Seeker yang dapat melamar lowongan.');
      return;
    }
    setApplyError(null);
    setCoverLetter('');
    setApplyModalVacancy(vacancy);
  };

  const submitQuickApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyModalVacancy) return;
    setApplying(true);
    setApplyError(null);
    try {
      await api.post(`/vacancies/${applyModalVacancy.id}/applications`, { coverLetter });
      setApplyModalVacancy(null);
      setToast(`Lamaran ke "${applyModalVacancy.title}" berhasil dikirim!`);
      await Promise.all([fetchVacancies(), fetchMetrics()]);
    } catch (err) {
      setApplyError(getApiErrorMessage(err, 'Gagal mengirim lamaran.'));
    } finally {
      setApplying(false);
    }
  };

  return (
    <JobSeekerTopNavLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {toast && (
          <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4" /> {toast}
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Hero & Integrated Search Bar */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
              <Sparkles className="h-3.5 w-3.5" /> 100% Lowongan Perusahaan Tervalidasi
            </span>
            <h1 className="mt-3 text-3xl sm:text-[var(--text-hero)] font-extrabold tracking-[-0.02em] text-[var(--color-text-primary)] leading-tight">
              Temukan Karier Impian Bebas Penipuan di CareerFlow
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--color-text-secondary)]">
              Setiap lowongan melewati moderasi ketat Super Admin dan verifikasi legalitas perusahaan.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-6 grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 md:grid-cols-12"
          >
            <div className="md:col-span-5 flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-surface)] px-3 py-2 border border-[var(--color-border)]">
              <Search className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" />
              <input
                type="text"
                placeholder="Posisi, keahlian, atau nama perusahaan..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <div className="md:col-span-3 flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-surface)] px-3 py-2 border border-[var(--color-border)]">
              <MapPin className="h-4 w-4 text-[var(--color-text-muted)] shrink-0" />
              <input
                type="text"
                placeholder="Lokasi (contoh: Jakarta)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="h-full w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm focus:outline-none"
              >
                <option value="">Semua Tipe</option>
                <option value="FULL_TIME">Full-Time</option>
                <option value="PART_TIME">Part-Time</option>
                <option value="CONTRACT">Kontrak</option>
                <option value="INTERNSHIP">Magang</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full h-full">
                Cari Lowongan
              </Button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--color-text-muted)]">Populer:</span>
            {POPULAR_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="rounded-[var(--radius-sm)] bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)] hover:bg-blue-100 transition cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
            {(keyword || location || employmentType) && (
              <button
                type="button"
                onClick={() => {
                  setKeyword('');
                  setLocation('');
                  setEmploymentType('');
                }}
                className="text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-danger)] underline ml-2 cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        </section>

        {/* 3 KPI Cards (For Logged-in Job Seeker) */}
        {user?.role === 'JOB_SEEKER' && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiCard
              title="Lamaran Terkirim"
              value={metrics.submittedCount}
              subtitle="Total lamaran aktif Anda"
              icon={<Send className="h-5 w-5" />}
              accentColor="blue"
            />
            <KpiCard
              title="Panggilan Wawancara"
              value={metrics.interviewCount}
              subtitle="Tahap interview terjadwal"
              icon={<CalendarClock className="h-5 w-5" />}
              accentColor="amber"
            />
            <KpiCard
              title="Tawaran Kerja"
              value={metrics.offerCount}
              subtitle="Lamaran berstatus diterima"
              icon={<Award className="h-5 w-5" />}
              accentColor="green"
            />
          </section>
        )}

        {/* Rekomendasi Lowongan (3-Column Grid + Filter Tabs) */}
        <section id="job-board" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
              Rekomendasi Lowongan
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'Semua' },
                { key: 'recommended', label: 'Sesuai Minat' },
                { key: 'highest_salary', label: 'Gaji Tertinggi' },
                ...(user?.role === 'JOB_SEEKER' ? [{ key: 'saved', label: 'Tersimpan' }] : []),
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key as FeedTab)}
                  className={`rounded-[var(--radius-pill)] px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeTab === t.key
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:border-[var(--color-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {feedError ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-6 text-center">
              <p className="text-sm font-semibold text-[var(--color-danger)]">{feedError}</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={fetchVacancies}>
                Muat Ulang
              </Button>
            </div>
          ) : loadingFeed ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-48 animate-pulse rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                />
              ))}
            </div>
          ) : vacancies.length === 0 ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                Belum ada lowongan yang sesuai filter Anda
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Coba ubah kata kunci, lokasi, atau tab filter untuk melihat lowongan lainnya.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vacancies.map((v) => (
                <VacancyCard
                  key={v.id}
                  vacancy={v}
                  onQuickApply={handleOpenQuickApply}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}
            </div>
          )}
        </section>

        {/* Lowongan Terbaru (Horizontal List) */}
        <section className="space-y-4">
          <h2 className="text-[var(--text-h2)] font-bold text-[var(--color-text-primary)]">
            Lowongan Terbaru
          </h2>
          <div className="space-y-3">
            {latestVacancies.map((v) => (
              <VacancyCard
                key={`latest-${v.id}`}
                vacancy={v}
                variant="horizontal"
                onQuickApply={handleOpenQuickApply}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Quick Apply Modal */}
      <Modal
        open={Boolean(applyModalVacancy)}
        onClose={() => setApplyModalVacancy(null)}
        title={`Lamar: ${applyModalVacancy?.title || ''}`}
        subtitle={applyModalVacancy?.company_name}
      >
        <form onSubmit={submitQuickApply} className="space-y-4">
          {applyError && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
              {applyError}
            </div>
          )}
          <Textarea
            label="Surat Pengantar / Cover Letter (Opsional)"
            rows={4}
            placeholder="Ceritakan secara singkat keahlian dan pengalaman relevan Anda..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setApplyModalVacancy(null)}
            >
              Batal
            </Button>
            <Button type="submit" loading={applying}>
              Kirim Lamaran
            </Button>
          </div>
        </form>
      </Modal>
    </JobSeekerTopNavLayout>
  );
}
