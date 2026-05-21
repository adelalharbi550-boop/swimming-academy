import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { subscriptionSchema, type SubscriptionFormData } from '@/types'
import { todayISO } from '@/utils/date.utils'

interface SubscriptionFormProps {
  onSubmit: (data: SubscriptionFormData) => Promise<void>
  isSubmitting?: boolean
}

const SUB_TYPES: SubscriptionFormData['type'][] = [
  'يومي', 'شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي',
]

export function SubscriptionForm({ onSubmit, isSubmitting }: SubscriptionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      type: 'شهري',
      amount: 0,
      paid: false,
      start_date: todayISO(),
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Type */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-text-dim tracking-wide">نوع الاشتراك</label>
        <div className="grid grid-cols-3 gap-2">
          {SUB_TYPES.map((t) => (
            <label key={t} className="relative">
              <input
                type="radio"
                value={t}
                {...register('type')}
                className="peer sr-only"
              />
              <span className="block text-center py-2 px-1 rounded-xl border border-border text-xs font-bold text-text-muted cursor-pointer transition-all peer-checked:bg-accent peer-checked:text-white peer-checked:border-accent hover:border-accent/50">
                {t}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="تاريخ البدء"
          type="date"
          error={errors.start_date?.message}
          {...register('start_date')}
        />
        <Input
          label="المبلغ (ر.س)"
          type="number"
          placeholder="300"
          error={errors.amount?.message}
          {...register('amount')}
        />
      </div>

      {/* Paid checkbox */}
      <label className="flex items-center gap-3 p-3 rounded-2xl border border-border cursor-pointer hover:border-accent/40 transition-colors">
        <input
          type="checkbox"
          {...register('paid')}
          className="w-4 h-4 rounded accent-accent"
        />
        <div>
          <p className="text-sm font-bold text-text">تم الدفع</p>
          <p className="text-xs text-text-muted">ضع علامة إذا تم تحصيل المبلغ</p>
        </div>
      </label>

      <Button type="submit" isLoading={isSubmitting} fullWidth size="lg">
        حفظ الاشتراك
      </Button>
    </form>
  )
}
