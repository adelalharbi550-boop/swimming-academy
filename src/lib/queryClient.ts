import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // 5 minutes
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof Error && error.message.includes('40')) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: false,
    },
  },
})

// Query key factory — ensures consistent, typed query keys
export const queryKeys = {
  auth: {
    profile: () => ['auth', 'profile'] as const,
  },
  players: {
    all:    (facilityId: string) => ['players', facilityId] as const,
    list:   (facilityId: string, filters?: object) => ['players', facilityId, 'list', filters] as const,
    detail: (id: string) => ['players', id] as const,
  },
  classes: {
    all: (facilityId: string) => ['classes', facilityId] as const,
  },
  attendance: {
    byDate: (facilityId: string, date: string) => ['attendance', facilityId, date] as const,
    byPlayer: (playerId: string) => ['attendance', 'player', playerId] as const,
  },
  subscriptions: {
    byPlayer: (playerId: string) => ['subscriptions', playerId] as const,
  },
  checkins: {
    today: (facilityId: string) => ['checkins', facilityId, 'today'] as const,
  },
} as const
