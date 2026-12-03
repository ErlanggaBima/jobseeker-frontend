'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Edit3, Search, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { RoleGuard } from '@/src/routes/RoleGuard';
import { ConsoleSidebarLayout } from '@/src/layouts/ConsoleSidebarLayout';
import { DataTable, TableColumn } from '@/src/components/DataTable';
import { StatusBadge } from '@/src/components/StatusBadge';
import { Button } from '@/src/components/Button';
import { Input, Select, Textarea } from '@/src/components/Input';
import { Drawer } from '@/src/components/Drawer';
import { Modal } from '@/src/components/Modal';
import { api, getApiErrorMessage } from '@/src/services/api';
import { MerchantStatus, Pagination, User, UserRole } from '@/src/types';

function AdminUsersContent() {
  const searchParams = useSearchParams();
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [roleFilter, setRoleFilter] = useState('');
  const [merchantFilter, setMerchantFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Slide-over Drawer state (Edit User + Validate Merchant)
  const [drawerUser, setDrawerUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('JOB_SEEKER');
  const [editActive, setEditActive] = useState(true);
  const [verificationNote, setVerificationNote] = useState('');
  const [savingDrawer, setSavingDrawer] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Create User Modal (+ Tambah User)
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('JOB_SEEKER');
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newMerchantStatus, setNewMerchantStatus] = useState<Exclude<MerchantStatus, null>>('VERIFIED');
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadUsers = useCallback(
    async (pageNum = 1) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/admin/users', {
          params: {
            page: pageNum,
            limit: 10,
            role: roleFilter || undefined,
            merchantStatus: merchantFilter || undefined,
            search: search || undefined,
          },
        });
        setUsers(res.data.data.items || []);
        setPagination(res.data.data.pagination);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Gagal memuat daftar pengguna.'));
      } finally {
        setLoading(false);
      }
    },
    [merchantFilter, roleFilter, search]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void loadUsers(1);
    }, 0);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const openCreateModal = useCallback(() => {
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewRole('JOB_SEEKER');
    setNewCompanyName('');
    setNewMerchantStatus('VERIFIED');
    setModalError(null);
    setCreateOpen(true);
  }, []);

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      const t = setTimeout(() => {
        openCreateModal();
      }, 0);
      return () => clearTimeout(t);
    }
  }, [searchParams, openCreateModal]);

  const openEditDrawer = (u: User) => {
    setDrawerUser(u);
    setEditName(u.name);
    setEditRole(u.role);
    setEditActive(Boolean(u.is_active));
    setVerificationNote(u.verification_note || '');
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerUser) return;
    setSavingDrawer(true);
    try {
      await api.patch(`/admin/users/${drawerUser.id}`, {
        name: editName,
        role: editRole,
        isActive: editActive,
      });
      setDrawerUser(null);
      await loadUsers(pagination.page);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSavingDrawer(false);
    }
  };

  const handleValidateMerchant = async (status: 'VERIFIED' | 'REJECTED') => {
    if (!drawerUser) return;
    setSavingDrawer(true);
    try {
      await api.patch(`/admin/merchants/${drawerUser.id}/validation`, {
        status,
        verificationNote,
      });
      setDrawerUser(null);
      await loadUsers(pagination.page);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSavingDrawer(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`);
      setDeleteTarget(null);
      await loadUsers(pagination.page);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setModalError(null);
    try {
      await api.post('/admin/users', {
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
        ...(newRole === 'MERCHANT'
          ? { companyName: newCompanyName || newName, merchantStatus: newMerchantStatus }
          : {}),
      });
      setCreateOpen(false);
      await loadUsers(1);
    } catch (err) {
      setModalError(getApiErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const columns: TableColumn<User>[] = [
    {
      key: 'user',
      header: 'Pengguna',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--color-text-primary)]">{row.name}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{row.email}</p>
          {row.company_name && (
            <p className="text-xs font-medium text-[var(--color-primary)]">{row.company_name}</p>
          )}
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <StatusBadge status={row.role} />,
    },
    {
      key: 'merchantStatus',
      header: 'Validasi Merchant',
      render: (row) =>
        row.role === 'MERCHANT' && row.merchant_status ? (
          <StatusBadge status={row.merchant_status} />
        ) : (
          <span className="text-xs text-[var(--color-text-muted)]">-</span>
        ),
    },
    {
      key: 'active',
      header: 'Status Akun',
      render: (row) => <StatusBadge status={row.is_active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => openEditDrawer(row)}>
            <Edit3 className="h-3.5 w-3.5" /> Kelola
          </Button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-[var(--radius-sm)] p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger)] transition cursor-pointer"
            title="Hapus Akun User"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <RoleGuard roles={['SUPER_ADMIN']}>
      <ConsoleSidebarLayout variant="admin" onPrimaryAction={openCreateModal}>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-[var(--text-h1)] font-bold text-[var(--color-text-primary)]">
                Manajemen User &amp; Validasi Perusahaan
              </h1>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Kelola seluruh akun, ubah status aktif, dan verifikasi akun Merchant sebelum memposting lowongan.
              </p>
            </div>
            <Button onClick={openCreateModal}>+ Tambah User</Button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:grid-cols-12">
            <div className="sm:col-span-5 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2">
              <Search className="h-4 w-4 text-[var(--color-text-muted)]" />
              <input
                type="text"
                placeholder="Cari nama, email, atau perusahaan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="">Semua Role</option>
                <option value="JOB_SEEKER">Job Seeker</option>
                <option value="MERCHANT">Merchant</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </Select>
            </div>
            <div className="sm:col-span-4">
              <Select value={merchantFilter} onChange={(e) => setMerchantFilter(e.target.value)}>
                <option value="">Semua Status Merchant</option>
                <option value="PENDING_VERIFICATION">Menunggu Validasi</option>
                <option value="VERIFIED">Terverifikasi</option>
                <option value="REJECTED">Ditolak</option>
              </Select>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={users}
            rowKey={(r) => r.id}
            loading={loading}
            error={error}
            onRetry={() => loadUsers(pagination.page)}
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(p) => loadUsers(p)}
          />
        </div>

        {/* Slide-over Drawer: Edit Data Pengguna & Validasi Merchant */}
        <Drawer
          open={Boolean(drawerUser)}
          onClose={() => setDrawerUser(null)}
          title="Edit Data Pengguna"
          subtitle={drawerUser?.email}
        >
          {drawerUser && (
            <div className="space-y-6">
              <form onSubmit={handleSaveUser} className="space-y-4">
                <Input
                  label="Nama Lengkap"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />

                <Select
                  label="Role Akun"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                >
                  <option value="JOB_SEEKER">JOB_SEEKER</option>
                  <option value="MERCHANT">MERCHANT</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </Select>

                {/* Green Toggle Switch */}
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] p-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                      Status Akun Aktif
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Nonaktifkan untuk memblokir login pengguna ini
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={editActive}
                    onClick={() => setEditActive(!editActive)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      editActive ? 'bg-[var(--color-success)]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        editActive ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <Button type="submit" loading={savingDrawer} className="w-full">
                  Simpan Perubahan User
                </Button>
              </form>

              {drawerUser.role === 'MERCHANT' && (
                <div className="border-t border-[var(--color-border)] pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[var(--color-text-primary)] flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" /> Validasi Perusahaan
                    </h4>
                    {drawerUser.merchant_status && (
                      <StatusBadge status={drawerUser.merchant_status} />
                    )}
                  </div>
                  {drawerUser.company_name && (
                    <div className="rounded-[var(--radius-sm)] bg-[var(--color-bg)] p-3 text-xs space-y-1">
                      <p className="font-bold text-[var(--color-text-primary)]">
                        {drawerUser.company_name}
                      </p>
                      <p className="text-[var(--color-text-secondary)]">
                        Industri: {drawerUser.industry || '-'}
                      </p>
                      <p className="text-[var(--color-text-secondary)]">
                        Website: {drawerUser.website_url || '-'}
                      </p>
                    </div>
                  )}

                  <Textarea
                    label="Catatan Validasi Admin"
                    rows={3}
                    placeholder="Contoh: NIB & domain website resmi telah terverifikasi."
                    value={verificationNote}
                    onChange={(e) => setVerificationNote(e.target.value)}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      loading={savingDrawer}
                      onClick={() => handleValidateMerchant('VERIFIED')}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Setujui (Verify)
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      loading={savingDrawer}
                      onClick={() => handleValidateMerchant('REJECTED')}
                    >
                      <XCircle className="h-4 w-4" /> Tolak
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </Drawer>

        {/* Modal Konfirmasi Hapus Akun */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Hapus Akun User?"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--color-danger)]" />
              <p className="text-xs text-[var(--color-text-primary)] leading-relaxed">
                Akun <strong>{deleteTarget?.name}</strong> ({deleteTarget?.email}) akan di-soft-delete dan seluruh sesi aktifnya akan dicabut.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Batal
              </Button>
              <Button variant="danger" loading={deleting} onClick={handleDeleteConfirm}>
                Ya, Hapus Akun
              </Button>
            </div>
          </div>
        </Modal>

        {/* Modal Tambah User */}
        <Modal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          title="Tambah User Baru"
          subtitle="Akun yang dibuat Admin langsung terverifikasi email."
        >
          <form onSubmit={handleCreateUser} className="space-y-4">
            {modalError && (
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]">
                {modalError}
              </div>
            )}
            <Input
              label="Nama Lengkap"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <Input
              label="Email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
            />
            <Input
              label="Password Awal"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Select
              label="Role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
            >
              <option value="JOB_SEEKER">JOB_SEEKER</option>
              <option value="MERCHANT">MERCHANT</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </Select>
            {newRole === 'MERCHANT' && (
              <>
                <Input
                  label="Nama Perusahaan"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  required
                />
                <Select
                  label="Status Validasi Awal"
                  value={newMerchantStatus}
                  onChange={(e) =>
                    setNewMerchantStatus(e.target.value as Exclude<MerchantStatus, null>)
                  }
                >
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
                </Select>
              </>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Batal
              </Button>
              <Button type="submit" loading={creating}>
                Buat Akun User
              </Button>
            </div>
          </form>
        </Modal>
      </ConsoleSidebarLayout>
    </RoleGuard>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Memuat manajemen user...</div>}>
      <AdminUsersContent />
    </Suspense>
  );
}
