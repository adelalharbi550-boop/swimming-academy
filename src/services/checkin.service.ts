import { supabase } from '@/lib/supabase'
import type { Player } from '@/types'

export const checkinService = {
  /** Get all check-ins for today */
  async getToday(facilityId: string) {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('checkins')
      .select('*')
      .eq('facility_id', facilityId)
      .eq('date', today)
      .order('check_in_time', { ascending: false })
    if (error) throw error
    return data
  },

  /** Check in a player */
  async checkIn(params: {
    facilityId: string
    player: Pick<Player, 'id' | 'name' | 'class_id'>
    checkedById: string
  }) {
    const { data, error } = await supabase
      .from('checkins')
      .insert({
        facility_id: params.facilityId,
        player_id: params.player.id,
        player_name: params.player.name,
        class_id: params.player.class_id,
        checked_by: params.checkedById,
        status: 'inside',
        date: new Date().toISOString().split('T')[0],
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  /** Check out a player — sets checkout time + calculates duration */
  async checkOut(checkinId: string) {
    const now = new Date()
    const { data: existing, error: fetchErr } = await supabase
      .from('checkins')
      .select('check_in_time')
      .eq('id', checkinId)
      .single()
    if (fetchErr) throw fetchErr

    const inTime = new Date(existing.check_in_time)
    const durationMinutes = Math.round((now.getTime() - inTime.getTime()) / 60000)

    const { data, error } = await supabase
      .from('checkins')
      .update({
        check_out_time: now.toISOString(),
        duration_minutes: durationMinutes,
        status: 'left',
      })
      .eq('id', checkinId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  /** Real-time subscription for today's check-ins */
  subscribeToday(
    facilityId: string,
    callback: (payload: { eventType: string }) => void
  ) {
    const today = new Date().toISOString().split('T')[0]
    return supabase
      .channel(`checkins:${facilityId}:${today}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'checkins',
        filter: `facility_id=eq.${facilityId}`,
      }, callback)
      .subscribe()
  },
}
