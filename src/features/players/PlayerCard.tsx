import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { Badge } from '@/components/ui'
import { daysLeft, getDaysColor, formatTime12 } from '@/utils/date.utils'
import type { Player, Subscription, Class } from '@/types'

interface PlayerCardProps {
  player: Player & {
    class?: Class | null
    active_subscription?: Subscription | null
  }
  className?: string
}

export function PlayerCard({ player, className }: PlayerCardProps) {
  const sub = player.active_subscription
  const days = sub ? daysLeft(sub.end_date) : null
  const dColor = days !== null ? getDaysColor(days) : '#94a3b8'
  const remSessions = player.total_sessions - player.used_sessions

  return (
    <Link
      to={`/players/${player.id}`}
      className={cn(
        'block bg-card rounded-3xl border border-border overflow-hidden',
        'transition-all duration-200 hover:border-accent/30 hover:-translate-y-0.5',
        'hover:shadow-lg hover:shadow-accent/5',
        !player.active && 'opacity-60',
        className
      )}
    >
      {/* Header strip */}
      <div className="h-1.5 w-full" style={{ background: dColor }} />

      <div className="p-4">
        {/* Avatar + name */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className="h-11 w-11 rounded-2xl flex-shrink-0 flex items-center justify-center text-xl font-black overflow-hidden border-2"
            style={{ borderColor: `${dColor}44`, background: `${dColor}14` }}
          >
            {player.photo_url ? (
              <img src={player.photo_url} alt={player.name} className="w-full h-full object-cover" />
            ) : (
              <span style={{ color: dColor }}>{player.name.charAt(0)}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-black text-sm text-text truncate">{player.name}</p>
            <p className="text-xs text-text-muted truncate">
              {player.class?.name ?? '—'} {player.session_hour ? `• ${formatTime12(player.session_hour)}` : ''}
            </p>
          </div>
          {!player.active && (
            <Badge variant="info" className="text-[10px]">موقوف</Badge>
          )}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2">
          <StatCell
            label="المستوى"
            value={player.level}
            color="#8b5cf6"
          />
          <StatCell
            label="الحصص"
            value={`${remSessions}/${player.total_sessions}`}
            color={remSessions <= 2 ? '#ef4444' : remSessions <= 5 ? '#f59e0b' : '#10b981'}
          />
          <StatCell
            label={days !== null ? 'متبقي' : 'اشتراك'}
            value={days !== null ? `${days} يوم` : '—'}
            color={dColor}
          />
        </div>
      </div>
    </Link>
  )
}

function StatCell({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-surface rounded-2xl px-2.5 py-2 text-center">
      <p className="text-xs font-black" style={{ color }}>{value}</p>
      <p className="text-[10px] text-text-muted mt-0.5">{label}</p>
    </div>
  )
}
