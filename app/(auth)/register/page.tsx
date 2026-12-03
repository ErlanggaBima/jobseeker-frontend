'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Building2, User } from 'lucide-react';
import { AuthSplitLayout } from '@/src/layouts/AuthSplitLayout';
import { Input } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { PasswordStrengthBar } from '@/src/components/PasswordStrengthBar';
import { api, getApiErrorMessage } from '@/src/services/api';

export default function RegisterPage() {
  const [role, setRole] = useState<'JOB_SEEKER' | 'MERCHANT'>('JOB_SEEKER');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        role,
        ...(role === 'MERCHANT' ? { companyName } : {}),
      });
      setSuccessMsg(
        res.data?.message ||
          'Registrasi berhasil! Silakan periksa email Anda untuk mengklik tautan verifikasi.'
      );
      setPassword('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registrasi gagal. Periksa kembali isian Anda.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Buat Akun CareerFlow"
      subtitle="Pilih peran Anda untuk memulai pencarian kerja terpercaya atau merekrut talenta terbaik."
      leftTitle="Mulai Karier atau Rekrutmen yang Terlindungi"
      leftDescription="Pencari kerja langsung aktif setelah verifikasi email; akun Perusahaan divalidasi oleh Super Admin demi ekosistem anti-scam."
      leftHighlights={[
        'Pencari Kerja: langsung aktif penuh setelah klik tautan verifikasi email',
        'Perusahaan (Merchant): login untuk lengkapi profil sambil menunggu validasi Admin',
        'Pengisian profil & CV bersifat opsional saat aktivasi pertama',
      ]}
    >
      {/* Segmented Role Toggle */}
      <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-[var(--radius-sm)] bg-slate-100 p-1 border border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => setRole('JOB_SEEKER')}
          className={`flex items-center justify-center gap-2 rounded-[6px] py-2 text-sm font-semibold transition cursor-pointer ${
            role === 'JOB_SEEKER'
              ? 'bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <User className="h-4 w-4" /> Pencari Kerja
        </button>
        <button
          type="button"
          onClick={() => setRole('MERCHANT')}
          className={`flex items-center justify-center gap-2 rounded-[6px] py-2 text-sm font-semibold transition cursor-pointer ${
            role === 'MERCHANT'
              ? 'bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Building2 className="h-4 w-4" /> Perusahaan
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3.5 text-xs text-[var(--color-danger)]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--color-success)]" />
            <div>
              <h3 className="text-sm font-bold text-[var(--color-success)]">
                Pendaftaran Berhasil!
              </h3>
              <p className="mt-1 text-sm text-[var(--color-text-primary)]">{successMsg}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/verify-email">
                  <Button size="sm">Masukkan Token Verifikasi</Button>
                </Link>
                <Link href="/login">
                  <Button variant="secondary" size="sm">
                    Ke Halaman Login
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={role === 'MERCHANT' ? 'Nama Lengkap PIC / HRD' : 'Nama Lengkap'}
            name="name"
            placeholder="Contoh: Budi Santoso"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {role === 'MERCHANT' && (
            <Input
              label="Nama Perusahaan"
              name="companyName"
              placeholder="Contoh: PT Teknologi Nusantara"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          )}

          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="nama@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div>
            <Input
              label="Password"
              type="password"
              name="password"
              placeholder="Minimal 8 karakter, huruf kapital & angka"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <PasswordStrengthBar password={password} />
          </div>

          <Button type="submit" loading={submitting} className="w-full" size="lg">
            {role === 'MERCHANT' ? 'Daftar Sebagai Perusahaan' : 'Daftar Sebagai Pencari Kerja'}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
          Masuk di sini
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
