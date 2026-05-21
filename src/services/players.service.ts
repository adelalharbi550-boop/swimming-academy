import { supabase } from '@/lib/supabase'
import type { PlayerFormData, SubscriptionFormData, PlayerFilters } from '@/types'

/**
 * Players Service
 * All database operations for players and subscriptions.
 */
export const playersService = {
  /**
   * Get all players for a facility with optional filters
   */
  async getPlayers(facilityId: string, filters?: PlayerFilters) {
    let query = supabase
      .from('players')
      .select(`
        *,
        class:classes(id, name, start_time, end_time),
        active_subscription:subscriptions(*)
      `)
      .eq('facility_id', facilityId)
      .order('name')

    if (filters?.classId) {
      query = query.eq('class_id', filters.classId)
    }
    if (filters?.level) {
      query = query.eq('level', filters.level as 'مبتدئ' | 'متوسط' | 'متقدم')
    }
    if (filters?.active !== undefined) {
      query = query.eq('active', filters.active)
    }
    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  /**
   * Get a single player with full relations
   */
  async getPlayer(id: string) {
    const { data, error } = await supabase
      .from('players')
      .select(`
        *,
        class:classes(*),
        subscriptions(*),
        attendance(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Create a new player
   */
  async createPlayer(facilityId: string, data: PlayerFormData) {
    const { data: player, error } = await supabase
      .from('players')
      .insert({
        facility_id: facilityId,
        name: data.name,
        phone: data.phone || null,
        parent_phone: data.parent_phone || null,
        age: data.age ?? null,
        level: data.level,
        class_id: data.class_id ?? null,
        session_hour: data.session_hour ?? null,
        notes: data.notes || null,
        total_sessions: data.total_sessions,
        active: data.active,
      })
      .select()
      .single()

    if (error) throw error
    return player
  },

  /**
   * Update an existing player
   */
  async updatePlayer(id: string, data: Partial<PlayerFormData>) {
    const { data: player, error } = await supabase
      .from('players')
      .update({
        ...(data.name         !== undefined && { name: data.name }),
        ...(data.phone        !== undefined && { phone: data.phone || null }),
        ...(data.parent_phone !== undefined && { parent_phone: data.parent_phone || null }),
        ...(data.age          !== undefined && { age: data.age ?? null }),
        ...(data.level        !== undefined && { level: data.level }),
        ...(data.class_id     !== undefined && { class_id: data.class_id ?? null }),
        ...(data.session_hour !== undefined && { session_hour: data.session_hour ?? null }),
        ...(data.notes        !== undefined && { notes: data.notes || null }),
        ...(data.total_sessions !== undefined && { total_sessions: data.total_sessions }),
        ...(data.active       !== undefined && { active: data.active }),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return player
  },

  /**
   * Delete a player
   */
  async deletePlayer(id: string) {
    const { error } = await supabase
      .from('players')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  /**
   * Toggle player active status
   */
  async togglePlayerActive(id: string, active: boolean) {
    const { data, error } = await supabase
      .from('players')
      .update({ active })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Create subscription for player
   */
  async createSubscription(
    facilityId: string,
    playerId: string,
    data: SubscriptionFormData,
    endDate: string
  ) {
    const { data: sub, error } = await supabase
      .from('subscriptions')
      .insert({
        facility_id: facilityId,
        player_id: playerId,
        type: data.type,
        amount: data.amount,
        paid: data.paid,
        start_date: data.start_date,
        end_date: endDate,
      })
      .select()
      .single()

    if (error) throw error
    return sub
  },

  /**
   * Get active subscription for a player
   */
  async getActiveSubscription(playerId: string) {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('player_id', playerId)
      .gte('end_date', new Date().toISOString().split('T')[0])
      .order('end_date', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    return data
  },

  /**
   * Get all classes for a facility
   */
  async getClasses(facilityId: string) {
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .eq('facility_id', facilityId)
      .order('start_time')

    if (error) throw error
    return data
  },

  /**
   * Upload player photo and return URL
   */
  async uploadPhoto(playerId: string, file: File): Promise<string> {
    const ext = file.name.split('.').pop()
    const path = `players/${playerId}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('player-photos')
      .upload(path, file, { upsert: true })

    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('player-photos').getPublicUrl(path)
    return data.publicUrl
  },
}
