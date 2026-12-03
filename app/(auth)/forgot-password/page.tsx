'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { AuthSplitLayout } from '@/src/layouts/AuthSplitLayout';
import { Input } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { api, getApiErrorMessage } from '@/src/services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.post('/password-resets', { email });
      setSubmittedMsg(
        res.data?.message ||
          'Jika email terdaftar di sistem kami, instruksi reset password telah dikirimkan.'
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Lupa Password"
      subtitle="Masukkan alamat email akun Anda untuk menerima tautan pemulihan kata sandi."
      leftTitle="3 Langkah Pemulihan Akun"
      leftDescription="Proses pemulihan terenkripsi dengan token sekali pakai yang berlaku singkat (45 menit)."
      leftHighlights={[
        'Masukkan email akun CareerFlow Anda pada form di samping',
        'Buka tautan atau salin token reset password dari kotak masuk email',
        'Buat password baru yang kuat dan masuk kembali dengan aman',
      ]}
    >
      {error && (
        <div className="mb-4 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
          {error}
        </div>
      )}

      {submittedMsg ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-info)]/30 bg-[var(--color-info-bg)] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-info)]" />
            <div>
              <p className="text-sm font-bold text-[var(--color-text-primary)]">
                Permintaan Diproses
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{submittedMsg}</p>
              <div className="mt-4 flex gap-2">
                <Link href="/reset-password">
                  <Button size="sm">Sudah Punya Token Reset?</Button>
                </Link>
                <Link href="/login">
                  <Button variant="secondary" size="sm">
                    Kembali ke Login
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Terdaftar"
            type="email"
            name="email"
            placeholder="nama@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            <KeyRound className="h-4 w-4" /> Kirim Instruksi Reset Password
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Ingat password Anda?{' '}
        <Link href="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
          Kembali ke Login
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
