import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePlayer, useUpdatePlayer, useTogglePlayerActive, useCreateSubscription } from '@/hooks/usePlayers'
import { useAttendanceByPlayer } from '@/hooks/useAttendance'
import { useRole } from '@/hooks/useRole'
import { PlayerForm } from '@/features/players/PlayerForm'
import { SubscriptionForm } from '@/features/players/SubscriptionForm'
import { Button } from '@/components/ui/Button'
import { Badge, Card, Modal, Spinner, EmptyState, StatCard } from '@/components/ui'
import { daysLeft, getDaysColor, formatDateAr, formatTime12, todayISO } from '@/utils/date.utils'
import type { PlayerFormData, AttendanceStatus } from '@/types'
import { cn } from '@/utils/cn'

type Tab = 'overview' | 'attendance' | 'subscription'

const STATUS_COLORS: Record<AttendanceStatus, string> = {
  'حاضر':       '#10b981',
  'متأخر':      '#f59e0b',
  'غائب':       '#64748b',
  'غائب محسوب': '#ef4444',
  'إجازة':      '#94a3b8',
}

export function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { can } = useRole()

  const [tab, setTab] = useState<Tab>('overview')
  const [showEdit, setShowEdit] = useState(false)
  const [showAddSub, setShowAddSub] = useState(false)

  const { data: player, isLoading } = usePlayer(id!)
  const { data: attendance = [] } = useAttendanceByPlayer(id!)
  const updatePlayer = useUpdatePlayer(id!)
  const toggleActive = useTogglePlayerActive(id!)
  const createSub = useCreateSubscription(id!)

  if (isLoading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  }

  if (!player) {
    return (
      <EmptyState icon="👤" title="اللاعب غير موجود"
        action={<Button onClick={() => navigate('/players')}>← العودة</Button>} />
    )
  }

  // Derived stats
  const activeSub = (player as { subscriptions?: Array<{ end_date: string; type: string; amount: number; paid: boolean; start_date: string; id: string }> }).subscriptions
    ?.filter((s) => s.end_date >= todayISO())
    .sort((a, b) => b.end_date.localeCompare(a.end_date))[0] ?? null

  const allSubs = (player as { subscriptions?: Array<{ end_date: string; type: string; amount: number; paid: boolean; start_date: string; id: string }> }).subscriptions ?? []

  const days = activeSub ? daysLeft(activeSub.end_date) : null
  const dColor = days !== null ? getDaysColor(days) : '#4a5e7a'
  const rem = player.total_sessions - player.used_sessions

  const presentCount = attendance.filter((a) => a.status === 'حاضر').length
  const lateCount    = attendance.filter((a) => a.status === 'متأخر').length
  const absentCount  = attendance.filter((a) => a.status === 'غائب' || a.status === 'غائب محسوب').length
  const rate = attendance.length > 0 ? Math.round(((presentCount + lateCount) / attendance.length) * 100) : 0

  const cls = (player as { class?: { name: string; start_time: string; end_time: string } | null }).class

  const handleEdit = async (data: PlayerFormData) => {
    await updatePlayer.mutateAsync(data)
    setShowEdit(false)
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview',     label: 'نظرة عامة', icon: '👤' },
    { id: 'attendance',   label: 'الحضور',     icon: '📅' },
    { id: 'subscription', label: 'الاشتراك',   icon: '💳' },
  ]

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      {/* Back */}
      <button
        onClick={() => navigate('/players')}
        className="flex items-center gap-2 text-sm font-bold text-text-muted hover:text-text transition-colors w-fit"
      >
        <span>→</span> العودة للاعبين
      </button>

      {/* ── Hero Header ── */}
      <Card className="overflow-hidden" padding="none">
        {/* Color strip */}
        <div className="h-2" style={{ background: dColor }} />

        <div className="p-5">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div
              className="h-20 w-20 rounded-3xl flex-shrink-0 flex items-center justify-center text-3xl font-black overflow-hidden border-2"
              style={{ borderColor: `${dColor}44`, background: `${dColor}14` }}
            >
              {player.photo_url ? (
                <img src={player.photo_url} alt={player.name} className="w-full h-full object-cover" />
              ) : (
                <span style={{ color: dColor }}>{player.name.charAt(0)}</span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-2xl font-black text-text">{player.name}</h1>
                  <p className="text-text-muted text-sm mt-0.5">
                    {player.level} • عمر {player.age ?? '—'}
                  </p>
                  {cls && (
                    <p className="text-accent text-sm font-semibold mt-1">
                      {cls.name} • {formatTime12(cls.start_time)} – {formatTime12(cls.end_time)}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {!player.active && <Badge variant="info">موقوف</Badge>}
                  {days !== null && (
                    <span
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border"
                      style={{ color: dColor, background: `${dColor}12`, borderColor: `${dColor}25` }}
                    >
                      {days < 0 ? 'منتهي ❌' : days === 0 ? 'ينتهي اليوم' : `${days} يوم متبقي`}
                    </span>
                  )}
                </div>
              </div>

              {/* Quick stats */}
              <div className="flex gap-6 mt-4">
                {[
                  { label: 'الحصص المتبقية', val: `${rem}/${player.total_sessions}`, c: rem <= 2 ? '#ef4444' : rem <= 5 ? '#f59e0b' : '#10b981' },
                  { label: 'نسبة الحضور',    val: `${rate}%`,                         c: rate >= 80 ? '#10b981' : rate >= 60 ? '#f59e0b' : '#ef4444' },
                  { label: 'إجمالي الحضور',  val: attendance.length,                  c: '#0ea5e9' },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-xl font-black" style={{ color: s.c }}>{s.val}</p>
                    <p className="text-xs text-text-muted">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          {can('canManagePlayers') && (
            <div className="flex gap-2 mt-4 pt-4 border-t border-border flex-wrap">
              <Button size="sm" variant="secondary" onClick={() => setShowEdit(true)}>
                ✏️ تعديل
              </Button>
              <Button
                size="sm"
                variant={player.active ? 'danger' : 'success'}
                onClick={() => toggleActive.mutate(!player.active)}
                isLoading={toggleActive.isPending}
              >
                {player.active ? '⏸ إيقاف' : '▶ تفعيل'}
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* ── Tab bar ── */}
      <div className="flex bg-surface rounded-2xl p-1 gap-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all',
              tab === t.id
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-muted hover:text-text-dim'
            )}
          >
            <span>{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* ── Overview ── */}
      {tab === 'overview' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="حاضر"        value={presentCount} color="#10b981" icon="✅" />
            <StatCard label="متأخر"        value={lateCount}    color="#f59e0b" icon="⏰" />
            <StatCard label="غائب"         value={absentCount}  color="#ef4444" icon="❌" />
            <StatCard label="حصص مستخدمة" value={player.used_sessions} color="#0ea5e9" icon="🏊" />
          </div>

          <Card>
            <h3 className="text-sm font-black text-text-dim mb-3">بيانات التواصل</h3>
            {[
              { label: 'جوال اللاعب',      val: player.phone        ?? '—' },
              { label: 'جوال ولي الأمر',   val: player.parent_phone ?? '—' },
              { label: 'ساعة التمرين',     val: formatTime12(player.session_hour) },
              { label: 'تاريخ التسجيل',   val: formatDateAr(player.created_at) },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                <span className="text-sm text-text-muted">{r.label}</span>
                <span className="text-sm font-bold text-text">{r.val}</span>
              </div>
            ))}
          </Card>

          {player.notes && (
            <div className="bg-warn/8 border border-warn/25 rounded-2xl p-4">
              <p className="text-xs font-bold text-warn mb-1">📝 ملاحظات المدرب</p>
              <p className="text-sm text-text leading-relaxed">{player.notes}</p>
            </div>
          )}
        </div>
      )}

      {/* ── Attendance ── */}
      {tab === 'attendance' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          {/* Rate bar */}
          <Card>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-text">نسبة الحضور الإجمالية</span>
              <span className="text-lg font-black" style={{ color: rate >= 80 ? '#10b981' : rate >= 60 ? '#f59e0b' : '#ef4444' }}>
                {rate}%
              </span>
            </div>
            <div className="h-3 bg-border rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${rate}%`,
                  background: rate >= 80 ? '#10b981' : rate >= 60 ? '#f59e0b' : '#ef4444',
                }}
              />
            </div>
          </Card>

          {/* History list */}
          <Card padding="none">
            <div className="p-4 border-b border-border">
              <p className="text-sm font-black text-text">سجل الحضور ({attendance.length} يوم)</p>
            </div>
            {attendance.length === 0 ? (
              <EmptyState icon="📅" title="لا يوجد سجل حضور" />
            ) : (
              <div className="divide-y divide-border/50">
                {attendance.slice(0, 40).map((a) => (
                  <div key={a.id} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-sm text-text">{formatDateAr(a.date)}</span>
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-xl"
                      style={{
                        color: STATUS_COLORS[a.status as AttendanceStatus],
                        background: `${STATUS_COLORS[a.status as AttendanceStatus]}18`,
                      }}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ── Subscription ── */}
      {tab === 'subscription' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          {/* Active subscription */}
          {activeSub ? (
            <div
              className="rounded-3xl p-5 border"
              style={{ background: `${dColor}0d`, borderColor: `${dColor}30` }}
            >
              <p className="text-xs text-text-muted mb-1">الاشتراك الحالي</p>
              <p className="text-2xl font-black text-text mb-3">{activeSub.type}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { l: 'تاريخ البدء',    v: formatDateAr(activeSub.start_date) },
                  { l: 'تاريخ الانتهاء', v: formatDateAr(activeSub.end_date) },
                  { l: 'المبلغ',         v: `${activeSub.amount} ر.س` },
                  { l: 'الدفع',          v: activeSub.paid ? 'مدفوع ✓' : 'غير مدفوع' },
                ].map((r) => (
                  <div key={r.l} className="bg-black/10 rounded-xl px-3 py-2">
                    <p className="text-xs text-text-muted">{r.l}</p>
                    <p className="text-sm font-bold text-text">{r.v}</p>
                  </div>
                ))}
              </div>
              {/* Sessions progress */}
              <div className="mt-4">
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs text-text-muted">الحصص المستخدمة</span>
                  <span className="text-xs font-bold text-text">{player.used_sessions} / {player.total_sessions}</span>
                </div>
                <div className="h-2 bg-black/20 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (player.used_sessions / player.total_sessions) * 100)}%`,
                      background: rem <= 2 ? '#ef4444' : '#0ea5e9',
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-danger/8 border border-danger/25 rounded-3xl p-5 text-center">
              <p className="text-2xl mb-2">⚠️</p>
              <p className="font-bold text-danger">لا يوجد اشتراك نشط</p>
              <p className="text-sm text-text-muted mt-1">أضف اشتراكاً لتفعيل اللاعب</p>
            </div>
          )}

          {/* Add subscription button */}
          {can('canManagePlayers') && (
            <Button onClick={() => setShowAddSub(true)} variant="success" fullWidth size="lg">
              + {activeSub ? 'تجديد الاشتراك' : 'إضافة اشتراك'}
            </Button>
          )}

          {/* Subscription history */}
          {allSubs.length > 0 && (
            <Card padding="none">
              <div className="p-4 border-b border-border">
                <p className="text-sm font-black text-text">سجل الاشتراكات ({allSubs.length})</p>
              </div>
              <div className="divide-y divide-border/50">
                {allSubs.sort((a, b) => b.start_date.localeCompare(a.start_date)).map((s) => (
                  <div key={s.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-bold text-text">{s.type}</p>
                      <p className="text-xs text-text-muted">{formatDateAr(s.start_date)} ← {formatDateAr(s.end_date)}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-black text-text">{s.amount} ر.س</p>
                      <Badge variant={s.paid ? 'success' : 'danger'} className="text-[10px]">
                        {s.paid ? 'مدفوع' : 'غير مدفوع'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ── Modals ── */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="تعديل بيانات اللاعب" wide>
        <PlayerForm
          defaultValues={player}
          onSubmit={handleEdit}
          isSubmitting={updatePlayer.isPending}
        />
      </Modal>

      <Modal open={showAddSub} onClose={() => setShowAddSub(false)} title="إضافة اشتراك">
        <SubscriptionForm
          onSubmit={async (data) => {
            await createSub.mutateAsync(data)
            setShowAddSub(false)
          }}
          isSubmitting={createSub.isPending}
        />
      </Modal>
    </div>
  )
}
