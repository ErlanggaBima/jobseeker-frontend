'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, MailCheck } from 'lucide-react';
import { AuthSplitLayout } from '@/src/layouts/AuthSplitLayout';
import { Input } from '@/src/components/Input';
import { Button } from '@/src/components/Button';
import { api, getApiErrorMessage } from '@/src/services/api';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get('token') || '';

  const [token, setToken] = useState(urlToken);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);

  const runVerify = async (tokenValue: string) => {
    setStatus('loading');
    setMessage('');
    try {
      const res = await api.post('/auth/verify-email', { token: tokenValue });
      setStatus('success');
      setMessage(res.data?.message || 'Email berhasil diverifikasi. Akun Anda sekarang aktif.');
    } catch (err) {
      setStatus('error');
      setMessage(getApiErrorMessage(err, 'Token verifikasi tidak valid atau kedaluwarsa.'));
    }
  };

  useEffect(() => {
    if (!urlToken) return;
    const timer = setTimeout(() => {
      void runVerify(urlToken);
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, [urlToken]);

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim()) {
      runVerify(token.trim());
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setResending(true);
    setResendMsg(null);
    try {
      const res = await api.post('/auth/resend-verification', { email: resendEmail });
      setResendMsg(res.data?.message || 'Permintaan kirim ulang verifikasi diproses.');
    } catch (err) {
      setResendMsg(getApiErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Verifikasi Email Akun"
      subtitle="Aktifkan akun CareerFlow Anda menggunakan token dari email verifikasi."
      leftTitle="Aktivasi Cepat & Aman"
      leftDescription="Kami memverifikasi setiap alamat email untuk menjaga kualitas komunitas pencari kerja dan rekruter."
      leftHighlights={[
        'Buka tautan verifikasi yang dikirim ke inbox email Anda',
        'Atau tempel kode token verifikasi secara manual di form kanan',
        'Setelah terverifikasi, Anda dapat langsung login ke CareerFlow',
      ]}
    >
      {status === 'success' && (
        <div className="mb-6 rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-success)]" />
            <div>
              <p className="text-sm font-bold text-[var(--color-success)]">Verifikasi Berhasil</p>
              <p className="mt-1 text-sm text-[var(--color-text-primary)]">{message}</p>
              <Link href="/login" className="mt-3 inline-block">
                <Button size="sm">Lanjut ke Halaman Login</Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3.5 text-sm text-[var(--color-danger)]">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleManualVerify} className="space-y-4">
        <Input
          label="Token Verifikasi Email"
          name="token"
          placeholder="Tempel token verifikasi dari email Anda"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
        />
        <Button type="submit" loading={status === 'loading'} className="w-full">
          <MailCheck className="h-4 w-4" /> Verifikasi Sekarang
        </Button>
      </form>

      <div className="mt-8 border-t border-[var(--color-border)] pt-6">
        <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
          Belum menerima email verifikasi?
        </h3>
        <form onSubmit={handleResend} className="mt-3 flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <Input
              type="email"
              placeholder="Masukkan email terdaftar Anda"
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" variant="secondary" loading={resending}>
            Kirim Ulang
          </Button>
        </form>
        {resendMsg && (
          <p className="mt-2 text-xs text-[var(--color-info)] font-medium">{resendMsg}</p>
        )}
      </div>
    </AuthSplitLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Memuat halaman verifikasi...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
