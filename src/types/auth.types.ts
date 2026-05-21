import type { User, Session } from '@supabase/supabase-js'
import type { Profile, UserRole } from './database.types'

export type { User, Session }

export interface AuthState {
  user: User | null
  profile: Profile | null
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignUpCredentials extends LoginCredentials {
  name: string
  facilityName: string
  facilitySlug: string
}

export interface RolePermissions {
  canManagePlayers: boolean
  canManageAttendance: boolean
  canManageFinance: boolean
  canManageUsers: boolean
  canManageSettings: boolean
  canViewReports: boolean
  canCheckin: boolean
  canViewAllMessages: boolean
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  admin: {
    canManagePlayers: true,
    canManageAttendance: true,
    canManageFinance: true,
    canManageUsers: true,
    canManageSettings: true,
    canViewReports: true,
    canCheckin: true,
    canViewAllMessages: true,
  },
  manager: {
    canManagePlayers: true,
    canManageAttendance: true,
    canManageFinance: true,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: true,
    canCheckin: true,
    canViewAllMessages: true,
  },
  coach: {
    canManagePlayers: false,
    canManageAttendance: true,
    canManageFinance: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canCheckin: false,
    canViewAllMessages: false,
  },
  parent: {
    canManagePlayers: false,
    canManageAttendance: false,
    canManageFinance: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canCheckin: false,
    canViewAllMessages: false,
  },
}
