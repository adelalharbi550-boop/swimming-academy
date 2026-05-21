// Auto-generated types that mirror the Supabase schema.
// Run `npx supabase gen types typescript` to regenerate.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type UserRole = 'admin' | 'manager' | 'coach' | 'parent'
export type PlayerLevel = 'مبتدئ' | 'متوسط' | 'متقدم'
export type AttendanceStatus = 'حاضر' | 'غائب' | 'متأخر' | 'غائب محسوب' | 'إجازة'
export type CheckinStatus = 'inside' | 'left'
export type SubscriptionType = 'يومي' | 'شهري' | 'ربع سنوي' | 'نصف سنوي' | 'سنوي'

export interface Database {
  public: {
    Tables: {
      facilities: {
        Row: {
          id: string
          name: string
          slug: string
          pool_capacity: number
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['facilities']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['facilities']['Insert']>
      }
      profiles: {
        Row: {
          id: string
          facility_id: string | null
          name: string
          phone: string | null
          role: UserRole
          pin: string
          player_ids: string[]
          class_ids: string[]
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      classes: {
        Row: {
          id: string
          facility_id: string
          name: string
          start_time: string
          end_time: string
          capacity: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['classes']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['classes']['Insert']>
      }
      players: {
        Row: {
          id: string
          facility_id: string
          class_id: string | null
          name: string
          phone: string | null
          parent_phone: string | null
          age: number | null
          level: PlayerLevel
          session_hour: string | null
          photo_url: string | null
          active: boolean
          notes: string | null
          total_sessions: number
          used_sessions: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['players']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['players']['Insert']>
      }
      subscriptions: {
        Row: {
          id: string
          facility_id: string
          player_id: string
          type: SubscriptionType
          amount: number
          paid: boolean
          start_date: string
          end_date: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>
      }
      attendance: {
        Row: {
          id: string
          facility_id: string
          player_id: string
          class_id: string | null
          date: string
          status: AttendanceStatus
          recorded_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['attendance']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['attendance']['Insert']>
      }
      checkins: {
        Row: {
          id: string
          facility_id: string
          player_id: string
          player_name: string
          class_id: string | null
          check_in_time: string
          check_out_time: string | null
          duration_minutes: number | null
          status: CheckinStatus
          checked_by: string | null
          date: string
        }
        Insert: Omit<Database['public']['Tables']['checkins']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['checkins']['Insert']>
      }
    }
    Functions: {
      get_my_facility_id: { Args: Record<never, never>; Returns: string }
      get_my_role: { Args: Record<never, never>; Returns: UserRole }
      is_facility_admin: { Args: Record<never, never>; Returns: boolean }
    }
  }
}

// Convenience row types
export type Facility     = Database['public']['Tables']['facilities']['Row']
export type Profile      = Database['public']['Tables']['profiles']['Row']
export type Class        = Database['public']['Tables']['classes']['Row']
export type Player       = Database['public']['Tables']['players']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type Attendance   = Database['public']['Tables']['attendance']['Row']
export type Checkin      = Database['public']['Tables']['checkins']['Row']
