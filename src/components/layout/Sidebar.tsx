import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { useRole } from '@/hooks/useRole'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import type { UserRole } from '@/types'

interface NavItem {
  to: string
  label: string
  icon: string
  roles: UserRole[]
  badge?: number
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard',   label: 'الرئيسية',    icon: '🏠', roles: ['admin', 'manager', 'coach', 'parent'] },
  { to: '/players',     label: 'اللاعبون',    icon: '👦', roles: ['admin', 'manager', 'coach'] },
  { to: '/attendance',  label: 'التحضير',     icon: '📅', roles: ['admin', 'manager', 'coach'] },
  { to: '/checkin',     label: 'نقطة الدخول', icon: '🚪', roles: ['admin', 'manager'] },
  { to: '/reports',     label: 'التقارير',    icon: '📊', roles: ['admin', 'manager'] },
  { to: '/settings',    label: 'الإعدادات',   icon: '⚙️', roles: ['admin'] },
]

export function Sidebar() {
  const { role } = useRole()
  const profile = useAuthStore((s) => s.profile)
  const facilityName = useAuthStore((s) => s.profile?.facility_id)
  const { signOut } = useAuthStore()
  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role))

  const roleColors: Record<UserRole, string> = {
    admin:   'bg-purple-500/20 text-purple-400',
    manager: 'bg-accent/20 text-accent',
    coach:   'bg-success/20 text-success',
    parent:  'bg-warn/20 text-warn',
  }

  const roleLabels: Record<UserRole, string> = {
    admin:   'الإدارة',
    manager: 'الإداري',
    coach:   'المدرب',
    parent:  'ولي الأمر',
  }

  return (
    <>
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 right-0 h-full w-60 bg-card border-l border-border z-50',
          'flex flex-col transition-transform duration-300',
          'lg:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <div className="h-9 w-9 rounded-2xl bg-accent-gradient flex items-center justify-center text-lg shadow-lg shadow-accent/25 flex-shrink-0">
            🏊
          </div>
          <div className="min-w-0">
            <p className="font-black text-sm text-text truncate">
              {facilityName ?? 'Swimming Academy Pro'}
            </p>
            <p className="text-xs text-text-muted">نظام الإدارة</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => isSidebarOpen && toggleSidebar()}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-2.5 mx-2 rounded-2xl',
                  'text-sm font-bold transition-all duration-150',
                  'border border-transparent',
                  isActive
                    ? 'bg-accent/10 text-accent border-accent/20'
                    : 'text-text-muted hover:bg-white/3 hover:text-text-dim'
                )
              }
            >
              <span className="text-base">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <span className="bg-danger text-white text-[10px] font-black px-1.5 py-0.5 rounded-lg min-w-[18px] text-center">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div
              className={cn(
                'h-8 w-8 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0',
                roleColors[role]
              )}
            >
              {profile?.name?.charAt(0) ?? '؟'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-text truncate">{profile?.name}</p>
              <p className="text-xs text-text-muted">{roleLabels[role]}</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <span>🚪</span>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  )
}
