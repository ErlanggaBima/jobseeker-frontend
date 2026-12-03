'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthSplitLayout } from '@/src/layouts/AuthSplitLayout';
import { Input } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { PasswordStrengthBar } from '@/src/components/PasswordStrengthBar';
import { api, getApiErrorMessage } from '@/src/services/api';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.post('/password-resets/confirm', { token, newPassword });
      setDoneMsg(res.data?.message || 'Password berhasil diperbarui.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memperbarui password. Token mungkin kedaluwarsa.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Atur Ulang Password"
      subtitle="Masukkan token pemulihan dan password baru akun CareerFlow Anda."
      leftTitle="Keamanan Akun Prioritas Kami"
      leftDescription="Token reset hanya berlaku satu kali dan seluruh sesi aktif sebelumnya akan dicabut otomatis setelah password diganti."
      leftHighlights={[
        'Gunakan kombinasi minimal 8 karakter, huruf kapital, dan angka',
        'Token dikirim via request body terenkripsi TLS',
        'Setelah berhasil, login kembali menggunakan password baru Anda',
      ]}
    >
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3.5 text-xs text-[var(--color-danger)]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {doneMsg ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-success)]" />
            <div>
              <p className="text-sm font-bold text-[var(--color-success)]">Password Diperbarui</p>
              <p className="mt-1 text-sm text-[var(--color-text-primary)]">{doneMsg}</p>
              <Link href="/login" className="mt-4 inline-block">
                <Button size="sm">Masuk Sekarang</Button>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Token Reset Password"
            name="token"
            placeholder="Tempel token dari email reset"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
          <div>
            <Input
              label="Password Baru"
              type="password"
              name="newPassword"
              placeholder="Minimal 8 karakter, huruf kapital & angka"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <PasswordStrengthBar password={newPassword} />
          </div>
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Simpan Password Baru
          </Button>
        </form>
      )}
    </AuthSplitLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Memuat form reset password...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
