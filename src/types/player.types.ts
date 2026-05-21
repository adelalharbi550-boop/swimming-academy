import { z } from 'zod'
import type { Player, Subscription, Attendance, Class } from './database.types'

// ── Re-exports ──
export type { Player, Subscription, Attendance, Class }

// ── Player with relations ──
export interface PlayerWithRelations extends Player {
  class?: Class | null
  active_subscription?: Subscription | null
  attendance?: Attendance[]
}

// ── Zod validation schemas ──
export const playerSchema = z.object({
  name:          z.string().min(2, 'الاسم قصير جداً').max(100),
  phone:         z.string().regex(/^05\d{8}$/, 'رقم الجوال غير صحيح').optional().or(z.literal('')),
  parent_phone:  z.string().regex(/^05\d{8}$/, 'رقم الجوال غير صحيح').optional().or(z.literal('')),
  age:           z.coerce.number().min(3).max(80).optional(),
  level:         z.enum(['مبتدئ', 'متوسط', 'متقدم']),
  class_id:      z.string().uuid().optional().nullable(),
  session_hour:  z.string().optional().nullable(),
  notes:         z.string().max(500).optional(),
  total_sessions: z.coerce.number().min(1).max(1000).default(12),
  active:        z.boolean().default(true),
})

export type PlayerFormData = z.infer<typeof playerSchema>

export const subscriptionSchema = z.object({
  type:       z.enum(['يومي', 'شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي']),
  amount:     z.coerce.number().min(0),
  paid:       z.boolean().default(false),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'تاريخ غير صحيح'),
})

export type SubscriptionFormData = z.infer<typeof subscriptionSchema>

// ── Attendance filters ──
export interface AttendanceFilters {
  date: string
  classId?: string
  status?: string
}

// ── Player filters ──
export interface PlayerFilters {
  search?: string
  classId?: string
  level?: string
  active?: boolean
}
