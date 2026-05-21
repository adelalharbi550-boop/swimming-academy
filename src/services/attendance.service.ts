import { supabase } from '@/lib/supabase'
import type { AttendanceStatus } from '@/types'

/**
 * Attendance Service
 * All database operations for attendance records.
 */
export const attendanceService = {
  /**
   * Get attendance records for a date and facility
   */
  async getByDate(facilityId: string, date: string, classId?: string) {
    let query = supabase
      .from('attendance')
      .select(`
        *,
        player:players(id, name, photo_url, class_id)
      `)
      .eq('facility_id', facilityId)
      .eq('date', date)

    if (classId) {
      query = query.eq('class_id', classId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  /**
   * Get attendance history for a player
   */
  async getByPlayer(playerId: string, limit = 30) {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('player_id', playerId)
      .order('date', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data
  },

  /**
   * Upsert attendance record (insert or update)
   */
  async upsert(params: {
    facilityId: string
    playerId: string
    classId: string | null
    date: string
    status: AttendanceStatus
    recordedBy: string
  }) {
    const { data, error } = await supabase
      .from('attendance')
      .upsert(
        {
          facility_id: params.facilityId,
          player_id: params.playerId,
          class_id: params.classId,
          date: params.date,
          status: params.status,
          recorded_by: params.recordedBy,
        },
        { onConflict: 'player_id,date' }
      )
      .select()
      .single()

    if (error) throw error

    // Increment used_sessions when marking as attended
    if (params.status === 'حاضر' || params.status === 'متأخر' || params.status === 'غائب محسوب') {
      await supabase.rpc('increment_used_sessions' as never, {
        player_id: params.playerId,
      }).then(() => {}) // fire and forget – handled in DB via trigger ideally
    }

    return data
  },

  /**
   * Bulk upsert attendance for a full class
   */
  async bulkUpsert(
    records: Array<{
      facilityId: string
      playerId: string
      classId: string | null
      date: string
      status: AttendanceStatus
      recordedBy: string
    }>
  ) {
    const { data, error } = await supabase
      .from('attendance')
      .upsert(
        records.map((r) => ({
          facility_id: r.facilityId,
          player_id: r.playerId,
          class_id: r.classId,
          date: r.date,
          status: r.status,
          recorded_by: r.recordedBy,
        })),
        { onConflict: 'player_id,date' }
      )
      .select()

    if (error) throw error
    return data
  },

  /**
   * Get attendance stats for a player
   */
  async getStats(playerId: string) {
    const { data, error } = await supabase
      .from('attendance')
      .select('status')
      .eq('player_id', playerId)

    if (error) throw error

    const total = data.length
    const present = data.filter((r) => r.status === 'حاضر').length
    const late = data.filter((r) => r.status === 'متأخر').length
    const absent = data.filter((r) => r.status === 'غائب' || r.status === 'غائب محسوب').length
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0

    return { total, present, late, absent, rate }
  },

  /**
   * Realtime subscription for attendance changes
   */
  subscribeToDate(
    facilityId: string,
    date: string,
    callback: (payload: { eventType: string }) => void
  ) {
    return supabase
      .channel(`attendance:${facilityId}:${date}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance',
          filter: `facility_id=eq.${facilityId}`,
        },
        callback
      )
      .subscribe()
  },
}
