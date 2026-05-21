import { format, differenceInDays, addMonths, addDays } from 'date-fns'
import { ar } from 'date-fns/locale'
import type { SubscriptionType } from '@/types'

export const todayISO = (): string => format(new Date(), 'yyyy-MM-dd')

export const daysLeft = (endDate: string): number =>
  differenceInDays(new Date(endDate), new Date())

export const formatDateAr = (date: string | Date): string =>
  format(new Date(date), 'd MMMM yyyy', { locale: ar })

export const formatTime12 = (time: string | null | undefined): string => {
  if (!time) return '—'
  const [h, m] = time.split(':').map(Number)
  const ampm = h >= 12 ? 'م' : 'ص'
  const h12 = h % 12 || 12
  return `${h12}:${String(m ?? 0).padStart(2, '0')} ${ampm}`
}

export const calcSubscriptionEndDate = (
  startDate: string,
  type: SubscriptionType
): string => {
  const start = new Date(startDate)
  const monthsMap: Record<SubscriptionType, number> = {
    يومي:         0,
    شهري:         1,
    'ربع سنوي':   3,
    'نصف سنوي':   6,
    سنوي:         12,
  }
  const months = monthsMap[type]
  const end = months === 0 ? addDays(start, 1) : addMonths(start, months)
  return format(end, 'yyyy-MM-dd')
}

export const getDaysColor = (days: number): string => {
  if (days < 0)  return '#ef4444'
  if (days <= 3) return '#ef4444'
  if (days <= 7) return '#f97316'
  if (days <= 30) return '#f59e0b'
  return '#10b981'
}

export const getMonthDates = (year: number, month: number): string[] => {
  const dates: string[] = []
  const d = new Date(year, month, 1)
  while (d.getMonth() === month) {
    dates.push(format(d, 'yyyy-MM-dd'))
    d.setDate(d.getDate() + 1)
  }
  return dates
}
