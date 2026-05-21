import { cn } from '@/utils/cn'
import { useMarkAttendance } from '@/hooks/useAttendance'
import { Spinner } from '@/components/ui'
import type { AttendanceStatus, Player } from '@/types'

const STATUSES: { status: AttendanceStatus; label: string; color: string; bg: string }[] = [
  { status: 'حاضر',        label: 'حاضر',      color: '#10b981', bg: 'bg-success/10 hover:bg-success/20 border-success/30' },
  { status: 'متأخر',       label: 'متأخر',      color: '#f59e0b', bg: 'bg-warn/10 hover:bg-warn/20 border-warn/30' },
  { status: 'غائب',        label: 'غائب',       color: '#64748b', bg: 'bg-text-muted/10 hover:bg-text-muted/20 border-text-muted/20' },
  { status: 'غائب محسوب',  label: 'غائب محسوب', color: '#ef4444', bg: 'bg-danger/10 hover:bg-danger/20 border-danger/30' },
  { status: 'إجازة',       label: 'إجازة',      color: '#94a3b8', bg: 'bg-text-dim/10 hover:bg-text-dim/20 border-text-dim/20' },
]

interface AttendanceRowProps {
  player: Player
  classId: string | null
  date: string
  currentStatus?: AttendanceStatus
}

export function AttendanceRow({ player, classId, date, currentStatus }: AttendanceRowProps) {
  const { mutate, isPending } = useMarkAttendance()

  const mark = (status: AttendanceStatus) => {
    if (status === currentStatus) return
    mutate({ playerId: player.id, classId, date, status })
  }

  return (
    <div className="flex items-center gap-3 py-3 border-b border-border/50 last:border-0">
      {/* Avatar */}
      <div
        className="h-9 w-9 rounded-2xl flex-shrink-0 flex items-center justify-center text-base font-black overflow-hidden"
        style={{ background: currentStatus ? getStatusColor(currentStatus) + '22' : '#152040' }}
      >
        {player.photo_url ? (
          <img src={player.photo_url} alt={player.name} className="w-full h-full object-cover" />
        ) : (
          <span style={{ color: currentStatus ? getStatusColor(currentStatus) : '#4a5e7a' }}>
            {player.name.charAt(0)}
          </span>
        )}
      </div>

      {/* Name */}
      <p className="font-bold text-sm text-text flex-1 min-w-0 truncate">{player.name}</p>

      {/* Status buttons */}
      {isPending ? (
        <Spinner size="sm" />
      ) : (
        <div className="flex gap-1 flex-wrap justify-end">
          {STATUSES.map(({ status, label, bg }) => (
            <button
              key={status}
              onClick={() => mark(status)}
              className={cn(
                'px-2.5 py-1 rounded-xl text-xs font-bold border transition-all duration-100',
                'active:scale-95',
                currentStatus === status
                  ? bg.replace('hover:', '') + ' opacity-100'
                  : 'bg-transparent border-border text-text-muted hover:border-text-muted/50'
              )}
              style={currentStatus === status ? { color: getStatusColor(status) } : {}}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function getStatusColor(status: AttendanceStatus): string {
  return STATUSES.find((s) => s.status === status)?.color ?? '#94a3b8'
}

// ── Summary stats chip ──
interface AttendanceSummaryProps {
  records: Array<{ status: AttendanceStatus }>
  totalPlayers: number
}

export function AttendanceSummary({ records, totalPlayers }: AttendanceSummaryProps) {
  const count = (status: AttendanceStatus) => records.filter((r) => r.status === status).length

  const stats = [
    { label: 'حاضر',  value: count('حاضر'),  color: '#10b981' },
    { label: 'متأخر', value: count('متأخر'), color: '#f59e0b' },
    { label: 'غائب',  value: count('غائب') + count('غائب محسوب'), color: '#ef4444' },
    { label: 'لم يسجّل', value: totalPlayers - records.length, color: '#4a5e7a' },
  ]

  return (
    <div className="flex gap-3 flex-wrap">
      {stats.map((s) => (
        <div
          key={s.label}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border"
          style={{ background: `${s.color}12`, borderColor: `${s.color}28` }}
        >
          <span className="text-sm font-black" style={{ color: s.color }}>{s.value}</span>
          <span className="text-xs text-text-muted font-semibold">{s.label}</span>
        </div>
      ))}
    </div>
  )
}
