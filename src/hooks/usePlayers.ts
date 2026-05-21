import { useQuery, useMutation } from '@tanstack/react-query'
import { queryClient, queryKeys } from '@/lib/queryClient'
import { playersService } from '@/services/players.service'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import type { PlayerFormData, SubscriptionFormData, PlayerFilters } from '@/types'
import { calcSubscriptionEndDate } from '@/utils/date.utils'

// ── Query hooks ────────────────────────────────────────────────────

export function usePlayers(filters?: PlayerFilters) {
  const facilityId = useAuthStore((s) => s.facilityId)
  return useQuery({
    queryKey: queryKeys.players.list(facilityId ?? '', filters),
    queryFn: () => playersService.getPlayers(facilityId!, filters),
    enabled: !!facilityId,
  })
}

export function usePlayer(id: string) {
  return useQuery({
    queryKey: queryKeys.players.detail(id),
    queryFn: () => playersService.getPlayer(id),
    enabled: !!id,
  })
}

export function useClasses() {
  const facilityId = useAuthStore((s) => s.facilityId)
  return useQuery({
    queryKey: queryKeys.classes.all(facilityId ?? ''),
    queryFn: () => playersService.getClasses(facilityId!),
    enabled: !!facilityId,
    staleTime: 1000 * 60 * 30,
  })
}

// ── Mutation hooks ─────────────────────────────────────────────────

export function useCreatePlayer() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (data: PlayerFormData) =>
      playersService.createPlayer(facilityId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all(facilityId ?? '') })
      addToast('تمت إضافة اللاعب بنجاح ✓')
    },
    onError: (err: Error) => addToast(err.message || 'حدث خطأ', 'error'),
  })
}

export function useUpdatePlayer(playerId: string) {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (data: Partial<PlayerFormData>) =>
      playersService.updatePlayer(playerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detail(playerId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all(facilityId ?? '') })
      addToast('تم تحديث بيانات اللاعب ✓')
    },
    onError: (err: Error) => addToast(err.message || 'حدث خطأ', 'error'),
  })
}

export function useDeletePlayer() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (playerId: string) => playersService.deletePlayer(playerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all(facilityId ?? '') })
      addToast('تم حذف اللاعب')
    },
    onError: (err: Error) => addToast(err.message || 'حدث خطأ', 'error'),
  })
}

export function useCreateSubscription(playerId: string) {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (data: SubscriptionFormData) => {
      const endDate = calcSubscriptionEndDate(data.start_date, data.type)
      return playersService.createSubscription(facilityId!, playerId, data, endDate)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detail(playerId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.byPlayer(playerId) })
      addToast('تم إنشاء الاشتراك بنجاح ✓')
    },
    onError: (err: Error) => addToast(err.message || 'حدث خطأ', 'error'),
  })
}

export function useTogglePlayerActive(playerId: string) {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (active: boolean) =>
      playersService.togglePlayerActive(playerId, active),
    onSuccess: (_, active) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.players.detail(playerId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all(facilityId ?? '') })
      addToast(active ? 'تم تفعيل اللاعب' : 'تم إيقاف اللاعب')
    },
    onError: (err: Error) => addToast(err.message || 'حدث خطأ', 'error'),
  })
}
