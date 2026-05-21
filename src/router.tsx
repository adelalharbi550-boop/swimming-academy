import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell }        from '@/components/layout/AppShell'
import { AuthGuard, GuestGuard } from '@/features/auth/AuthGuard'
import { LoginPage }       from '@/pages/auth/LoginPage'
import { DashboardPage }   from '@/pages/dashboard/DashboardPage'
import { PlayersPage }     from '@/pages/players/PlayersPage'
import { PlayerDetailPage } from '@/pages/players/PlayerDetailPage'
import { AttendancePage }  from '@/pages/attendance/AttendancePage'
import { CheckinPage }     from '@/pages/checkin/CheckinPage'
import { ReportsPage }     from '@/pages/reports/ReportsPage'
import { SettingsPage }    from '@/pages/settings/SettingsPage'

export const router = createBrowserRouter([
  { path: '/login', element: <GuestGuard><LoginPage /></GuestGuard> },

  {
    path: '/',
    element: <AuthGuard><AppShell /></AuthGuard>,
    children: [
      { index: true,         element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard',   element: <DashboardPage /> },
      { path: 'players',     element: <PlayersPage /> },
      { path: 'players/:id', element: <PlayerDetailPage /> },
      { path: 'attendance',  element: <AttendancePage /> },
      { path: 'checkin',     element: <AuthGuard allowedRoles={['admin','manager']}><CheckinPage /></AuthGuard> },
      { path: 'reports',     element: <AuthGuard allowedRoles={['admin','manager']}><ReportsPage /></AuthGuard> },
      { path: 'settings',    element: <AuthGuard allowedRoles={['admin']}><SettingsPage /></AuthGuard> },
    ],
  },

  {
    path: '*',
    element: (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4 text-center p-6">
        <p className="text-6xl">🌊</p>
        <p className="text-2xl font-black text-text">404 — الصفحة غير موجودة</p>
        <a href="/" className="text-accent text-sm font-bold hover:underline">← العودة للرئيسية</a>
      </div>
    ),
  },
])
