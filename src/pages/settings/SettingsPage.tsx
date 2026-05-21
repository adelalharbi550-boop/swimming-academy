import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { useClasses } from '@/hooks/usePlayers'
import { queryKeys } from '@/lib/queryClient'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, Modal } from '@/components/ui'
import { formatTime12 } from '@/utils/date.utils'
import { cn } from '@/utils/cn'
import type { Class } from '@/types'

// ── Class form schema ──
const classSchema = z.object({
  name:       z.string().min(2, 'الاسم قصير جداً'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'وقت غير صحيح'),
  end_time:   z.string().regex(/^\d{2}:\d{2}$/, 'وقت غير صحيح'),
  capacity:   z.coerce.number().min(1).max(200),
})
type ClassFormData = z.infer<typeof classSchema>

export function SettingsPage() {
  const facilityId = useAuthStore((s) => s.facilityId)
  const addToast   = useUIStore((s) => s.addToast)
  const qc         = useQueryClient()

  const [activeSection, setActiveSection] = useState<'facility' | 'classes' | 'team'>('facility')
  const [showClassModal, setShowClassModal] = useState(false)
  const [editingClass, setEditingClass]    = useState<Class | null>(null)

  // ── Facility data ──
  const { data: facility } = useQuery({
    queryKey: ['facility', facilityId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('facilities').select('*').eq('id', facilityId!).single()
      if (error) throw error
      return data
    },
    enabled: !!facilityId,
  })

  // ── Classes ──
  const { data: classes = [] } = useClasses()

  // ── Team members ──
  const { data: team = [] } = useQuery({
    queryKey: ['profiles', facilityId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles').select('*').eq('facility_id', facilityId!).order('name')
      if (error) throw error
      return data
    },
    enabled: !!facilityId,
  })

  // ── Update facility ──
  const updateFacility = useMutation({
    mutationFn: async (vals: { name: string; pool_capacity: number }) => {
      const { error } = await supabase
        .from('facilities').update(vals).eq('id', facilityId!)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['facility', facilityId] })
      addToast('تم حفظ إعدادات المنشأة ✓')
    },
    onError: (e: Error) => addToast(e.message, 'error'),
  })

  // ── Upsert class ──
  const upsertClass = useMutation({
    mutationFn: async (data: ClassFormData & { id?: string }) => {
      if (data.id) {
        const { error } = await supabase
          .from('classes').update({ name: data.name, start_time: data.start_time, end_time: data.end_time, capacity: data.capacity })
          .eq('id', data.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('classes').insert({ facility_id: facilityId!, ...data })
        if (error) throw error
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.classes.all(facilityId ?? '') })
      addToast(editingClass ? 'تم تعديل الكلاس ✓' : 'تمت إضافة الكلاس ✓')
      setShowClassModal(false)
      setEditingClass(null)
    },
    onError: (e: Error) => addToast(e.message, 'error'),
  })

  // ── Delete class ──
  const deleteClass = useMutation({
    mutationFn: async (classId: string) => {
      const { error } = await supabase.from('classes').delete().eq('id', classId)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.classes.all(facilityId ?? '') })
      addToast('تم حذف الكلاس')
    },
    onError: (e: Error) => addToast(e.message, 'error'),
  })

  // ── Facility form ──
  const facilityForm = useForm({ defaultValues: { name: facility?.name ?? '', pool_capacity: facility?.pool_capacity ?? 25 } })
  // Reset when data arrives
  if (facility && !facilityForm.formState.isDirty) {
    facilityForm.reset({ name: facility.name, pool_capacity: facility.pool_capacity })
  }

  // ── Class form ──
  const classForm = useForm<ClassFormData>({
    resolver: zodResolver(classSchema),
    defaultValues: editingClass
      ? { name: editingClass.name, start_time: editingClass.start_time, end_time: editingClass.end_time, capacity: editingClass.capacity }
      : { name: '', start_time: '08:00', end_time: '10:00', capacity: 20 },
  })

  const openAddClass = () => {
    setEditingClass(null)
    classForm.reset({ name: '', start_time: '08:00', end_time: '10:00', capacity: 20 })
    setShowClassModal(true)
  }

  const openEditClass = (cls: Class) => {
    setEditingClass(cls)
    classForm.reset({ name: cls.name, start_time: cls.start_time, end_time: cls.end_time, capacity: cls.capacity })
    setShowClassModal(true)
  }

  const SECTIONS = [
    { id: 'facility' as const, label: 'المنشأة',  icon: '🏊' },
    { id: 'classes'  as const, label: 'الكلاسات', icon: '📅' },
    { id: 'team'     as const, label: 'الفريق',   icon: '👥' },
  ]

  const roleLabels: Record<string, string> = {
    admin: 'الإدارة', manager: 'الإداري', coach: 'المدرب', parent: 'ولي الأمر',
  }
  const roleColors: Record<string, string> = {
    admin: '#8b5cf6', manager: '#0ea5e9', coach: '#10b981', parent: '#f59e0b',
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-black text-text">الإعدادات</h1>
        <p className="text-text-muted text-sm">إعدادات المنشأة والنظام</p>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold transition-all',
              activeSection === s.id
                ? 'bg-accent text-white'
                : 'bg-surface border border-border text-text-muted hover:text-text'
            )}
          >
            <span>{s.icon}</span>{s.label}
          </button>
        ))}
      </div>

      {/* ── Facility settings ── */}
      {activeSection === 'facility' && (
        <Card>
          <h2 className="text-base font-black text-text mb-4">إعدادات المنشأة</h2>
          <form
            onSubmit={facilityForm.handleSubmit((vals) =>
              updateFacility.mutate({ name: vals.name, pool_capacity: Number(vals.pool_capacity) })
            )}
            className="flex flex-col gap-4"
          >
            <Input
              label="اسم الأكاديمية / المنشأة"
              placeholder="أكاديمية السباحة الاحترافية"
              {...facilityForm.register('name', { required: true })}
            />
            <Input
              label="السعة الاستيعابية للمسبح"
              type="number"
              placeholder="25"
              {...facilityForm.register('pool_capacity')}
            />
            <Button
              type="submit"
              isLoading={updateFacility.isPending}
              size="md"
              className="w-fit"
            >
              حفظ الإعدادات
            </Button>
          </form>
        </Card>
      )}

      {/* ── Classes ── */}
      {activeSection === 'classes' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-text-dim">{classes.length} كلاسات</p>
            <Button size="sm" onClick={openAddClass}>+ إضافة كلاس</Button>
          </div>

          {classes.length === 0 ? (
            <div className="py-16 text-center text-text-muted">
              <p className="text-4xl mb-3">📅</p>
              <p>لا توجد كلاسات. أضف كلاساً للبدء.</p>
            </div>
          ) : (
            classes.map((cls) => (
              <Card key={cls.id} className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-2xl bg-accent/10 flex items-center justify-center text-xl flex-shrink-0">
                  🏊
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-text">{cls.name}</p>
                  <p className="text-sm text-text-muted">
                    {formatTime12(cls.start_time)} — {formatTime12(cls.end_time)} • سعة: {cls.capacity}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEditClass(cls)}>تعديل</Button>
                  <Button
                    size="sm"
                    variant="danger"
                    isLoading={deleteClass.isPending}
                    onClick={() => {
                      if (confirm(`حذف "${cls.name}"؟`)) deleteClass.mutate(cls.id)
                    }}
                  >
                    حذف
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* ── Team ── */}
      {activeSection === 'team' && (
        <div className="flex flex-col gap-3">
          {team.map((member) => (
            <Card key={member.id} className="flex items-center gap-4">
              <div
                className="h-10 w-10 rounded-2xl flex items-center justify-center text-base font-black flex-shrink-0"
                style={{
                  background: `${roleColors[member.role] ?? '#4a5e7a'}18`,
                  color: roleColors[member.role] ?? '#4a5e7a',
                }}
              >
                {member.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-text">{member.name}</p>
                <p className="text-xs text-text-muted">{member.phone ?? '—'}</p>
              </div>
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-xl"
                style={{
                  background: `${roleColors[member.role] ?? '#4a5e7a'}14`,
                  color: roleColors[member.role] ?? '#4a5e7a',
                }}
              >
                {roleLabels[member.role] ?? member.role}
              </span>
              <span className="text-xs font-mono text-text-muted bg-surface px-2 py-0.5 rounded-lg">
                PIN: {member.pin}
              </span>
            </Card>
          ))}
        </div>
      )}

      {/* ── Class Modal ── */}
      <Modal
        open={showClassModal}
        onClose={() => { setShowClassModal(false); setEditingClass(null) }}
        title={editingClass ? 'تعديل الكلاس' : 'إضافة كلاس جديد'}
      >
        <form
          onSubmit={classForm.handleSubmit((data) =>
            upsertClass.mutate({ ...data, id: editingClass?.id })
          )}
          className="flex flex-col gap-4"
        >
          <Input
            label="اسم الكلاس"
            placeholder="كلاس الصباح"
            error={classForm.formState.errors.name?.message}
            {...classForm.register('name')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="وقت البداية"
              type="time"
              error={classForm.formState.errors.start_time?.message}
              {...classForm.register('start_time')}
            />
            <Input
              label="وقت النهاية"
              type="time"
              error={classForm.formState.errors.end_time?.message}
              {...classForm.register('end_time')}
            />
          </div>
          <Input
            label="السعة الاستيعابية"
            type="number"
            placeholder="20"
            error={classForm.formState.errors.capacity?.message}
            {...classForm.register('capacity')}
          />
          <Button type="submit" fullWidth isLoading={upsertClass.isPending}>
            {editingClass ? 'حفظ التعديلات' : 'إضافة الكلاس'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
