import type { Request } from 'express';

export type AdminRole = 'super_admin' | 'editor';

export type AuthenticatedAdmin = {
  id: string;
  email: string;
  role: AdminRole;
};

export type AuthenticatedRequest = Request & {
  adminUser?: AuthenticatedAdmin;
};

export function isAdminRole(role: unknown): role is AdminRole {
  return role === 'super_admin' || role === 'editor';
}
