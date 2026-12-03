'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Building2, CheckCircle2, UploadCloud } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { Input, Textarea } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { StatusBadge } from '@/src/components/StatusBadge';
import { useAuth } from '@/src/contexts/AuthContext';
import { api, getApiErrorMessage, getBackendOrigin } from '@/src/services/api';

export default function CompanyProfilePage() {
  const { user, refreshAuth } = useAuth();
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [verificationNote, setVerificationNote] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/profiles/company');
      const c = res.data.data.company;
      if (c) {
        setCompanyName(c.company_name || '');
        setIndustry(c.industry || '');
        setDescription(c.description || '');
        setAddress(c.address || '');
        setWebsiteUrl(c.website_url || '');
        setLogoPath(c.logo_path || null);
        setVerificationNote(c.verification_note || null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadCompany();
    }, 0);
    return () => clearTimeout(t);
  }, [loadCompany]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await api.put('/profiles/company', {
        companyName,
        industry: industry || null,
        description: description || null,
        address: address || null,
        websiteUrl: websiteUrl || '',
      });
      await refreshAuth();
      setSuccessMsg('Profil perusahaan berhasil disimpan.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const fd = new FormData();
      fd.append('logo', file);
      const res = await api.post('/profiles/company/logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLogoPath(res.data.data.company.logo_path);
      await refreshAuth();
      setSuccessMsg('Logo perusahaan berhasil diperbarui.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengunggah logo (PNG/JPG/WEBP <= 2MB).'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <RoleGuard roles={['MERCHANT']}>
      <ConsoleSidebarLayout
        variant="merchant"
        primaryActionDisabled={user?.merchant_status !== 'VERIFIED'}
      >
        <div className="max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
                Profil Perusahaan
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Informasi lengkap perusahaan membantu Super Admin memvalidasi akun Anda lebih cepat.
              </p>
            </div>
            {user?.merchant_status && <StatusBadge status={user.merchant_status} />}
          </div>

          {verificationNote && (
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs">
              <p className="font-bold text-[var(--color-text-primary)]">Catatan Validasi Admin:</p>
              <p className="mt-1 text-[var(--color-text-secondary)]">{verificationNote}</p>
            </div>
          )}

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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    {logoPath ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`${getBackendOrigin()}${logoPath}`}
                        alt={companyName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Building2 className="h-8 w-8" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
                      Logo Perusahaan
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Format PNG, JPG, atau WEBP (maks. 2 MB)
                    </p>
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]">
                  <UploadCloud className="h-4 w-4" />
                  <span>{uploading ? 'Mengunggah...' : 'Unggah Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                  />
                </label>
              </div>

              <form
                onSubmit={handleSave}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Nama Perusahaan"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                  <Input
                    label="Industri"
                    placeholder="Software & Technology"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  />
                </div>
                <Input
                  label="Website Resmi"
                  placeholder="https://perusahaan.id"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
                <Input
                  label="Alamat Kantor"
                  placeholder="Jl. Sudirman..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <Textarea
                  label="Tentang Perusahaan"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <div className="flex justify-end pt-2">
                  <Button type="submit" loading={saving}>
                    Simpan Profil Perusahaan
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}
