'use client';

import React from 'react';
import { ProtectedRoute } from './ProtectedRoute';
import { UserRole } from '@/src/types';

export function RoleGuard({
  roles,
  children,
}: {
  roles: UserRole[];
  children: React.ReactNode;
}) {
  return <ProtectedRoute allowedRoles={roles}>{children}</ProtectedRoute>;
}
