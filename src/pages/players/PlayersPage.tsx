import { useState } from 'react'
import { usePlayers, useCreatePlayer, useClasses } from '@/hooks/usePlayers'
import { useRole } from '@/hooks/useRole'
import { PlayerCard } from '@/features/players/PlayerCard'
import { PlayerForm } from '@/features/players/PlayerForm'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal, EmptyState, Spinner } from '@/components/ui'
import type { PlayerFormData } from '@/types'

export function PlayersPage() {
  const { can } = useRole()
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  const { data: players = [], isLoading } = usePlayers({
    search: search || undefined,
    classId: classFilter || undefined,
    level: levelFilter || undefined,
    active: true,
  })
  const { data: classes = [] } = useClasses()
  const createPlayer = useCreatePlayer()

  const handleCreate = async (data: PlayerFormData) => {
    await createPlayer.mutateAsync(data)
    setShowAddModal(false)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-text">اللاعبون</h1>
          <p className="text-text-muted text-sm">{players.length} لاعب نشط</p>
        </div>
        {can('canManagePlayers') && (
          <Button onClick={() => setShowAddModal(true)}>+ إضافة لاعب</Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Input
          placeholder="بحث بالاسم أو الجوال..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-[200px] flex-1"
        />
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="rounded-2xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
        >
          <option value="">كل الكلاسات</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-2xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
        >
          <option value="">كل المستويات</option>
          <option>مبتدئ</option>
          <option>متوسط</option>
          <option>متقدم</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : players.length === 0 ? (
        <EmptyState
          icon="👦"
          title="لا يوجد لاعبون"
          description="اضغط على إضافة لاعب للبدء"
          action={can('canManagePlayers') && <Button onClick={() => setShowAddModal(true)}>+ إضافة لاعب</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {players.map((player) => <PlayerCard key={player.id} player={player} />)}
        </div>
      )}

      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="إضافة لاعب جديد" wide>
        <PlayerForm onSubmit={handleCreate} isSubmitting={createPlayer.isPending} />
      </Modal>
    </div>
  )
}
