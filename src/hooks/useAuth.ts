import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { authService } from '@/services/auth.service'
import { queryClient } from '@/lib/queryClient'

/**
 * Primary auth hook.
 * - Hydrates auth state on mount
 * - Subscribes to Supabase auth state changes
 * - Exposes user, profile, and computed auth state
 */
export function useAuth() {
  const store = useAuthStore()

  useEffect(() => {
    // Hydrate initial session
    store.hydrate()

    // Subscribe to Supabase auth changes (token refresh, signout, etc.)
    const { data: { subscription } } = authService.onAuthStateChange(
      async (event, session) => {
        store.setSession(session)

        if (session?.user) {
          try {
            const profile = await authService.getProfile(session.user.id)
            store.setProfile(profile)
          } catch {
            store.setProfile(null)
          }
        } else {
          store.setProfile(null)
          // Invalidate all queries on logout
          queryClient.clear()
        }
      }
    )

    return () => subscription.unsubscribe()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    user:            store.user,
    profile:         store.profile,
    session:         store.session,
    isLoading:       store.isLoading,
    isHydrated:      store.isHydrated,
    isAuthenticated: store.isAuthenticated,
    facilityId:      store.facilityId,
    signOut:         store.signOut,
  }
}
