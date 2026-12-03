'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { AuthSplitLayout } from '@/src/layouts/AuthSplitLayout';
import { Input } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { useAuth } from '@/src/contexts/AuthContext';
import { getApiErrorMessage } from '@/src/services/api';
import { getHomePathForRole } from '@/src/routes/ProtectedRoute';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(getHomePathForRole(user.role));
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password);
      router.push(getHomePathForRole(loggedIn.role));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Email atau password tidak valid.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Masuk ke CareerFlow"
      subtitle="Akses portal lowongan terverifikasi, kelola lamaran, atau pantau rekrutmen perusahaan Anda."
      leftTitle="Rekrutmen Aman Tanpa Lowongan Palsu"
      leftDescription="Setiap perusahaan melalui proses validasi resmi dan setiap lowongan dimoderasi sebelum tayang."
      leftHighlights={[
        'Validasi legalitas perusahaan oleh Super Admin',
        'Moderasi lowongan ketat untuk mencegah penipuan kerja',
        'Pantau status lamaran secara transparan dan real-time',
      ]}
      leftFooterQuote={{
        text: 'CareerFlow membantu tim HR kami menemukan kandidat terverifikasi dengan proses yang jauh lebih aman dan terstruktur.',
        author: 'Rina Kusuma, Head of Talent PT Teknologi Nusantara',
      }}
    >
      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3.5 text-sm text-[var(--color-danger)]">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Gagal Masuk</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          name="email"
          placeholder="nama@perusahaan.id"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Masukkan password Anda"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="flex items-center justify-between text-xs">
          <Link
            href="/verify-email"
            className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
          >
            Belum verifikasi email?
          </Link>
          <Link
            href="/forgot-password"
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            Lupa Password?
          </Link>
        </div>

        <Button type="submit" loading={submitting} className="w-full" size="lg">
          Masuk Sekarang
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Belum memiliki akun?{' '}
        <Link href="/register" className="font-semibold text-[var(--color-primary)] hover:underline">
          Daftar Akun Baru
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
