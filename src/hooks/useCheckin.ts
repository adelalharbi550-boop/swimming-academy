import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { checkinService } from '@/services/checkin.service'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import type { Player } from '@/types'

const CHECKIN_TODAY_KEY = (facilityId: string) =>
  ['checkins', facilityId, 'today'] as const

export function useCheckinsToday() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const qc = useQueryClient()

  // Realtime
  useEffect(() => {
    if (!facilityId) return
    const channel = checkinService.subscribeToday(facilityId, () => {
      qc.invalidateQueries({ queryKey: CHECKIN_TODAY_KEY(facilityId) })
    })
    return () => { channel.unsubscribe() }
  }, [facilityId, qc])

  return useQuery({
    queryKey: CHECKIN_TODAY_KEY(facilityId ?? ''),
    queryFn: () => checkinService.getToday(facilityId!),
    enabled: !!facilityId,
    refetchInterval: 30_000, // fallback poll every 30s
  })
}

export function useCheckIn() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const profile = useAuthStore((s) => s.profile)
  const addToast = useUIStore((s) => s.addToast)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (player: Pick<Player, 'id' | 'name' | 'class_id'>) =>
      checkinService.checkIn({
        facilityId: facilityId!,
        player,
        checkedById: profile!.id,
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: CHECKIN_TODAY_KEY(facilityId ?? '') })
      addToast(`✅ تم تسجيل دخول ${data.player_name}`)
    },
    onError: (err: Error) => addToast(err.message || 'فشل تسجيل الدخول', 'error'),
  })
}

export function useCheckOut() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast = useUIStore((s) => s.addToast)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: ({ checkinId, playerName }: { checkinId: string; playerName: string }) =>
      checkinService.checkOut(checkinId).then((r) => ({ ...r, playerName })),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: CHECKIN_TODAY_KEY(facilityId ?? '') })
      const dur = data.duration_minutes
      addToast(`🚪 خروج ${data.playerName} — ${dur ? `${dur} دقيقة` : ''}`)
    },
    onError: (err: Error) => addToast(err.message || 'فشل تسجيل الخروج', 'error'),
  })
}
