import { RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useEffect } from 'react'
import { router } from './router'
import { queryClient } from './lib/queryClient'
import { useAuthStore } from './store/authStore'
import { authService } from './services/auth.service'

/** Initializes Supabase auth listener at the app root */
function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setSession, setProfile, signOut, hydrate } = useAuthStore()

  useEffect(() => {
    hydrate()

    const { data: { subscription } } = authService.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        if (session?.user) {
          try {
            const profile = await authService.getProfile(session.user.id)
            setProfile(profile)
          } catch {
            setProfile(null)
          }
        } else {
          setProfile(null)
          queryClient.clear()
        }
      }
    )

    return () => subscription.unsubscribe()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <>{children}</>
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )
}
