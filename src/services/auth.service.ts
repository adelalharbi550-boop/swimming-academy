import { supabase } from '@/lib/supabase'
import type { LoginCredentials, SignUpCredentials } from '@/types'

/**
 * Auth Service
 * All Supabase auth operations go through this service.
 * Components and hooks should NOT call supabase.auth directly.
 */
export const authService = {
  /**
   * Sign in with email + password
   */
  async signIn({ email, password }: LoginCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  /**
   * Sign up (creates Supabase user + facility + profile via trigger)
   */
  async signUp({ email, password, name, facilityName, facilitySlug }: SignUpCredentials) {
    // 1. Create Supabase user (trigger creates profile)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role: 'admin' },
      },
    })
    if (error) throw error
    if (!data.user) throw new Error('فشل إنشاء الحساب')

    // 2. Create facility
    const { data: facility, error: facilityError } = await supabase
      .from('facilities')
      .insert({ name: facilityName, slug: facilitySlug })
      .select()
      .single()

    if (facilityError) throw facilityError

    // 3. Link profile to facility
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ facility_id: facility.id, name, role: 'admin' })
      .eq('id', data.user.id)

    if (profileError) throw profileError

    return { user: data.user, facility }
  },

  /**
   * Sign out
   */
  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  /**
   * Get current session
   */
  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  /**
   * Subscribe to auth state changes
   */
  onAuthStateChange(callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) {
    return supabase.auth.onAuthStateChange(callback)
  },

  /**
   * Get profile for a user ID
   */
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Reset password
   */
  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) throw error
  },
}
