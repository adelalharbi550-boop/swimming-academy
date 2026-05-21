import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { queryKeys } from '@/lib/queryClient'
import { attendanceService } from '@/services/attendance.service'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import type { AttendanceStatus } from '@/types'

export function useAttendanceByDate(date: string, classId?: string) {
  const facilityId = useAuthStore((s) => s.facilityId)
  const qc = useQueryClient()

  // Realtime subscription
  useEffect(() => {
    if (!facilityId) return
    const channel = attendanceService.subscribeToDate(facilityId, date, () => {
      qc.invalidateQueries({ queryKey: queryKeys.attendance.byDate(facilityId, date) })
    })
    return () => { channel.unsubscribe() }
  }, [facilityId, date, qc])

  return useQuery({
    queryKey: queryKeys.attendance.byDate(facilityId ?? '', date),
    queryFn: () => attendanceService.getByDate(facilityId!, date, classId),
    enabled: !!facilityId,
  })
}

export function useAttendanceByPlayer(playerId: string) {
  return useQuery({
    queryKey: queryKeys.attendance.byPlayer(playerId),
    queryFn: () => attendanceService.getByPlayer(playerId),
    enabled: !!playerId,
  })
}

export function useMarkAttendance() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const profile = useAuthStore((s) => s.profile)
  const addToast = useUIStore((s) => s.addToast)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (params: {
      playerId: string
      classId: string | null
      date: string
      status: AttendanceStatus
    }) =>
      attendanceService.upsert({
        facilityId: facilityId!,
        playerId: params.playerId,
        classId: params.classId,
        date: params.date,
        status: params.status,
        recordedBy: profile!.id,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({
        queryKey: queryKeys.attendance.byDate(facilityId ?? '', vars.date),
      })
    },
    onError: (err: Error) => {
      addToast(err.message || 'فشل تسجيل الحضور', 'error')
    },
  })
}
