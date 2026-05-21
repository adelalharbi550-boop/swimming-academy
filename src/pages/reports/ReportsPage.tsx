import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import { useClasses } from '@/hooks/usePlayers'
import { Card, StatCard, Spinner } from '@/components/ui'
import { daysLeft, getDaysColor, formatDateAr, todayISO } from '@/utils/date.utils'
import { cn } from '@/utils/cn'

export function ReportsPage() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const { data: classes = [] } = useClasses()

  // All active players with subscriptions
  const { data: players, isLoading } = useQuery({
    queryKey: ['reports', 'players', facilityId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('players')
        .select('*, subscriptions(*), attendance(*)')
        .eq('facility_id', facilityId!)
        .eq('active', true)
        .order('name')
      if (error) throw error
      return data
    },
    enabled: !!facilityId,
  })

  // Today's attendance
  const { data: todayAtt } = useQuery({
    queryKey: ['reports', 'attendance-today', facilityId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('*, player:players(name, class_id)')
        .eq('facility_id', facilityId!)
        .eq('date', todayISO())
      if (error) throw error
      return data
    },
    enabled: !!facilityId,
  })

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>

  const total = players?.length ?? 0

  // Subscription analysis
  type SubRow = { end_date: string; amount: number; paid: boolean }
  const activeSubPlayers = players?.filter((p) => {
    const subs = (p as { subscriptions: SubRow[] }).subscriptions
    return subs?.some((s) => s.end_date >= todayISO())
  }) ?? []

  const expiringSoon = players?.filter((p) => {
    const subs = (p as { subscriptions: SubRow[] }).subscriptions
    const latest = subs?.filter((s) => s.end_date >= todayISO()).sort((a, b) => b.end_date.localeCompare(a.end_date))[0]
    if (!latest) return false
    const d = daysLeft(latest.end_date)
    return d >= 0 && d <= 14
  }) ?? []

  const expired = players?.filter((p) => {
    const subs = (p as { subscriptions: SubRow[] }).subscriptions
    return !subs?.some((s) => s.end_date >= todayISO())
  }) ?? []

  // Revenue: sum of paid subscriptions
  const totalRevenue = players?.reduce((sum, p) => {
    const subs = (p as { subscriptions: SubRow[] }).subscriptions ?? []
    return sum + subs.filter((s) => s.paid).reduce((s2, s) => s2 + s.amount, 0)
  }, 0) ?? 0

  const pendingRevenue = players?.reduce((sum, p) => {
    const subs = (p as { subscriptions: SubRow[] }).subscriptions ?? []
    return sum + subs.filter((s) => !s.paid).reduce((s2, s) => s2 + s.amount, 0)
  }, 0) ?? 0

  // Attendance rate per player
  const attRates = players?.map((p) => {
    const att = (p as { attendance: Array<{ status: string }> }).attendance ?? []
    const rate = att.length > 0
      ? Math.round((att.filter((a) => a.status === 'حاضر' || a.status === 'متأخر').length / att.length) * 100)
      : 0
    return { name: p.name, rate, total: att.length }
  }).sort((a, b) => b.rate - a.rate) ?? []

  // Class distribution
  const classDist = classes.map((c) => {
    const enrolled = players?.filter((p) => p.class_id === c.id).length ?? 0
    return { name: c.name, enrolled, capacity: c.capacity }
  })

  // Today summary
  const todayPresent = todayAtt?.filter((a) => a.status === 'حاضر' || a.status === 'متأخر').length ?? 0
  const todayAbsent  = todayAtt?.filter((a) => a.status === 'غائب' || a.status === 'غائب محسوب').length ?? 0

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black text-text">التقارير</h1>
        <p className="text-text-muted text-sm">تحليلات وإحصائيات الأكاديمية</p>
      </div>

      {/* ── Top stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="إجمالي اللاعبين" value={total}               icon="👦" color="#0ea5e9" />
        <StatCard label="اشتراكات نشطة"   value={activeSubPlayers.length} icon="✅" color="#10b981" />
        <StatCard label="تنتهي قريباً"    value={expiringSoon.length} icon="⏰" color="#f59e0b" />
        <StatCard label="منتهية"          value={expired.length}      icon="❌" color="#ef4444" />
      </div>

      {/* ── Revenue ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <p className="text-xs text-text-muted font-bold mb-1">💰 الإيرادات المحصّلة</p>
          <p className="text-3xl font-black text-success">{totalRevenue.toLocaleString('ar-SA')} ر.س</p>
        </Card>
        <Card>
          <p className="text-xs text-text-muted font-bold mb-1">⏳ المستحقات المعلّقة</p>
          <p className="text-3xl font-black text-warn">{pendingRevenue.toLocaleString('ar-SA')} ر.س</p>
        </Card>
      </div>

      {/* ── Today's attendance ── */}
      <Card>
        <h2 className="text-sm font-black text-text mb-3">📅 حضور اليوم ({todayISO()})</h2>
        <div className="flex gap-6 mb-3">
          <div><p className="text-2xl font-black text-success">{todayPresent}</p><p className="text-xs text-text-muted">حاضر</p></div>
          <div><p className="text-2xl font-black text-danger">{todayAbsent}</p><p className="text-xs text-text-muted">غائب</p></div>
          <div><p className="text-2xl font-black text-text-muted">{total - (todayAtt?.length ?? 0)}</p><p className="text-xs text-text-muted">لم يسجّل</p></div>
        </div>
        <div className="h-3 bg-border rounded-full overflow-hidden flex">
          <div className="bg-success h-full" style={{ width: `${(todayPresent / total) * 100}%` }} />
          <div className="bg-danger h-full"  style={{ width: `${(todayAbsent / total) * 100}%` }} />
        </div>
      </Card>

      {/* ── Class occupancy ── */}
      {classDist.length > 0 && (
        <Card>
          <h2 className="text-sm font-black text-text mb-4">🏫 إشغال الكلاسات</h2>
          {classDist.map((c) => {
            const pct = Math.round((c.enrolled / c.capacity) * 100)
            const color = pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981'
            return (
              <div key={c.name} className="mb-3 last:mb-0">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-bold text-text">{c.name}</span>
                  <span className="text-sm font-bold" style={{ color }}>{c.enrolled}/{c.capacity}</span>
                </div>
                <div className="h-2 bg-border rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            )
          })}
        </Card>
      )}

      {/* ── Expiring soon ── */}
      {expiringSoon.length > 0 && (
        <Card padding="none">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-black text-warn">⏰ اشتراكات تنتهي خلال 14 يوم ({expiringSoon.length})</h2>
          </div>
          <div className="divide-y divide-border/50">
            {expiringSoon.map((p) => {
              const subs = (p as { subscriptions: SubRow[] }).subscriptions
              const latest = subs?.filter((s) => s.end_date >= todayISO()).sort((a, b) => b.end_date.localeCompare(a.end_date))[0]
              const d = latest ? daysLeft(latest.end_date) : null
              return (
                <div key={p.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-text">{p.name}</p>
                    <p className="text-xs text-text-muted">{latest ? formatDateAr(latest.end_date) : '—'}</p>
                  </div>
                  {d !== null && (
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-xl"
                      style={{ color: getDaysColor(d), background: `${getDaysColor(d)}14` }}
                    >
                      {d === 0 ? 'ينتهي اليوم' : `${d} يوم`}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* ── Attendance rate ranking ── */}
      <Card padding="none">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-black text-text">📊 ترتيب الحضور</h2>
        </div>
        <div className="divide-y divide-border/40">
          {attRates.slice(0, 15).map((p, i) => (
            <div key={p.name} className="flex items-center gap-3 px-4 py-2.5">
              <span className="text-xs text-text-muted w-5 text-center font-bold">{i + 1}</span>
              <p className="text-sm font-bold text-text flex-1">{p.name}</p>
              <span className="text-xs text-text-muted">{p.total} يوم</span>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${p.rate}%`,
                      background: p.rate >= 80 ? '#10b981' : p.rate >= 60 ? '#f59e0b' : '#ef4444',
                    }}
                  />
                </div>
                <span
                  className={cn('text-xs font-black w-9 text-left')}
                  style={{ color: p.rate >= 80 ? '#10b981' : p.rate >= 60 ? '#f59e0b' : '#ef4444' }}
                >
                  {p.rate}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
