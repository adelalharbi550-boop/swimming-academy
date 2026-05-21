import { useState } from 'react'
import { useCheckinsToday, useCheckIn, useCheckOut } from '@/hooks/useCheckin'
import { usePlayers } from '@/hooks/usePlayers'
import { useAuthStore } from '@/store/authStore'
import { Card, StatCard, Spinner } from '@/components/ui'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { daysLeft, getDaysColor } from '@/utils/date.utils'
import { cn } from '@/utils/cn'
import type { Player } from '@/types'

export function CheckinPage() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const poolCapacity = 25 // TODO: from facility settings

  const [search, setSearch] = useState('')
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)

  const { data: todayCheckins = [], isLoading: checkinsLoading } = useCheckinsToday()
  const { data: allPlayers = [] } = usePlayers({ active: true })

  const checkIn  = useCheckIn()
  const checkOut = useCheckOut()

  // Derived
  const insideNow  = todayCheckins.filter((c) => c.status === 'inside')
  const totalToday = todayCheckins.length
  const capPct     = Math.min(100, Math.round((insideNow.length / poolCapacity) * 100))
  const capColor   = capPct >= 90 ? '#ef4444' : capPct >= 70 ? '#f59e0b' : '#10b981'

  // Search results
  const searchResults = search.trim().length >= 2
    ? allPlayers
        .filter((p) =>
          p.name.includes(search) || (p.phone ?? '').includes(search)
        )
        .slice(0, 8)
    : []

  // Get this player's current check-in
  const getActiveCheckin = (playerId: string) =>
    insideNow.find((c) => c.player_id === playerId)

  // Check if player can enter
  const getBlockReason = (player: Player): string | null => {
    const ci = getActiveCheckin(player.id)
    if (ci) return `مسجّل دخوله منذ ${new Date(ci.check_in_time).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}`
    if (insideNow.length >= poolCapacity) return `المسبح ممتلئ (${insideNow.length}/${poolCapacity})`
    const rem = player.total_sessions - player.used_sessions
    if (rem <= 0) return 'لا توجد حصص متبقية'
    return null
  }

  const handleCheckIn = async () => {
    if (!selectedPlayer) return
    await checkIn.mutateAsync({
      id: selectedPlayer.id,
      name: selectedPlayer.name,
      class_id: selectedPlayer.class_id,
    })
    setSelectedPlayer(null)
    setSearch('')
  }

  const handleCheckOut = async () => {
    if (!selectedPlayer) return
    const ci = getActiveCheckin(selectedPlayer.id)
    if (!ci) return
    await checkOut.mutateAsync({ checkinId: ci.id, playerName: selectedPlayer.name })
    setSelectedPlayer(null)
    setSearch('')
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-black text-text">نقطة الدخول</h1>
        <p className="text-text-muted text-sm">تسجيل دخول وخروج اللاعبين</p>
      </div>

      {/* ── Occupancy Banner ── */}
      <div
        className="rounded-3xl p-5 border flex items-center gap-5"
        style={{ background: `${capColor}0a`, borderColor: `${capColor}25` }}
      >
        <div
          className="h-14 w-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-lg"
          style={{ background: capColor, boxShadow: `0 6px 20px ${capColor}44` }}
        >
          🏊
        </div>
        <div className="flex-1">
          <p className="text-2xl font-black text-text">
            {insideNow.length}
            <span className="text-base font-normal text-text-muted"> شخص داخل المسبح الآن</span>
          </p>
          <div className="mt-2 h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${capPct}%`, background: capColor }}
            />
          </div>
          <p className="text-xs text-text-muted mt-1">{poolCapacity - insideNow.length} مقعد متبقي • سعة {poolCapacity}</p>
        </div>
        <p className="text-4xl font-black flex-shrink-0" style={{ color: capColor }}>
          {capPct}%
        </p>
      </div>

      {/* ── Stats ── */}
      <div className="flex gap-3 flex-wrap">
        <StatCard label="داخل الآن"     value={insideNow.length}  color="#10b981" icon="🏊" />
        <StatCard label="مسجّلون اليوم" value={totalToday}         color="#0ea5e9" icon="📋" />
        <StatCard label="سعة المسبح"    value={`${capPct}%`}      color={capColor} icon="🌊" />
      </div>

      {/* ── Search ── */}
      <Card>
        <p className="text-xs font-bold text-text-muted mb-3">🔍 البحث عن لاعب</p>
        <Input
          placeholder="ابحث بالاسم أو رقم الجوال..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            if (!e.target.value) setSelectedPlayer(null)
          }}
        />

        {/* Search results */}
        {searchResults.length > 0 && !selectedPlayer && (
          <div className="mt-3 flex flex-col gap-2">
            {searchResults.map((p) => {
              const inside = !!getActiveCheckin(p.id)
              const color  = inside ? '#10b981' : '#0ea5e9'
              return (
                <button
                  key={p.id}
                  onClick={() => { setSelectedPlayer(p); setSearch(p.name) }}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-2xl border text-right transition-all',
                    inside
                      ? 'bg-success/8 border-success/25'
                      : 'bg-surface border-border hover:border-accent/40'
                  )}
                >
                  <div
                    className="h-10 w-10 rounded-2xl flex-shrink-0 flex items-center justify-center text-base font-black overflow-hidden border"
                    style={{ background: `${color}14`, borderColor: `${color}30`, color }}
                  >
                    {p.photo_url
                      ? <img src={p.photo_url} alt={p.name} className="w-full h-full object-cover" />
                      : inside ? '🏊' : p.name.charAt(0)
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-text">{p.name}</p>
                    <p className="text-xs text-text-muted">{p.phone} • حصص: {p.total_sessions - p.used_sessions}/{p.total_sessions}</p>
                  </div>
                  {inside && (
                    <span className="text-xs font-bold text-success bg-success/10 px-2.5 py-1 rounded-xl flex-shrink-0">
                      داخل المسبح 🏊
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </Card>

      {/* ── Selected Player Card ── */}
      {selectedPlayer && (() => {
        const ci = getActiveCheckin(selectedPlayer.id)
        const blockReason = !ci ? getBlockReason(selectedPlayer) : null
        const canEnter = !ci && !blockReason
        const rem = selectedPlayer.total_sessions - selectedPlayer.used_sessions
        const color = canEnter ? '#10b981' : ci ? '#f59e0b' : '#ef4444'

        return (
          <div
            className="rounded-3xl border p-5 animate-fade-in"
            style={{ borderColor: `${color}33`, background: `${color}06` }}
          >
            {/* Status banner */}
            {ci && (
              <div className="flex items-center gap-2 bg-warn/10 border border-warn/25 rounded-2xl p-3 mb-4">
                <span className="text-xl">🏊</span>
                <p className="text-sm font-bold text-warn">
                  داخل المسبح منذ {new Date(ci.check_in_time).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            )}
            {blockReason && (
              <div className="flex items-center gap-2 bg-danger/10 border border-danger/25 rounded-2xl p-3 mb-4">
                <span className="text-xl">🚫</span>
                <p className="text-sm font-bold text-danger">{blockReason}</p>
              </div>
            )}

            {/* Player info */}
            <div className="flex items-center gap-4 mb-5">
              <div
                className="h-16 w-16 rounded-2xl flex-shrink-0 flex items-center justify-center text-2xl font-black overflow-hidden border-2"
                style={{ borderColor: `${color}44`, background: `${color}14`, color }}
              >
                {selectedPlayer.photo_url
                  ? <img src={selectedPlayer.photo_url} alt={selectedPlayer.name} className="w-full h-full object-cover" />
                  : selectedPlayer.name.charAt(0)
                }
              </div>
              <div className="flex-1">
                <p className="text-xl font-black text-text">{selectedPlayer.name}</p>
                <p className="text-sm text-text-muted">{selectedPlayer.level} • جوال: {selectedPlayer.phone ?? '—'}</p>
                <p className="text-sm font-bold mt-1" style={{ color: rem <= 2 ? '#ef4444' : '#10b981' }}>
                  {rem} حصة متبقية من {selectedPlayer.total_sessions}
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              {!ci ? (
                <Button
                  onClick={handleCheckIn}
                  disabled={!canEnter}
                  isLoading={checkIn.isPending}
                  variant="success"
                  fullWidth
                  size="lg"
                >
                  ✅ تسجيل دخول
                </Button>
              ) : (
                <Button
                  onClick={handleCheckOut}
                  isLoading={checkOut.isPending}
                  fullWidth
                  size="lg"
                  className="bg-gradient-to-r from-warn to-amber-600 text-white"
                >
                  🚪 تسجيل خروج
                </Button>
              )}
              <Button
                variant="secondary"
                size="lg"
                onClick={() => { setSelectedPlayer(null); setSearch('') }}
              >
                إلغاء
              </Button>
            </div>
          </div>
        )
      })()}

      {/* ── Today's Log ── */}
      <Card padding="none">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <p className="text-sm font-black text-text">📋 سجل الحركات اليوم</p>
          <span className="text-xs text-text-muted bg-surface px-2.5 py-1 rounded-xl font-semibold">
            {todayCheckins.length} حركة
          </span>
        </div>

        {checkinsLoading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : todayCheckins.length === 0 ? (
          <div className="flex flex-col items-center py-10 gap-2 text-text-muted">
            <span className="text-4xl">🏊</span>
            <p className="text-sm">لا توجد حركات اليوم</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead>
                <tr className="bg-surface">
                  {['اللاعب', 'دخول', 'خروج', 'المدة', 'الحالة'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-right text-xs font-bold text-text-muted">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...todayCheckins].sort((a, b) => b.check_in_time.localeCompare(a.check_in_time)).map((c, i) => (
                  <tr
                    key={c.id}
                    className={cn(
                      'border-t border-border/40 transition-colors',
                      i % 2 === 0 ? 'bg-transparent' : 'bg-surface/40'
                    )}
                  >
                    <td className="px-4 py-2.5 font-bold text-text">{c.player_name}</td>
                    <td className="px-4 py-2.5 text-success font-semibold">
                      {new Date(c.check_in_time).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-2.5 text-text-muted">
                      {c.check_out_time
                        ? new Date(c.check_out_time).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
                        : '—'
                      }
                    </td>
                    <td className="px-4 py-2.5 text-text-dim">
                      {c.duration_minutes ? `${c.duration_minutes} د` : '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={cn(
                          'text-xs font-bold px-2.5 py-1 rounded-xl',
                          c.status === 'inside'
                            ? 'bg-success/10 text-success'
                            : 'bg-surface text-text-muted'
                        )}
                      >
                        {c.status === 'inside' ? '🏊 داخل' : '🚪 خرج'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
