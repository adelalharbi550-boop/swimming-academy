import { useAuthStore } from '@/store/authStore'
import { useRole } from '@/hooks/useRole'
import { usePlayers } from '@/hooks/usePlayers'
import { StatCard, EmptyState } from '@/components/ui'
import { PlayerCard } from '@/features/players/PlayerCard'
import { daysLeft, todayISO } from '@/utils/date.utils'

export function DashboardPage() {
  const profile = useAuthStore((s) => s.profile)
  const { role, isAdmin, isManager } = useRole()
  const { data: players = [], isLoading } = usePlayers({ active: true })

  const today = todayISO()

  // Compute stats
  const expiringSoon = players.filter((p) => {
    const sub = (p as { active_subscription?: { end_date: string } | null }).active_subscription
    if (!sub) return false
    const d = daysLeft(sub.end_date)
    return d >= 0 && d <= 7
  })

  const expired = players.filter((p) => {
    const sub = (p as { active_subscription?: { end_date: string } | null }).active_subscription
    if (!sub) return false
    return daysLeft(sub.end_date) < 0
  })

  const roleGreeting: Record<string, string> = {
    admin:   'مرحباً أدمن',
    manager: 'مرحباً مدير',
    coach:   'مرحباً مدرب',
    parent:  'مرحباً',
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-black text-text">
          {roleGreeting[role]} {profile?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-text-muted text-sm mt-1">{new Date().toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      {/* Stats */}
      {(isAdmin || isManager) && (
        <div className="flex gap-4 flex-wrap">
          <StatCard
            label="إجمالي اللاعبين"
            value={players.length}
            sub="نشط"
            color="#0ea5e9"
            icon="👦"
          />
          <StatCard
            label="اشتراكات تنتهي قريباً"
            value={expiringSoon.length}
            sub="خلال 7 أيام"
            color={expiringSoon.length > 0 ? '#f59e0b' : '#10b981'}
            icon="⏰"
          />
          <StatCard
            label="اشتراكات منتهية"
            value={expired.length}
            sub="تحتاج تجديد"
            color={expired.length > 0 ? '#ef4444' : '#10b981'}
            icon="⚠️"
          />
        </div>
      )}

      {/* Alerts */}
      {expiringSoon.length > 0 && (
        <div className="bg-warn/8 border border-warn/25 rounded-3xl p-4">
          <p className="text-warn font-bold text-sm mb-2">⚠️ اشتراكات تنتهي خلال 7 أيام</p>
          <div className="flex flex-col gap-1">
            {expiringSoon.slice(0, 4).map((p) => {
              const sub = (p as { active_subscription?: { end_date: string } | null }).active_subscription
              return (
                <p key={p.id} className="text-xs text-text-dim">
                  {p.name} — {sub ? daysLeft(sub.end_date) : '?'} يوم
                </p>
              )
            })}
          </div>
        </div>
      )}

      {/* Recent players */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-black text-text">اللاعبون النشطون</h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 bg-card rounded-3xl border border-border animate-pulse" />
            ))}
          </div>
        ) : players.length === 0 ? (
          <EmptyState icon="👦" title="لا يوجد لاعبون" description="أضف لاعبين من قسم اللاعبين" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.slice(0, 9).map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
