import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useClasses } from '@/hooks/usePlayers'
import { playerSchema, type PlayerFormData, type Player } from '@/types'
import { formatTime12 } from '@/utils/date.utils'

interface PlayerFormProps {
  defaultValues?: Partial<Player>
  onSubmit: (data: PlayerFormData) => Promise<void>
  isSubmitting?: boolean
}

export function PlayerForm({ defaultValues, onSubmit, isSubmitting }: PlayerFormProps) {
  const { data: classes = [] } = useClasses()

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PlayerFormData>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      name:           defaultValues?.name ?? '',
      phone:          defaultValues?.phone ?? '',
      parent_phone:   defaultValues?.parent_phone ?? '',
      age:            defaultValues?.age ?? undefined,
      level:          defaultValues?.level ?? 'مبتدئ',
      class_id:       defaultValues?.class_id ?? null,
      session_hour:   defaultValues?.session_hour ?? null,
      notes:          defaultValues?.notes ?? '',
      total_sessions: defaultValues?.total_sessions ?? 12,
      active:         defaultValues?.active ?? true,
    },
  })

  const selectedClassId = watch('class_id')
  const selectedClass = classes.find((c) => c.id === selectedClassId)

  // Generate hourly slots from class start/end time
  const classHours: string[] = []
  if (selectedClass?.start_time && selectedClass?.end_time) {
    const [sh] = selectedClass.start_time.split(':').map(Number)
    const [eh] = selectedClass.end_time.split(':').map(Number)
    for (let h = sh; h <= eh; h++) {
      classHours.push(`${String(h).padStart(2, '0')}:00`)
    }
  }

  useEffect(() => {
    if (!selectedClassId) setValue('session_hour', null)
  }, [selectedClassId, setValue])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Basic info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="الاسم الكامل *"
          placeholder="اسم اللاعب"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="العمر"
          type="number"
          placeholder="12"
          error={errors.age?.message}
          {...register('age')}
        />
        <Input
          label="رقم الجوال"
          placeholder="05xxxxxxxx"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label="جوال ولي الأمر"
          placeholder="05xxxxxxxx"
          error={errors.parent_phone?.message}
          {...register('parent_phone')}
        />
      </div>

      {/* Level + Class */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-text-dim tracking-wide">المستوى</label>
          <Controller
            name="level"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                className="w-full rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
              >
                <option value="مبتدئ">مبتدئ</option>
                <option value="متوسط">متوسط</option>
                <option value="متقدم">متقدم</option>
              </select>
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-text-dim tracking-wide">الكلاس</label>
          <Controller
            name="class_id"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                value={field.value ?? ''}
                onChange={(e) => field.onChange(e.target.value || null)}
                className="w-full rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                <option value="">— اختر الكلاس —</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} • {formatTime12(c.start_time)} – {formatTime12(c.end_time)}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        {classHours.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-text-dim tracking-wide">ساعة التمرين</label>
            <Controller
              name="session_hour"
              control={control}
              render={({ field }) => (
                <select
                  {...field}
                  value={field.value ?? ''}
                  onChange={(e) => field.onChange(e.target.value || null)}
                  className="w-full rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-accent/50"
                >
                  <option value="">— اختر الساعة —</option>
                  {classHours.map((h) => (
                    <option key={h} value={h}>{formatTime12(h)}</option>
                  ))}
                </select>
              )}
            />
          </div>
        )}

        <Input
          label="عدد الحصص الإجمالية"
          type="number"
          placeholder="12"
          error={errors.total_sessions?.message}
          {...register('total_sessions')}
        />
      </div>

      {/* Notes */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-text-dim tracking-wide">ملاحظات</label>
        <textarea
          rows={3}
          placeholder="ملاحظات خاصة بالمدرب..."
          className="w-full rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent placeholder:text-text-muted"
          {...register('notes')}
        />
      </div>

      <Button type="submit" isLoading={isSubmitting} fullWidth size="lg">
        {defaultValues ? 'حفظ التعديلات' : 'إضافة اللاعب'}
      </Button>
    </form>
  )
}
