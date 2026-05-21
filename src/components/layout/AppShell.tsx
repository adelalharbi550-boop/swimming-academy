import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { ToastContainer } from '@/components/ui'
import { useUIStore } from '@/store/uiStore'

export function AppShell() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="flex-1 lg:mr-60 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-bg/90 backdrop-blur border-b border-border px-4 h-14 flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-xl bg-surface border border-border text-text-dim"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 12h18M3 6h18M3 18h18"/>
            </svg>
          </button>
          <div className="h-7 w-7 rounded-xl bg-accent-gradient flex items-center justify-center text-sm flex-shrink-0">🏊</div>
          <p className="font-black text-sm text-text truncate">Swimming Academy Pro</p>
        </header>
        <main className="flex-1 p-4 lg:p-6 pb-12">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
