import { useMemo } from 'react'
import { useAuthStore } from '@/store/authStore'
import { ROLE_PERMISSIONS, type UserRole, type RolePermissions } from '@/types'

/**
 * Role-based access control hook.
 * Provides permission checks based on the current user's role.
 */
export function useRole() {
  const profile = useAuthStore((s) => s.profile)

  const role: UserRole = profile?.role ?? 'parent'

  const permissions: RolePermissions = useMemo(
    () => ROLE_PERMISSIONS[role],
    [role]
  )

  /** Check if user has a specific permission */
  const can = useMemo(
    () => (permission: keyof RolePermissions): boolean => {
      return permissions[permission]
    },
    [permissions]
  )

  /** Check if user has one of the given roles */
  const hasRole = useMemo(
    () => (...roles: UserRole[]): boolean => {
      return roles.includes(role)
    },
    [role]
  )

  return {
    role,
    permissions,
    can,
    hasRole,
    isAdmin:   role === 'admin',
    isManager: role === 'manager',
    isCoach:   role === 'coach',
    isParent:  role === 'parent',
  }
}
