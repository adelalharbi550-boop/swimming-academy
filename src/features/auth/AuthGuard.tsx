import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useRole } from '@/hooks/useRole'
import { FullPageSpinner } from '@/components/ui'
import type { UserRole } from '@/types'

interface AuthGuardProps {
  children: ReactNode
  /** If set, only these roles can access the route */
  allowedRoles?: UserRole[]
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { isAuthenticated, isHydrated } = useAuth()
  const { role } = useRole()
  const location = useLocation()

  if (!isHydrated) return <FullPageSpinner />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

/** Guard that redirects authenticated users away from auth pages */
export function GuestGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isHydrated } = useAuth()

  if (!isHydrated) return <FullPageSpinner />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return <>{children}</>
}
