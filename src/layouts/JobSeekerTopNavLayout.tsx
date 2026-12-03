'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { Button } from '@/src/components/Button';

export function JobSeekerTopNavLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', href: '/', match: (p: string) => p === '/' },
    {
      label: 'Cari Lowongan',
      href: '/#job-board',
      match: (p: string) => p.startsWith('/vacancies'),
    },
    ...(user?.role === 'JOB_SEEKER'
      ? [
          {
            label: 'Lamaran Saya',
            href: '/applications',
            match: (p: string) => p.startsWith('/applications'),
          },
          {
            label: 'Profil',
            href: '/profile',
            match: (p: string) => p.startsWith('/profile'),
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-portal)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[var(--color-text-primary)]">
                CareerFlow
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 h-16">
              {navItems.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative flex h-full items-center text-sm font-semibold transition ${
                      active
                        ? 'text-[var(--color-primary)]'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-primary)] rounded-t-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <UserCheck className="h-3.5 w-3.5" /> Terverifikasi
                </span>
                {user.role === 'MERCHANT' && (
                  <Link href="/merchant">
                    <Button variant="secondary" size="sm">
                      Merchant Console
                    </Button>
                  </Link>
                )}
                {user.role === 'SUPER_ADMIN' && (
                  <Link href="/admin">
                    <Button variant="secondary" size="sm">
                      Enterprise Console
                    </Button>
                  </Link>
                )}
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">{user.email}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} title="Keluar">
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="secondary" size="sm">
                    Masuk
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Daftar</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
