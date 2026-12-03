'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

interface AuthSplitLayoutProps {
  title: string;
  subtitle: string;
  leftTitle: string;
  leftDescription: string;
  leftHighlights: string[];
  leftFooterQuote?: { text: string; author: string };
  children: React.ReactNode;
}

export function AuthSplitLayout({
  title,
  subtitle,
  leftTitle,
  leftDescription,
  leftHighlights,
  leftFooterQuote,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      {/* White Topbar */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[var(--color-text-primary)] font-[var(--font-heading)]">
                CareerFlow
              </span>
              <span className="hidden sm:inline-block ml-2 rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                Anti-Scam
              </span>
            </div>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link
              href="/"
              className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition"
            >
              Cari Lowongan
            </Link>
            <Link
              href="/login"
              className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-3.5 py-2 text-white hover:bg-[var(--color-primary-hover)] transition"
            >
              Daftar
            </Link>
          </nav>
        </div>
      </header>

      {/* Split Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-modal)] md:grid-cols-12">
          {/* Left Gradient Panel */}
          <div
            className="md:col-span-5 flex flex-col justify-between p-8 text-white"
            style={{ background: 'var(--color-auth-gradient)' }}
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                <ShieldCheck className="h-4 w-4" /> Rekrutmen Terverifikasi
              </div>
              <h2 className="mt-6 text-2xl font-extrabold leading-snug text-white">
                {leftTitle}
              </h2>
              <p className="mt-3 text-sm text-blue-100 leading-relaxed">{leftDescription}</p>

              <ul className="mt-6 space-y-3">
                {leftHighlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-blue-50">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {leftFooterQuote && (
              <div className="mt-8 rounded-[var(--radius-md)] bg-white/10 p-4 backdrop-blur-xs border border-white/15">
                <p className="text-xs italic text-blue-50">&ldquo;{leftFooterQuote.text}&rdquo;</p>
                <p className="mt-2 text-xs font-semibold text-white">
                  — {leftFooterQuote.author}
                </p>
              </div>
            )}
          </div>

          {/* Right White Form Panel */}
          <div className="md:col-span-7 p-8 sm:p-10">
            <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
