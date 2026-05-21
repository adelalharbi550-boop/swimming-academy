import { useState } from 'react'
import { usePlayers, useClasses } from '@/hooks/usePlayers'
import { useAttendanceByDate } from '@/hooks/useAttendance'
import { AttendanceRow, AttendanceSummary } from '@/features/attendance/AttendanceGrid'
import { Card, Spinner, EmptyState } from '@/components/ui'
import { todayISO, formatTime12 } from '@/utils/date.utils'
import type { AttendanceStatus, Player } from '@/types'

export function AttendancePage() {
  const [date, setDate] = useState(todayISO)
  const [classFilter, setClassFilter] = useState('')

  const { data: classes = [] } = useClasses()
  const { data: players = [], isLoading: playersLoading } = usePlayers({
    classId: classFilter || undefined,
    active: true,
  })
  const { data: attendanceRecords = [], isLoading: attLoading } = useAttendanceByDate(
    date,
    classFilter || undefined
  )

  const getPlayerStatus = (playerId: string): AttendanceStatus | undefined =>
    (attendanceRecords as Array<{ player_id: string; status: AttendanceStatus }>)
      .find((r) => r.player_id === playerId)?.status

  const isLoading = playersLoading || attLoading

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-text">التحضير</h1>
        <p className="text-text-muted text-sm">تسجيل حضور وغياب اللاعبين</p>
      </div>

      {/* Controls */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
        />
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="rounded-2xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50 flex-1 min-w-[160px]"
        >
          <option value="">كل الكلاسات</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({formatTime12(c.start_time)} – {formatTime12(c.end_time)})
            </option>
          ))}
        </select>
      </div>

      {/* Summary */}
      {attendanceRecords.length > 0 && (
        <AttendanceSummary
          records={attendanceRecords as Array<{ status: AttendanceStatus }>}
          totalPlayers={players.length}
        />
      )}

      {/* Attendance list */}
      <Card>
        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : players.length === 0 ? (
          <EmptyState icon="📅" title="لا يوجد لاعبون" description="اختر كلاساً أو تحقق من البيانات" />
        ) : (
          <div>
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-border">
              <p className="text-sm font-black text-text">{players.length} لاعب</p>
              <p className="text-xs text-text-muted">
                {attendanceRecords.length} مسجّل من {players.length}
              </p>
            </div>
            {players.map((player) => (
              <AttendanceRow
                key={player.id}
                player={player as Player}
                classId={classFilter || (player as Player).class_id}
                date={date}
                currentStatus={getPlayerStatus(player.id)}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
