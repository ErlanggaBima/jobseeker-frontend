'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, FileText, Plus, Trash2, UploadCloud } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { JobSeekerTopNavLayout } from '@/src/layouts/JobSeekerTopNavLayout';
import { Input, Textarea } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { useAuth } from '@/src/contexts/AuthContext';
import { api, getApiErrorMessage } from '@/src/services/api';
import { SeekerProfile } from '@/src/types';

export default function SeekerProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [experiences, setExperiences] = useState<SeekerProfile['experiences']>([]);
  const [educations, setEducations] = useState<SeekerProfile['educations']>([]);
  const [cvOriginalName, setCvOriginalName] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/profiles/job-seeker');
      const { user: u, profile } = res.data.data;
      setName(u?.name || '');
      setHeadline(profile.headline || '');
      setPhone(profile.phone || '');
      setLocation(profile.location || '');
      setSummary(profile.summary || '');
      setSkillsText((profile.skills || []).join(', '));
      setExperiences(profile.experiences || []);
      setEducations(profile.educations || []);
      setCvOriginalName(profile.cvOriginalName || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat profil Job Seeker.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => clearTimeout(t);
  }, [loadProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await api.put('/profiles/job-seeker', {
        name,
        headline: headline || null,
        phone: phone || null,
        location: location || null,
        summary: summary || null,
        skills,
        experiences,
        educations,
      });

      if (res.data.data.user && user) {
        setUser({ ...user, name: res.data.data.user.name });
      }
      setSuccessMsg('Profil Job Seeker berhasil disimpan.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      formData.append('cv', file);
      const res = await api.post('/profiles/job-seeker/cv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCvOriginalName(res.data.data.profile.cvOriginalName);
      setSuccessMsg('CV PDF berhasil diunggah!');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengunggah CV. Pastikan format PDF <= 2 MB.'));
    } finally {
      setUploadingCv(false);
    }
  };

  const handleDownloadOwnCv = async () => {
    if (!user) return;
    try {
      const res = await api.get(`/files/cv/${user.id}`, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengunduh CV.'));
    }
  };

  return (
    <RoleGuard roles={['JOB_SEEKER']}>
      <JobSeekerTopNavLayout>
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
          <div>
            <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
              Profil &amp; CV Saya
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Lengkapi ringkasan karier, keahlian, dan unggah CV PDF untuk meningkatkan peluang dilirik perusahaan.
            </p>
          </div>

          {error && (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4 text-sm text-[var(--color-success)]">
              <CheckCircle2 className="h-4 w-4" /> {successMsg}
            </div>
          )}

          {loading ? (
            <div className="h-64 animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-[var(--color-border)]" />
          ) : (
            <>
              {/* CV Upload Card */}
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[var(--color-text-primary)]">
                        Curriculum Vitae (PDF)
                      </h2>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        Maksimal ukuran file 2 MB. Format wajib PDF.
                      </p>
                      {cvOriginalName && (
                        <button
                          type="button"
                          onClick={handleDownloadOwnCv}
                          className="mt-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                        >
                          File saat ini: {cvOriginalName} (Lihat PDF)
                        </button>
                      )}
                    </div>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]">
                    <UploadCloud className="h-4 w-4" />
                    <span>{uploadingCv ? 'Mengunggah...' : 'Unggah CV PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleCvUpload}
                      disabled={uploadingCv}
                    />
                  </label>
                </div>
              </div>

              {/* Profile Details Form */}
              <form
                onSubmit={handleSave}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Nama Lengkap"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <Input
                    label="Headline Profesional"
                    placeholder="Contoh: Backend Engineer Node.js"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                  <Input
                    label="Nomor Telepon / WhatsApp"
                    placeholder="0812..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Input
                    label="Domisili"
                    placeholder="Contoh: Jakarta Selatan"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <Textarea
                  label="Ringkasan Diri"
                  rows={4}
                  placeholder="Ceritakan pencapaian, minat karier, dan spesialisasi Anda..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />

                <Input
                  label="Keahlian / Skills (pisahkan dengan koma)"
                  placeholder="Node.js, React, MySQL, TypeScript"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                />

                {/* Experiences */}
                <div className="border-t border-[var(--color-border)] pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                      Pengalaman Kerja
                    </h3>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setExperiences([
                          ...experiences,
                          { company: '', role: '', startDate: '2024-01-01', endDate: null, description: '' },
                        ])
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Pengalaman
                    </Button>
                  </div>
                  {experiences.map((exp, idx) => (
                    <div
                      key={idx}
                      className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                          Pengalaman #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExperiences(experiences.filter((_, i) => i !== idx))}
                          className="text-xs text-[var(--color-danger)] flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Hapus
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          label="Perusahaan"
                          value={exp.company}
                          onChange={(e) => {
                            const copy = [...experiences];
                            copy[idx] = { ...exp, company: e.target.value };
                            setExperiences(copy);
                          }}
                          required
                        />
                        <Input
                          label="Jabatan / Role"
                          value={exp.role}
                          onChange={(e) => {
                            const copy = [...experiences];
                            copy[idx] = { ...exp, role: e.target.value };
                            setExperiences(copy);
                          }}
                          required
                        />
                        <Input
                          label="Tanggal Mulai"
                          type="date"
                          value={exp.startDate}
                          onChange={(e) => {
                            const copy = [...experiences];
                            copy[idx] = { ...exp, startDate: e.target.value };
                            setExperiences(copy);
                          }}
                          required
                        />
                        <Input
                          label="Tanggal Selesai (kosongkan jika masih aktif)"
                          type="date"
                          value={exp.endDate || ''}
                          onChange={(e) => {
                            const copy = [...experiences];
                            copy[idx] = { ...exp, endDate: e.target.value || null };
                            setExperiences(copy);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Educations */}
                <div className="border-t border-[var(--color-border)] pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                      Riwayat Pendidikan
                    </h3>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setEducations([
                          ...educations,
                          { institution: '', degree: 'S1', fieldOfStudy: '', startYear: 2020, endYear: 2024 },
                        ])
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Pendidikan
                    </Button>
                  </div>
                  {educations.map((edu, idx) => (
                    <div
                      key={idx}
                      className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                          Pendidikan #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEducations(educations.filter((_, i) => i !== idx))}
                          className="text-xs text-[var(--color-danger)] flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Hapus
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          label="Institusi"
                          value={edu.institution}
                          onChange={(e) => {
                            const copy = [...educations];
                            copy[idx] = { ...edu, institution: e.target.value };
                            setEducations(copy);
                          }}
                          required
                        />
                        <Input
                          label="Jenjang / Gelar"
                          value={edu.degree}
                          onChange={(e) => {
                            const copy = [...educations];
                            copy[idx] = { ...edu, degree: e.target.value };
                            setEducations(copy);
                          }}
                          required
                        />
                        <Input
                          label="Jurusan"
                          value={edu.fieldOfStudy || ''}
                          onChange={(e) => {
                            const copy = [...educations];
                            copy[idx] = { ...edu, fieldOfStudy: e.target.value };
                            setEducations(copy);
                          }}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            label="Tahun Masuk"
                            type="number"
                            value={edu.startYear}
                            onChange={(e) => {
                              const copy = [...educations];
                              copy[idx] = { ...edu, startYear: Number(e.target.value) };
                              setEducations(copy);
                            }}
                            required
                          />
                          <Input
                            label="Tahun Lulus"
                            type="number"
                            value={edu.endYear || ''}
                            onChange={(e) => {
                              const copy = [...educations];
                              copy[idx] = {
                                ...edu,
                                endYear: e.target.value ? Number(e.target.value) : null,
                              };
                              setEducations(copy);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-3">
                  <Button type="submit" loading={saving} size="lg">
                    Simpan Perubahan Profil
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </JobSeekerTopNavLayout>
    </RoleGuard>
  );
}
