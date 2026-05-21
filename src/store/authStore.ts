import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { User, Session } from '@supabase/supabase-js'
import type { Profile } from '@/types'
import { supabase } from '@/lib/supabase'

interface AuthStore {
  // State
  user: User | null
  profile: Profile | null
  session: Session | null
  isLoading: boolean
  isHydrated: boolean

  // Computed
  isAuthenticated: boolean
  facilityId: string | null

  // Actions
  setSession: (session: Session | null) => void
  setProfile: (profile: Profile | null) => void
  setLoading: (isLoading: boolean) => void
  hydrate: () => Promise<void>
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      user: null,
      profile: null,
      session: null,
      isLoading: true,
      isHydrated: false,

      // Computed
      get isAuthenticated() {
        return !!get().user && !!get().profile
      },
      get facilityId() {
        return get().profile?.facility_id ?? null
      },

      // Actions
      setSession: (session) =>
        set({ session, user: session?.user ?? null }, false, 'setSession'),

      setProfile: (profile) =>
        set({ profile }, false, 'setProfile'),

      setLoading: (isLoading) =>
        set({ isLoading }, false, 'setLoading'),

      hydrate: async () => {
        set({ isLoading: true }, false, 'hydrate/start')
        try {
          const { data: { session } } = await supabase.auth.getSession()
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single()

            set({
              session,
              user: session.user,
              profile: profile ?? null,
              isHydrated: true,
              isLoading: false,
            }, false, 'hydrate/success')
          } else {
            set({
              session: null,
              user: null,
              profile: null,
              isHydrated: true,
              isLoading: false,
            }, false, 'hydrate/no-session')
          }
        } catch {
          set({ isLoading: false, isHydrated: true }, false, 'hydrate/error')
        }
      },

      signOut: async () => {
        await supabase.auth.signOut()
        set({
          user: null,
          profile: null,
          session: null,
        }, false, 'signOut')
      },
    }),
    { name: 'auth-store' }
  )
)
