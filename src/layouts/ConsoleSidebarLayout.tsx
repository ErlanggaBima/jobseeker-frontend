'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Briefcase,
  Building2,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { StatusBadge } from '@/src/components/StatusBadge';

interface ConsoleSidebarLayoutProps {
  variant: 'merchant' | 'admin';
  onPrimaryAction?: () => void;
  primaryActionDisabled?: boolean;
  primaryActionTitle?: string;
  children: React.ReactNode;
}

export function ConsoleSidebarLayout({
  variant,
  onPrimaryAction,
  primaryActionDisabled = false,
  primaryActionTitle,
  children,
}: ConsoleSidebarLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, company, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = variant === 'admin';
  const sidebarBg = isAdmin ? 'bg-[var(--color-admin-sidebar)]' : 'bg-[var(--color-primary)]';
  const consoleSubtitle = isAdmin ? 'Enterprise Console' : 'Merchant Console';

  const menuItems = isAdmin
    ? [
        { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { label: 'Manajemen User', href: '/admin/users', icon: Users },
        { label: 'Manajemen Lowongan', href: '/admin/vacancies', icon: ClipboardCheck },
      ]
    : [
        { label: 'Dashboard', href: '/merchant', icon: LayoutDashboard },
        { label: 'Lowongan Saya', href: '/merchant/vacancies', icon: Briefcase },
        { label: 'Profil Perusahaan', href: '/merchant/profile', icon: Building2 },
      ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const primaryLabel = isAdmin ? '+ Tambah User' : '+ Tambah Lowongan';

  const SidebarContent = (
    <div className={`flex h-full w-64 flex-col justify-between p-5 text-white ${sidebarBg}`}>
      <div>
        <div className="flex items-center justify-between">
          <Link href={isAdmin ? '/admin' : '/merchant'} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-white/15 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-extrabold leading-none">CareerFlow</p>
              <p className="mt-1 text-[11px] font-medium text-blue-100">{consoleSubtitle}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="md:hidden rounded-lg p-1 text-blue-100 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Primary Sidebar Action */}
        <div className="mt-6">
          <button
            type="button"
            disabled={primaryActionDisabled}
            title={primaryActionTitle}
            onClick={() => {
              setMobileOpen(false);
              if (onPrimaryAction) {
                onPrimaryAction();
              } else {
                router.push(isAdmin ? '/admin/users?create=1' : '/merchant/vacancies?create=1');
              }
            }}
            className={`w-full flex items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              isAdmin
                ? 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] shadow-xs'
                : 'bg-white text-[var(--color-primary)] hover:bg-blue-50 shadow-xs'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>{primaryLabel.replace('+ ', '')}</span>
          </button>
          {!isAdmin && primaryActionDisabled && (
            <p className="mt-2 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] text-blue-50 leading-snug">
              Menunggu validasi Admin sebelum bisa menambah lowongan.
            </p>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="mt-6 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin' || item.href === '/merchant'
                ? pathname === item.href
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-[var(--radius-sm)] px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-white/20 text-white font-semibold'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/15 pt-4">
        <div className="mb-3 px-2">
          <p className="text-xs font-semibold text-white truncate">
            {isAdmin ? user?.name : company?.company_name || user?.name}
          </p>
          <p className="text-[11px] text-blue-200 truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3.5 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white transition cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>{isAdmin ? 'Logout' : 'Keluar'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--color-bg)]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block shrink-0">{SidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-900/50">
          <div className="relative z-10">{SidebarContent}</div>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[var(--color-text-secondary)]">
              {isAdmin ? 'CareerFlow Enterprise Governance' : 'CareerFlow Merchant Portal'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isAdmin && user?.merchant_status && (
              <StatusBadge status={user.merchant_status} />
            )}
            {isAdmin && <StatusBadge status="SUPER_ADMIN" />}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
